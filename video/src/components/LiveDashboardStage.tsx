import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Easing,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type { DashboardAction, DirectorBeat } from '../data/directorScript';
import { CameraSpotlightVFX, type RectBox } from './CameraSpotlightVFX';
import { KeycapToastVFX } from './KeycapToastVFX';
import { VirtualCursorVFX } from './VirtualCursorVFX';

const STAGE_W = 1400;
const STAGE_H = 860;

interface TrolleyDashboardAPI {
  reset(): void;
  setTab(tabId: 'produksi' | 'storage' | 'missing'): void;
  setSearch(query: string): void;
  setStorageFilter(filterId: string): void;
  setMissingFilter(filterId: string): void;
  focusStorageBay(bayCode: string): void;
  scrollStorageArea(areaId: string, deltaPx: number): void;
  openQueueModal(machineId: string, opts?: { highlightTrolleyId?: string }): void;
  openAllErrorsModal(): void;
  setAlertBannerOverride(val: unknown[] | null): void;
  openOrderListModal(): void;
  openOrderJourneyModal(orderId: string): void;
  openTrolleyListModal(): void;
  openMachineListModal(): void;
  openSensorListModal(): void;
  openLowBatteryListModal(): void;
  openTrolleyHistoryModal(trolleyId: string): void;
  openMachineHistoryModal(machineId: string): void;
  openSensorHistoryModal(machineId: string, slotType: 'in' | 'out'): void;
  openMissingAuditModal(trolleyId: string): void;
  resolveMissingTrolley(trolleyId: string): void;
  showSensorTooltip(el: Element): void;
  showTrolleyTooltip(el: Element): void;
  hideTrolleyTooltip(): void;
  closeDetailModal(immediate?: boolean): void;
  closeSecondaryModal(immediate?: boolean): void;
  _openSearchSuggestions?(rawQuery: string): void;
  _renderAlertBanner?(force?: boolean): void;
}

interface DashboardWindow extends Window {
  TrolleyDashboard?: TrolleyDashboardAPI;
}

interface MeasuredBeatLayout {
  key: string;
  cameraCenter: { x: number; y: number };
  spotlightRect: RectBox | null;
  cursorPos: { x: number; y: number } | null;
}

