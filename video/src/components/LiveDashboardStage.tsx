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
  hideTrolleyTooltip(force?: boolean): void;
  closeDetailModal(immediate?: boolean): void;
  closeSecondaryModal(immediate?: boolean): void;
  startClockTick?(): void;
  stopClockTick?(): void;
  showToast?(message: string): void;
  _openSearchSuggestions?(rawQuery: string): void;
  _scrollAndPulse?(selector: string, instant?: boolean): void;
  _positionTooltip?(anchorEl: Element, kind: string): void;
  _renderAlertBanner?(force?: boolean): void;
}

interface DashboardWindow extends Window {
  TrolleyDashboard?: TrolleyDashboardAPI;
  __remotionKeepTooltip?: boolean;
  __remotionPatched?: boolean;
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

/**
 * Pure container-only math scroller inside iframe layout coordinates.
 * Never calls native Element.scrollIntoView() so Chromium NEVER scrolls
 * overflow-clipped ancestors or parent transformed wrappers across frames.
 */
function scrollElementWithinDashboard(doc: Document, el: Element): void {
  const track = el.closest('[data-track-area]') as HTMLElement | null;
  if (track) {
    const tRect = track.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const deltaX = eRect.left - tRect.left - (tRect.width - eRect.width) / 2;
    track.scrollLeft = Math.max(0, Math.round(track.scrollLeft + deltaX));
  }

  const vp = (
    el.closest('#floor-scroll-viewport') ||
    el.closest('#detail-modal-body') ||
    el.closest('#secondary-modal-body')
  ) as HTMLElement | null;

  if (vp) {
    const vRect = vp.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const deltaY = eRect.top - vRect.top - (vRect.height - eRect.height) / 2;
    vp.scrollTop = Math.max(0, Math.round(vp.scrollTop + deltaY));
  }
  void doc.body.offsetHeight;
}

function injectCaptureOverrides(doc: Document): void {
  if (doc.getElementById('__remotion_stage_css')) return;
  const style = doc.createElement('style');
  style.id = '__remotion_stage_css';
  style.textContent = `
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
      will-change: auto !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
    }
    html, body {
      overflow: clip !important;
    }
    /* Solid scrim & un-transformed modal card prevent GPU layer subpixel caching drift across Chrome workers */
    .modal-backdrop {
      background-color: rgba(2, 6, 23, 0.80) !important;
    }
    .modal-backdrop--nested {
      background-color: rgba(2, 6, 23, 0.64) !important;
    }
    .modal-backdrop.is-open .modal-card {
      opacity: 1 !important;
      transform: none !important;
    }
    /* Block accidental :hover / :focus-within popover openings; only .is-open controls it */
    .toolbar-alert-wrap:hover .alert-popover,
    .toolbar-alert-wrap:focus-within .alert-popover {
      opacity: 0 !important;
      visibility: hidden !important;
      pointer-events: none !important;
    }
    .toolbar-alert-wrap.is-open .alert-popover {
      opacity: 1 !important;
      visibility: visible !important;
      pointer-events: auto !important;
      transform: translate(-50%, 0) !important;
    }
    .trolley-tooltip.is-visible {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  doc.head.appendChild(style);
}

function patchDashboardDeterministic(
  win: DashboardWindow,
  doc: Document,
  dash: TrolleyDashboardAPI
): void {
  if (win.__remotionPatched) return;
  win.__remotionPatched = true;

  dash.stopClockTick?.();
  dash.startClockTick = () => dash;

  // Override Element.scrollIntoView globally inside dashboard iframe with pure container scroller
  const proto = (win as unknown as { Element: typeof Element }).Element.prototype;
  proto.scrollIntoView = function () {
    scrollElementWithinDashboard(doc, this);
  };

  // Prevent modalCloseBtn.focus() / secondaryModalCloseBtn.focus() from ever scrolling an ancestor
  const htmlProto = (win as unknown as { HTMLElement: typeof HTMLElement }).HTMLElement.prototype;
  const origFocus = htmlProto.focus;
  htmlProto.focus = function (options?: FocusOptions) {
    return origFocus.call(this, { ...(options || {}), preventScroll: true });
  };

  const origHide = dash.hideTrolleyTooltip.bind(dash);
  dash.hideTrolleyTooltip = (force?: boolean) => {
    if (!force && win.__remotionKeepTooltip) {
      return;
    }
    origHide();
  };

  // Replace async RAF+setTimeout _scrollAndPulse with 100% synchronous deterministic positioning
  dash._scrollAndPulse = (selector: string) => {
    const prevEls = doc.querySelectorAll('.is-highlighted');
    prevEls.forEach((node) => node.classList.remove('is-highlighted'));
    if (!selector) return;
    const target = doc.querySelector(selector);
    if (!target) return;
    scrollElementWithinDashboard(doc, target);
    target.classList.add('is-highlighted');
  };

  // Replace smooth scrollBy with deterministic absolute scrollLeft
  dash.scrollStorageArea = (areaId: string, deltaPx: number) => {
    const track = doc.querySelector(`[data-track-area="${CSS.escape(areaId)}"]`) as HTMLElement | null;
    if (track) {
      track.scrollLeft = Math.max(0, deltaPx);
    }
    return dash;
  };

  // Replace wall-clock auto-removing toast with persistent deterministic toast
  dash.showToast = (message: string) => {
    const region = doc.getElementById('toast-region');
    if (!region) return dash;
    region.innerHTML = '';
    const el = doc.createElement('div');
    el.className = 'toast-item';
    el.textContent = message;
    region.appendChild(el);
    return dash;
  };
}

function cleanDashboardState(
  win: DashboardWindow,
  doc: Document,
  dash: TrolleyDashboardAPI,
  resetMutated: boolean
): void {
  win.__remotionKeepTooltip = false;
  dash.hideTrolleyTooltip(true);
  dash.closeSecondaryModal(true);
  dash.closeDetailModal(true);

  if (resetMutated) {
    dash.reset();
    injectCaptureOverrides(doc);
    win.__remotionPatched = false;
    patchDashboardDeterministic(win, doc, dash);
  }

  dash.setAlertBannerOverride(null);
  const alertWrap = doc.getElementById('toolbar-alert-wrap');
  if (alertWrap) alertWrap.classList.remove('is-open');
  const suggestDrop = doc.getElementById('search-suggest-dropdown');
  if (suggestDrop) suggestDrop.hidden = true;
  const toastRegion = doc.getElementById('toast-region');
  if (toastRegion) toastRegion.innerHTML = '';
  const vp = doc.getElementById('floor-scroll-viewport');
  if (vp) vp.scrollTop = 0;
  const dBody = doc.getElementById('detail-modal-body');
  if (dBody) dBody.scrollTop = 0;
  const sBody = doc.getElementById('secondary-modal-body');
  if (sBody) sBody.scrollTop = 0;
  doc.querySelectorAll('[data-track-area]').forEach((el) => {
    (el as HTMLElement).scrollLeft = 0;
  });
  doc.querySelectorAll('.is-highlighted').forEach((el) => {
    el.classList.remove('is-highlighted');
  });

  // Always anchor iframe root scroll cleanly at (0,0)
  doc.documentElement.scrollTop = 0;
  doc.documentElement.scrollLeft = 0;
  doc.body.scrollTop = 0;
  doc.body.scrollLeft = 0;
  win.scrollTo(0, 0);
}

function applyAction(
  win: DashboardWindow,
  doc: Document,
  dash: TrolleyDashboardAPI,
  action: DashboardAction,
  typedChars: number,
  resetMutated: boolean
): void {
  cleanDashboardState(win, doc, dash, resetMutated);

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
      dash.setStorageFilter('all');
      dash.setMissingFilter('all');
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
    case 'execSearchNoModal': {
      dash.setTab('produksi');
      dash.setSearch(action.query);
      dash.closeDetailModal(true);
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
        scrollElementWithinDashboard(doc, el);
        win.__remotionKeepTooltip = true;
        dash.showSensorTooltip(el);
        void doc.body.offsetHeight;
        dash._positionTooltip?.(el, 'sensor');
      }
      break;
    }
    case 'showTrolleyTooltip': {
      dash.setSearch('');
      dash.setTab('produksi');
      const el = doc.querySelector(action.selector);
      if (el) {
        scrollElementWithinDashboard(doc, el);
        win.__remotionKeepTooltip = true;
        dash.showTrolleyTooltip(el);
        void doc.body.offsetHeight;
        dash._positionTooltip?.(el, 'trolley');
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
      void doc.body.offsetHeight;
      if (action.hoverRowSelector) {
        const row = doc.querySelector(action.hoverRowSelector);
        if (row) {
          win.__remotionKeepTooltip = true;
          dash.showTrolleyTooltip(row);
          void doc.body.offsetHeight;
          dash._positionTooltip?.(row, 'trolley');
        }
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
      void doc.body.offsetHeight;
      const secBody = doc.getElementById('secondary-modal-body');
      if (secBody && typeof action.scrollBodyTop === 'number') {
        secBody.scrollTop = action.scrollBodyTop;
      }
      break;
    }
    case 'scrollStorageCarousel': {
      dash.setSearch('');
      dash.setStorageFilter('all');
      dash.setTab('storage');
      const vp = doc.getElementById('floor-scroll-viewport');
      if (vp && typeof action.scrollTop === 'number') {
        vp.scrollTop = action.scrollTop;
      }
      dash.scrollStorageArea(action.areaId, action.deltaPx);
      if (action.bayTooltipCode) {
        const bayEl = doc.querySelector(`[data-bay-code="${action.bayTooltipCode}"]`);
        if (bayEl) {
          scrollElementWithinDashboard(doc, bayEl);
          win.__remotionKeepTooltip = true;
          dash.showTrolleyTooltip(bayEl);
          void doc.body.offsetHeight;
          dash._positionTooltip?.(bayEl, 'trolley');
        }
      }
      break;
    }
    case 'openMissingAudit': {
      dash.setSearch('');
      dash.setMissingFilter('all');
      dash.setTab('missing');
      dash.openMissingAuditModal(action.trolleyId);
      break;
    }
    case 'locateMissingBay': {
      dash.setSearch('');
      dash.setStorageFilter('all');
      dash.setTab('storage');
      dash.focusStorageBay(action.bayCode);
      break;
    }
    case 'resolveMissing': {
      dash.setSearch('');
      dash.setMissingFilter('all');
      dash.setTab('missing');
      dash.resolveMissingTrolley(action.trolleyId);
      break;
    }
  }
  void doc.body.offsetHeight;
}

function measureBeatTargets(
  doc: Document,
  beat: DirectorBeat,
  inPreClick: boolean
): {
  cameraCenter: { x: number; y: number };
  spotlightRect: RectBox | null;
  cursorPos: { x: number; y: number } | null;
} {
  if (inPreClick && beat.preClick) {
    const clickRect = measureSelectorRect(doc, beat.preClick.selector);
    const ox = beat.preClick.offsetX ?? 0.5;
    const oy = beat.preClick.offsetY ?? 0.52;
    return {
      cameraCenter: clickRect
        ? { x: clickRect.x + clickRect.width / 2, y: clickRect.y + clickRect.height / 2 }
        : { x: STAGE_W / 2, y: STAGE_H / 2 },
      spotlightRect: clickRect,
      cursorPos: clickRect
        ? { x: clickRect.x + clickRect.width * ox, y: clickRect.y + clickRect.height * oy }
        : null,
    };
  }

  const camRect = beat.camera.unionSelectors
    ? measureUnionRect(doc, beat.camera.unionSelectors)
    : measureSelectorRect(doc, beat.camera.targetSelector);

  const spotRect = beat.spotlight
    ? beat.spotlight.unionSelectors
      ? measureUnionRect(doc, beat.spotlight.unionSelectors)
      : measureSelectorRect(doc, beat.spotlight.selector)
    : null;

  const cursorRect = beat.cursor?.selector ? measureSelectorRect(doc, beat.cursor.selector) : null;
  const cursorOffsetX = beat.cursor?.offsetX ?? 0.52;
  const cursorOffsetY = beat.cursor?.offsetY ?? 0.55;

  return {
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
}

interface LiveDashboardStageProps {
  dashboardSrc: string;
  beats: DirectorBeat[];
  activeBeatIdx: number;
  activeBeat: DirectorBeat;
  prevBeat: DirectorBeat | null;
  suppressOverlays?: boolean;
  viewportWidth?: number;
  viewportHeight?: number;
}

export const LiveDashboardStage: React.FC<LiveDashboardStageProps> = ({
  dashboardSrc,
  beats,
  activeBeatIdx,
  activeBeat,
  prevBeat,
  suppressOverlays = false,
  viewportWidth = STAGE_W,
  viewportHeight = STAGE_H,
}) => {
  const frame = useCurrentFrame();
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const bootHandleRef = useRef<number | null>(null);
  const pendingRenderRef = useRef<{ handle: number; key: string } | null>(null);
  const layoutCacheRef = useRef<Record<string, MeasuredBeatLayout>>({});
  const appliedKeyRef = useRef<string>('');
  const mutatedStateRef = useRef<boolean>(false);

  const [iframeReady, setIframeReady] = useState(false);
  const [measuredLayout, setMeasuredLayout] = useState<MeasuredBeatLayout | null>(null);

  const preDelay = activeBeat.preClick ? activeBeat.preClick.delayFrames ?? 14 : 0;
  const inPreClick = Boolean(activeBeat.preClick && frame < activeBeat.atFrame + preDelay);

  // Compute partial character count during typing beats
  const typedChars = useMemo(() => {
    if (activeBeat.action.type !== 'typeSuggest') return 0;
    const elapsed = Math.max(0, frame - activeBeat.atFrame);
    const total = activeBeat.action.text.length;
    const span = Math.max(1, activeBeat.action.typingFrames);
    return Math.min(total, Math.max(1, Math.floor(((elapsed + 1) / span) * total)));
  }, [activeBeat, frame]);

  const beatKey = inPreClick
    ? `${activeBeat.id}:preclick`
    : activeBeat.action.type === 'typeSuggest'
      ? `${activeBeat.id}:${typedChars}`
      : activeBeat.id;

  // Delay initial frame render until same-origin iframe dashboard + fonts are ready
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
      if (win.TrolleyDashboard) {
        patchDashboardDeterministic(win, doc, win.TrolleyDashboard);
      }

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

  // Drive deterministic alert ticker scrolling + overtime/standby machine outline glow per frame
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

    const pulseWave = 0.5 + 0.5 * Math.sin((frame / 30) * Math.PI * 1.4);
    const overGlow = 0.14 + 0.28 * pulseWave;
    const standbyGlow = 0.12 + 0.26 * pulseWave;
    doc.querySelectorAll('.machine-card--overtarget, .machine-card--error').forEach((el) => {
      const hEl = el as HTMLElement;
      hEl.style.borderColor = `rgba(239, 68, 68, ${(0.45 + 0.52 * pulseWave).toFixed(2)})`;
      hEl.style.boxShadow = `0 0 0 1px rgba(239, 68, 68, ${overGlow.toFixed(2)}), 0 0 14px rgba(239, 68, 68, ${(overGlow * 0.7).toFixed(2)})`;
    });
    doc.querySelectorAll('.machine-card--standby').forEach((el) => {
      const hEl = el as HTMLElement;
      hEl.style.borderColor = `rgba(250, 204, 21, ${(0.42 + 0.54 * pulseWave).toFixed(2)})`;
      hEl.style.boxShadow = `0 0 0 1px rgba(250, 204, 21, ${standbyGlow.toFixed(2)}), 0 0 12px rgba(250, 204, 21, ${(standbyGlow * 0.65).toFixed(2)})`;
    });

    // Guard parent wrappers against any stray browser scroll offsets
    if (stageRootRef.current) {
      stageRootRef.current.scrollTop = 0;
      stageRootRef.current.scrollLeft = 0;
    }
  }, [iframeReady, frame, beatKey]);

  // Synchronously apply active beat state and measure coordinates; commit handle finishes in effect below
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

    if (pendingRenderRef.current) {
      continueRender(pendingRenderRef.current.handle);
      pendingRenderRef.current = null;
    }

    const h = delayRender(`Applying beat ${beatKey}`);
    pendingRenderRef.current = { handle: h, key: beatKey };

    let layout: MeasuredBeatLayout = {
      key: beatKey,
      cameraCenter: { x: STAGE_W / 2, y: STAGE_H / 2 },
      spotlightRect: null,
      cursorPos: null,
    };

    try {
      // Pre-measure prevBeat if missing in this concurrent worker
      if (prevBeat && !layoutCacheRef.current[prevBeat.id]) {
        const prevChars =
          prevBeat.action.type === 'typeSuggest' ? prevBeat.action.text.length : 0;
        const needResetPrev =
          mutatedStateRef.current && prevBeat.action.type !== 'resolveMissing';
        if (needResetPrev) mutatedStateRef.current = false;
        applyAction(win, doc, dash, prevBeat.action, prevChars, needResetPrev);
        if (prevBeat.action.type === 'resolveMissing') mutatedStateRef.current = true;
        const prevMeasured = measureBeatTargets(doc, prevBeat, false);
        layoutCacheRef.current[prevBeat.id] = {
          key: prevBeat.id,
          ...prevMeasured,
        };
      }

      // Pre-measure :preclick layout if this worker skipped directly into post-click phase
      if (!inPreClick && activeBeat.preClick && !layoutCacheRef.current[`${activeBeat.id}:preclick`]) {
        const setupAct =
          activeBeat.preClick.setupAction ?? prevBeat?.action ?? { type: 'resetFloor', scrollTop: 0 };
        const needResetSetup =
          mutatedStateRef.current && setupAct.type !== 'resolveMissing';
        if (needResetSetup) mutatedStateRef.current = false;
        applyAction(win, doc, dash, setupAct, 0, needResetSetup);
        if (setupAct.type === 'resolveMissing') mutatedStateRef.current = true;
        const preMeasured = measureBeatTargets(doc, activeBeat, true);
        layoutCacheRef.current[`${activeBeat.id}:preclick`] = {
          key: `${activeBeat.id}:preclick`,
          ...preMeasured,
        };
      }

      const targetAction =
        inPreClick && activeBeat.preClick
          ? activeBeat.preClick.setupAction ?? prevBeat?.action ?? { type: 'resetFloor', scrollTop: 0 }
          : activeBeat.action;

      const needResetNow =
        mutatedStateRef.current && targetAction.type !== 'resolveMissing';
      if (needResetNow) mutatedStateRef.current = false;
      applyAction(win, doc, dash, targetAction, typedChars, needResetNow);
      if (targetAction.type === 'resolveMissing') mutatedStateRef.current = true;

      const measured = measureBeatTargets(doc, activeBeat, inPreClick);
      layout = {
        key: beatKey,
        cameraCenter: measured.cameraCenter,
        spotlightRect: measured.spotlightRect,
        cursorPos: measured.cursorPos,
      };
    } catch {
      // Fall through cleanly with default layout
    }

    appliedKeyRef.current = beatKey;
    layoutCacheRef.current[beatKey] = layout;
    if (!inPreClick) {
      layoutCacheRef.current[activeBeat.id] = layout;
    }
    setMeasuredLayout(layout);

    return () => {
      if (pendingRenderRef.current && pendingRenderRef.current.handle === h) {
        continueRender(h);
        pendingRenderRef.current = null;
      }
    };
  }, [iframeReady, beatKey, activeBeat, prevBeat, typedChars, inPreClick]);

  // Release delayRender ONLY after React has committed measuredLayout for beatKey & painted 1 RAF
  useEffect(() => {
    const pending = pendingRenderRef.current;
    if (!pending || pending.key !== beatKey) return;
    if (measuredLayout?.key !== beatKey) return;

    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      if (pendingRenderRef.current && pendingRenderRef.current.handle === pending.handle) {
        continueRender(pending.handle);
        pendingRenderRef.current = null;
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [measuredLayout, beatKey]);

  // Smoothly interpolate camera zoom + clamped pan between prevBeat and activeBeat
  const prevLayout = prevBeat ? layoutCacheRef.current[prevBeat.id] : null;
  const activeEaseStart = activeBeat.atFrame + preDelay;

  let targetScale = activeBeat.camera.scale;
  let fromScale = prevBeat ? prevBeat.camera.scale : 1.0;

  const driftAmt = activeBeat.camera.driftScale ?? 0;
  if (driftAmt > 0 && !inPreClick) {
    const nextBeat = activeBeatIdx + 1 < beats.length ? beats[activeBeatIdx + 1] : null;
    const span = nextBeat ? Math.max(30, nextBeat.atFrame - activeEaseStart) : 160;
    targetScale += interpolate(
      frame - activeEaseStart,
      [0, span],
      [0, driftAmt],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
  }

  let targetCenter =
    measuredLayout?.key === beatKey
      ? measuredLayout.cameraCenter
      : layoutCacheRef.current[activeBeat.id]?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };

  let fromCenter = prevLayout?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };
  let tCam = 1;

  if (inPreClick) {
    if (prevBeat && !activeBeat.preClick?.setupAction) {
      targetScale = prevBeat.camera.scale;
      fromScale = prevBeat.camera.scale;
      targetCenter = prevLayout?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };
      fromCenter = targetCenter;
    } else {
      targetScale = Math.min(1.38, activeBeat.camera.scale > 1.38 ? 1.28 : 1.16);
      fromScale = prevBeat ? prevBeat.camera.scale : 1.0;
      const preLayout = layoutCacheRef.current[beatKey];
      targetCenter = preLayout?.cameraCenter || measuredLayout?.cameraCenter || { x: STAGE_W / 2, y: STAGE_H / 2 };
      tCam = interpolate(frame - activeBeat.atFrame, [0, 8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.bezier(0.22, 1, 0.36, 1),
      });
    }
  } else {
    if (activeBeat.preClick) {
      fromScale = prevBeat && !activeBeat.preClick.setupAction ? prevBeat.camera.scale : 1.16;
      const preCached = layoutCacheRef.current[`${activeBeat.id}:preclick`];
      if (preCached) {
        fromCenter = preCached.cameraCenter;
      }
    }
    const easeFrames = activeBeat.camera.easeFrames ?? 14;
    tCam =
      (activeBeatIdx === 0 && !activeBeat.preClick) || easeFrames <= 0
        ? 1
        : interpolate(frame - activeEaseStart, [0, easeFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });
  }

  const curScale = fromScale + (targetScale - fromScale) * tCam;
  const curCx = fromCenter.x + (targetCenter.x - fromCenter.x) * tCam;
  const curCy = fromCenter.y + (targetCenter.y - fromCenter.y) * tCam;

  const vpW = viewportWidth;
  const vpH = viewportHeight;
  const safeScale = Math.max(0.5, curScale);
  const halfVisibleW = vpW / (2 * safeScale);
  const halfVisibleH = vpH / (2 * safeScale);
  const clampedCx =
    halfVisibleW * 2 >= STAGE_W
      ? STAGE_W / 2
      : Math.max(halfVisibleW, Math.min(STAGE_W - halfVisibleW, curCx));
  const clampedCy =
    halfVisibleH * 2 >= STAGE_H
      ? STAGE_H / 2
      : Math.max(halfVisibleH, Math.min(STAGE_H - halfVisibleH, curCy));

  const rawTx = vpW / 2 - clampedCx * safeScale;
  const rawTy = vpH / 2 - clampedCy * safeScale;
  const isSettled = tCam >= 0.9999 && driftAmt === 0;
  const tx = isSettled ? Math.round(rawTx) : rawTx;
  const ty = isSettled ? Math.round(rawTy) : rawTy;

  const activeSpotRect =
    measuredLayout?.key === beatKey ? measuredLayout.spotlightRect : null;
  const activeCursorPos =
    measuredLayout?.key === beatKey ? measuredLayout.cursorPos : null;
  const prevCursorPos = prevLayout?.cursorPos || { x: STAGE_W * 0.5, y: STAGE_H * 0.5 };

  const showSpotlight = Boolean(!suppressOverlays && activeBeat.spotlight && !inPreClick && activeSpotRect);
  const showCursor = Boolean(
    !suppressOverlays && activeCursorPos && (inPreClick || activeBeat.cursor)
  );
  const clickOffset = inPreClick ? Math.max(4, preDelay - 4) : 10;

  return (
    <div
      ref={stageRootRef}
      style={{
        position: 'relative',
        width: vpW,
        height: vpH,
        overflow: 'clip',
        backgroundColor: '#070d19',
      }}
    >
      {/* Camera Zoom + Pan Group */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: STAGE_W,
          height: STAGE_H,
          transformOrigin: '0 0',
          transform: `translate(${tx}px, ${ty}px) scale(${safeScale})`,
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
        {showSpotlight && activeBeat.spotlight ? (
          <CameraSpotlightVFX
            rect={activeSpotRect}
            tone={activeBeat.spotlight.tone}
            label={activeBeat.spotlight.label}
            dimOpacity={activeBeat.spotlight.dimOpacity}
            beatStartFrame={activeEaseStart}
            cameraScale={safeScale}
            visibleBounds={{
              minX: Math.max(0, clampedCx - halfVisibleW),
              maxX: Math.min(STAGE_W, clampedCx + halfVisibleW),
              minY: Math.max(0, clampedCy - halfVisibleH),
              maxY: Math.min(STAGE_H, clampedCy + halfVisibleH),
            }}
          />
        ) : null}

        {/* Animated Virtual Pointer Cursor + Double-Ring Click Ripple */}
        <VirtualCursorVFX
          visible={showCursor}
          fromX={prevCursorPos.x}
          fromY={prevCursorPos.y}
          toX={activeCursorPos?.x ?? STAGE_W / 2}
          toY={activeCursorPos?.y ?? STAGE_H / 2}
          beatStartFrame={inPreClick ? activeBeat.atFrame : activeEaseStart}
          clickRipple={inPreClick ? true : activeBeat.cursor?.clickRipple}
          glideFrames={inPreClick ? Math.max(5, preDelay - 4) : 10}
          clickAtOffset={clickOffset}
        />
      </div>

      {/* Shortcut Keycap Toast fixed in lower-right corner of the 1400x860 frame */}
      {!suppressOverlays && activeBeat.keycap ? (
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