function measureSelectorRect(doc: Document, selector?: string): RectBox | null {
  if (!selector) return null;
  const el = doc.querySelector(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { x: r.left, y: r.top, width: r.width, height: r.height };
}

function measureUnionRect(doc: Document, selectors?: string[]): RectBox | null {
  if (!selectors || selectors.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let found = false;
  for (const sel of selectors) {
    const r = measureSelectorRect(doc, sel);
    if (!r) continue;
    found = true;
    minX = Math.min(minX, r.x);
    minY = Math.min(minY, r.y);
    maxX = Math.max(maxX, r.x + r.width);
    maxY = Math.max(maxY, r.y + r.height);
  }
  if (!found) return null;
  return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
}

function injectCaptureOverrides(doc: Document): void {
  if (doc.getElementById('__remotion_stage_css')) return;
  const style = doc.createElement('style');
  style.id = '__remotion_stage_css';
  style.textContent = `
    *, *::before, *::after {
      transition: none !important;
      scroll-behavior: auto !important;
    }
    html, body {
      overflow: hidden !important;
    }
    .alert-ticker-track--running {
      animation: none !important;
    }
  `;
  doc.head.appendChild(style);
}

function cleanDashboardState(doc: Document, dash: TrolleyDashboardAPI): void {
  dash.hideTrolleyTooltip();
  dash.closeSecondaryModal(true);
  dash.closeDetailModal(true);
  dash.setAlertBannerOverride(null);
  const alertWrap = doc.getElementById('toolbar-alert-wrap');
  if (alertWrap) alertWrap.classList.remove('is-open');
  const suggestDrop = doc.getElementById('search-suggest-dropdown');
  if (suggestDrop) suggestDrop.hidden = true;
}

function applyAction(
  doc: Document,
  dash: TrolleyDashboardAPI,
  action: DashboardAction,
  typedChars: number
): void {
  cleanDashboardState(doc, dash);

  switch (action.type) {
    case 'resetFloor': {
      dash.setSearch('');
      dash.setTab('produksi');
      const vp = doc.getElementById('floor-scroll-viewport');
      if (vp) vp.scrollTop = action.scrollTop ?? 0;
      break;
    }
    case 'setTab': {
      dash.setSearch('');
      dash.setTab(action.tab);
      if (action.tab === 'storage' && action.filter) {
        dash.setStorageFilter(action.filter);
      }
      if (action.tab === 'missing' && action.filter) {
        dash.setMissingFilter(action.filter);
      }
      const vp = doc.getElementById('floor-scroll-viewport');
      if (vp) vp.scrollTop = action.scrollTop ?? 0;
      break;
    }
    case 'typeSuggest': {
      dash.setSearch('');
      dash.setTab(action.tab ?? 'produksi');
      const slice = action.text.slice(0, Math.max(1, typedChars));
      const inp = doc.getElementById('trolley-search-input') as HTMLInputElement | null;
      if (inp) {
        inp.value = slice;
      }
      if (typeof dash._openSearchSuggestions === 'function') {
        dash._openSearchSuggestions(slice);
      } else if (inp) {
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
      break;
    }
    case 'execSearch': {
      dash.setTab('produksi');
      dash.setSearch(action.query);
      break;
    }
    case 'closeModals': {
      if (action.clearSearch) {
        dash.setSearch('');
      }
      break;
    }
    case 'showSensorTooltip': {
      dash.setSearch('');
      dash.setTab('produksi');
      const el = doc.querySelector(
        `[data-tooltip-sensor-machine="${action.machineId}"][data-tooltip-sensor-slot="${action.slot}"]`
      );
      if (el) {
        el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        dash.showSensorTooltip(el);
      }
      break;
    }
    case 'showTrolleyTooltip': {
      dash.setSearch('');
      dash.setTab('produksi');
      const el = doc.querySelector(action.selector);
      if (el) {
        el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
        dash.showTrolleyTooltip(el);
      }
      break;
    }
    case 'openQueueModal': {
      dash.setSearch('');
      dash.setTab('produksi');
      dash.openQueueModal(
        action.machineId,
        action.highlightTrolleyId ? { highlightTrolleyId: action.highlightTrolleyId } : undefined
      );
      if (action.hoverRowSelector) {
        const row = doc.querySelector(action.hoverRowSelector);
        if (row) dash.showTrolleyTooltip(row);
      }
      break;
    }
    case 'openAlertPopover': {
      dash.setSearch('');
      dash.setTab('produksi');
      const alertWrap = doc.getElementById('toolbar-alert-wrap');
      if (alertWrap) alertWrap.classList.add('is-open');
      break;
    }
    case 'openAllErrorsModal': {
      dash.setSearch('');
      dash.setTab('produksi');
      dash.openAllErrorsModal();
      break;
    }
    case 'setAlertNormal': {
      dash.setSearch('');
      dash.setTab('produksi');
      dash.setAlertBannerOverride([]);
      break;
    }
    case 'openKpiModal': {
      dash.setSearch('');
      dash.setTab('produksi');
      if (action.modal === 'order') dash.openOrderListModal();
      else if (action.modal === 'trolley') dash.openTrolleyListModal();
      else if (action.modal === 'machine') dash.openMachineListModal();
      else if (action.modal === 'sensor') dash.openSensorListModal();
      else if (action.modal === 'battery') dash.openLowBatteryListModal();
      break;
    }
    case 'openStackedHistory': {
      dash.setSearch('');
      dash.setTab('produksi');
      if (action.parentModal === 'trolley') {
        dash.openTrolleyListModal();
        dash.openTrolleyHistoryModal(action.targetId);
      } else if (action.parentModal === 'machine') {
        dash.openMachineListModal();
        dash.openMachineHistoryModal(action.targetId);
      } else {
        dash.openSensorListModal();
        dash.openSensorHistoryModal(action.targetId, action.slotType ?? 'in');
      }
      break;
    }
    case 'jumpLowBattBay': {
      dash.setSearch('');
      dash.setTab('storage');
      dash.focusStorageBay(action.bayCode);
      break;
    }
    case 'openOrderJourney': {
      dash.setSearch('');
      dash.setTab('produksi');
      dash.openOrderListModal();
      dash.openOrderJourneyModal(action.orderId);
      const secBody = doc.getElementById('secondary-modal-body');
      if (secBody && typeof action.scrollBodyTop === 'number') {
        secBody.scrollTop = action.scrollBodyTop;
      }
      break;
    }
    case 'scrollStorageCarousel': {
      dash.setSearch('');
      dash.setTab('storage');
      dash.scrollStorageArea(action.areaId, action.deltaPx);
      if (action.bayTooltipCode) {
        const bayEl = doc.querySelector(`[data-bay-code="${action.bayTooltipCode}"]`);
        if (bayEl) {
          bayEl.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' });
          dash.showTrolleyTooltip(bayEl);
        }
      }
      break;
    }
    case 'openMissingAudit': {
      dash.setSearch('');
      dash.setTab('missing');
      dash.openMissingAuditModal(action.trolleyId);
      break;
    }
    case 'locateMissingBay': {
      dash.setSearch('');
      dash.setTab('storage');
      dash.focusStorageBay(action.bayCode);
      break;
    }
    case 'resolveMissing': {
      dash.setSearch('');
      dash.setTab('missing');
      dash.resolveMissingTrolley(action.trolleyId);
      break;
    }
  }
}

interface LiveDashboardStageProps {
  dashboardSrc: string;
  beats: DirectorBeat[];
  activeBeatIdx: number;
  activeBeat: DirectorBeat;
  prevBeat: DirectorBeat | null;
}

export const LiveDashboardStage: React.FC<LiveDashboardStageProps> = ({
  dashboardSrc,
  beats,
  activeBeatIdx,
  activeBeat,
  prevBeat,
}) => {
  const frame = useCurrentFrame();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const bootHandleRef = useRef<number | null>(null);
  const layoutCacheRef = useRef<Record<string, MeasuredBeatLayout>>({});
  const appliedKeyRef = useRef<string>('');

  const [iframeReady, setIframeReady] = useState(false);
  const [measuredLayout, setMeasuredLayout] = useState<MeasuredBeatLayout | null>(null);

  // Compute partial character count during typing beats
  const typedChars = useMemo(() => {
    if (activeBeat.action.type !== 'typeSuggest') return 0;
    const elapsed = Math.max(0, frame - activeBeat.atFrame);
    const total = activeBeat.action.text.length;
    const span = Math.max(1, activeBeat.action.typingFrames);
    return Math.min(total, Math.max(1, Math.floor(((elapsed + 1) / span) * total)));
  }, [activeBeat, frame]);

  const beatKey =
    activeBeat.action.type === 'typeSuggest'
      ? `${activeBeat.id}:${typedChars}`
      : activeBeat.id;

  // Delay initial frame render until same-origin iframe dashboard + Google/system fonts are painted
  useEffect(() => {
    const handle = delayRender('Loading live Trolley Tracking Dashboard DOM');
    bootHandleRef.current = handle;

    const safetyTimeout = window.setTimeout(() => {
      if (bootHandleRef.current !== null) {
        continueRender(bootHandleRef.current);
        bootHandleRef.current = null;
      }
    }, 8000);

    return () => {
      window.clearTimeout(safetyTimeout);
      if (bootHandleRef.current !== null) {
        continueRender(bootHandleRef.current);
        bootHandleRef.current = null;
      }
    };
  }, []);

  const handleIframeLoad = () => {
    const iframe = iframeRef.current;
    const win = iframe?.contentWindow as DashboardWindow | null;
    const doc = iframe?.contentDocument;
    if (!win || !doc) return;

    const finalizeBoot = () => {
      injectCaptureOverrides(doc);
      // Force Element.scrollIntoView instant for deterministic capture
      const proto = (win as unknown as { Element: typeof Element }).Element.prototype;
      const origScroll = proto.scrollIntoView;
      proto.scrollIntoView = function (arg?: boolean | ScrollIntoViewOptions) {
        if (typeof arg === 'object' && arg !== null) {
          return origScroll.call(this, { ...arg, behavior: 'instant' as ScrollBehavior });
        }
        return origScroll.call(this, { behavior: 'instant' as ScrollBehavior, block: 'center' });
      };

      setIframeReady(true);
      if (bootHandleRef.current !== null) {
        continueRender(bootHandleRef.current);
        bootHandleRef.current = null;
      }
    };

    const waitReady = () => {
      if (win.TrolleyDashboard) {
        if (doc.fonts && doc.fonts.ready) {
          doc.fonts.ready.then(finalizeBoot).catch(finalizeBoot);
        } else {
          finalizeBoot();
        }
      } else {
        window.setTimeout(waitReady, 25);
      }
    };
    waitReady();
  };

  // Drive deterministic alert ticker scrolling per frame without relying on wall-clock CSS animation
  useEffect(() => {
    if (!iframeReady) return;
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const track = doc.getElementById('alert-ticker-track');
    if (track && track.classList.contains('alert-ticker-track--running')) {
      track.style.transform = `translateX(${-((frame * 1.4) % 900)}px)`;
    } else if (track) {
      track.style.transform = 'none';
    }
  }, [iframeReady, frame]);

  // Idempotently apply active beat state and measure real element coordinates inside iframe
  useEffect(() => {
    if (!iframeReady) return;
    const iframe = iframeRef.current;
    const win = iframe?.contentWindow as DashboardWindow | null;
    const doc = iframe?.contentDocument;
    const dash = win?.TrolleyDashboard;
    if (!win || !doc || !dash) return;

    if (appliedKeyRef.current === beatKey && layoutCacheRef.current[beatKey]) {
      setMeasuredLayout(layoutCacheRef.current[beatKey]);
      return;
    }

    let cancelled = false;
    const h = delayRender(`Applying beat ${beatKey}`);

    try {
      applyAction(doc, dash, activeBeat.action, typedChars);
    } catch {
      // Fall through cleanly to measure fallback
    }

    win.requestAnimationFrame(() => {
      win.requestAnimationFrame(() => {
        if (cancelled) {
          continueRender(h);
          return;
        }
        const camRect = activeBeat.camera.unionSelectors
          ? measureUnionRect(doc, activeBeat.camera.unionSelectors)
          : measureSelectorRect(doc, activeBeat.camera.targetSelector);

        const spotRect = activeBeat.spotlight
          ? activeBeat.spotlight.unionSelectors
            ? measureUnionRect(doc, activeBeat.spotlight.unionSelectors)
            : measureSelectorRect(doc, activeBeat.spotlight.selector)
          : null;

        const cursorRect = activeBeat.cursor?.selector
          ? measureSelectorRect(doc, activeBeat.cursor.selector)
          : null;

        const cursorOffsetX = activeBeat.cursor?.offsetX ?? 0.52;
        const cursorOffsetY = activeBeat.cursor?.offsetY ?? 0.55;
        const layout: MeasuredBeatLayout = {
          key: beatKey,
          cameraCenter: camRect
            ? { x: camRect.x + camRect.width / 2, y: camRect.y + camRect.height / 2 }
            : { x: STAGE_W / 2, y: STAGE_H / 2 },
          spotlightRect: spotRect,
          cursorPos: cursorRect
            ? {
                x: cursorRect.x + cursorRect.width * cursorOffsetX,
                y: cursorRect.y + cursorRect.height * cursorOffsetY,
              }
            : null,
        };

        appliedKeyRef.current = beatKey;
        layoutCacheRef.current[beatKey] = layout;
        // Also store base beat id fallback so previous camera interpolation has immediate coordinates
        layoutCacheRef.current[activeBeat.id] = layout;
        setMeasuredLayout(layout);
        continueRender(h);
      });
    });

    return () => {
      cancelled = true;
      continueRender(h);
    };
  }, [iframeReady, beatKey, activeBeat, typedChars]);

  // Smoothly interpolate camera zoom + clamped pan between prevBeat and activeBeat
  const prevLayout = prevBeat ? layoutCacheRef.current[prevBeat.id] : null;
  const targetScale = activeBeat.camera.scale;
  const fromScale = prevBeat ? prevBeat.camera.scale : 1.0;

  const targetCenter =
    measuredLayout?.key === beatKey
      ? measuredLayout.cameraCenter
      : layoutCacheRef.current[activeBeat.id]?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };

  const fromCenter = prevLayout?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };

  const easeFrames = activeBeat.camera.easeFrames ?? 14;
  const tCam =
    activeBeatIdx === 0 || easeFrames <= 0
      ? 1
      : interpolate(frame - activeBeat.atFrame, [0, easeFrames], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.22, 1, 0.36, 1),
        });

  const curScale = fromScale + (targetScale - fromScale) * tCam;
  const curCx = fromCenter.x + (targetCenter.x - fromCenter.x) * tCam;
  const curCy = fromCenter.y + (targetCenter.y - fromCenter.y) * tCam;

  // Clamp viewport pan so scaled 1400x860 dashboard never pulls blank edges into frame
  const halfVisibleW = STAGE_W / (2 * Math.max(1, curScale));
  const halfVisibleH = STAGE_H / (2 * Math.max(1, curScale));
  const clampedCx =
    curScale <= 1.001
      ? STAGE_W / 2
      : Math.max(halfVisibleW, Math.min(STAGE_W - halfVisibleW, curCx));
  const clampedCy =
    curScale <= 1.001
      ? STAGE_H / 2
      : Math.max(halfVisibleH, Math.min(STAGE_H - halfVisibleH, curCy));

  const tx = STAGE_W / 2 - clampedCx * curScale;
  const ty = STAGE_H / 2 - clampedCy * curScale;

  // Stage container height fits cleanly inside 1848x900 viewport -> scale factor ~1.046
  const activeSpotRect =
    measuredLayout?.key === beatKey ? measuredLayout.spotlightRect : null;
  const activeCursorPos =
    measuredLayout?.key === beatKey ? measuredLayout.cursorPos : null;
  const prevCursorPos = prevLayout?.cursorPos || { x: STAGE_W * 0.5, y: STAGE_H * 0.5 };

  // Keep beat lookup stable across renders (unused param avoids lint issues cleanly)
  void beats;

  return (
    <div
      style={{
        position: 'relative',
        width: STAGE_W,
        height: STAGE_H,
        overflow: 'hidden',
        backgroundColor: '#070d19',
      }}
    >
      {/* Camera Zoom + Pan Group (No will-change: transform so Chromium keeps vector crisp at 2.15x) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          transformOrigin: '0 0',
          transform: `translate(${tx}px, ${ty}px) scale(${curScale})`,
        }}
      >
        <iframe
          ref={iframeRef}
          src={staticFile(dashboardSrc)}
          onLoad={handleIframeLoad}
          title="Trolley Tracking Dashboard"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            border: 'none',
            display: 'block',
            backgroundColor: '#070d19',
          }}
        />

        {/* Vector SVG Spotlight Overlay inside camera space so highlight locks 1:1 with UI */}
        {activeBeat.spotlight ? (
          <CameraSpotlightVFX
            rect={activeSpotRect}
            tone={activeBeat.spotlight.tone}
            label={activeBeat.spotlight.label}
            dimOpacity={activeBeat.spotlight.dimOpacity}
            beatStartFrame={activeBeat.atFrame}
            cameraScale={curScale}
            visibleBounds={{
              minX: clampedCx - halfVisibleW,
              maxX: clampedCx + halfVisibleW,
              minY: clampedCy - halfVisibleH,
              maxY: clampedCy + halfVisibleH,
            }}
          />
        ) : null}

        {/* Animated Virtual Pointer Cursor + Click Ripple */}
        <VirtualCursorVFX
          visible={Boolean(activeBeat.cursor && activeCursorPos)}
          fromX={prevCursorPos.x}
          fromY={prevCursorPos.y}
          toX={activeCursorPos?.x ?? STAGE_W / 2}
          toY={activeCursorPos?.y ?? STAGE_H / 2}
          beatStartFrame={activeBeat.atFrame}
          clickRipple={activeBeat.cursor?.clickRipple}
        />
      </div>

      {/* Shortcut Keycap Toast fixed in lower-right corner of the 1400x860 frame */}
      {activeBeat.keycap ? (
        <KeycapToastVFX
          keys={activeBeat.keycap.keys}
          caption={activeBeat.keycap.caption}
          beatStartFrame={activeBeat.atFrame}
          durationFrames={activeBeat.keycap.durationFrames}
        />
      ) : null}
    </div>
  );
};

