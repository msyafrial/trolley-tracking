import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export type SpotlightTone = 'sky' | 'emerald' | 'amber' | 'red' | 'purple' | 'slate';

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface VisibleBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface CameraSpotlightVFXProps {
  rect: RectBox | null;
  tone: SpotlightTone;
  label?: string;
  dimOpacity?: number;
  beatStartFrame: number;
  cameraScale?: number;
  visibleBounds?: VisibleBounds;
}

const TONE_MAP: Record<SpotlightTone, { stroke: string; glow: string; bg: string; text: string }> = {
  sky: {
    stroke: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.45)',
    bg: 'rgba(12, 74, 110, 0.94)',
    text: '#e0f2fe',
  },
  emerald: {
    stroke: '#10b981',
    glow: 'rgba(16, 185, 129, 0.45)',
    bg: 'rgba(6, 78, 59, 0.94)',
    text: '#d1fae5',
  },
  amber: {
    stroke: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.48)',
    bg: 'rgba(120, 53, 15, 0.94)',
    text: '#fef3c7',
  },
  red: {
    stroke: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.50)',
    bg: 'rgba(127, 29, 29, 0.94)',
    text: '#fee2e2',
  },
  purple: {
    stroke: '#e879f9',
    glow: 'rgba(232, 121, 249, 0.48)',
    bg: 'rgba(88, 28, 135, 0.94)',
    text: '#fae8ff',
  },
  slate: {
    stroke: '#94a3b8',
    glow: 'rgba(148, 163, 184, 0.40)',
    bg: 'rgba(30, 41, 59, 0.96)',
    text: '#e2e8f0',
  },
};

const STAGE_W = 1400;
const STAGE_H = 860;

/**
 * Vector SVG cutout spotlight + glowing corner reticle + clamped callout badge
 * locked directly inside the 1400x860 dashboard stage coordinates.
 */
export const CameraSpotlightVFX: React.FC<CameraSpotlightVFXProps> = ({
  rect,
  tone,
  label,
  dimOpacity = 0.44,
  beatStartFrame,
  cameraScale = 1,
  visibleBounds,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!rect || rect.width <= 0 || rect.height <= 0) {
    return null;
  }

  const localFrame = Math.max(0, frame - beatStartFrame);
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });

  const pulse = 0.7 + 0.3 * Math.sin((localFrame / 18) * Math.PI);
  const palette = TONE_MAP[tone];

  const pad = 8;
  const rx = Math.max(4, rect.x - pad);
  const ry = Math.max(4, rect.y - pad);
  const rw = Math.min(STAGE_W - rx - 4, rect.width + pad * 2);
  const rh = Math.min(STAGE_H - ry - 4, rect.height + pad * 2);

  // Keep callout pill proportionally sized and strictly inside current zoomed viewport bounds
  const invScale = cameraScale > 1.15 ? 1 / Math.pow(cameraScale, 0.72) : 1;
  const bounds = visibleBounds ?? { minX: 0, maxX: STAGE_W, minY: 0, maxY: STAGE_H };
  const pillH = 30 * invScale;
  const maxPillW = Math.min(390 * invScale, (bounds.maxX - bounds.minX) - 24);
  const estPillW = Math.min(maxPillW, ((label?.length ?? 20) * 7.2 + 34) * invScale);

  const spaceAbove = ry - bounds.minY;
  const placeAbove = spaceAbove > pillH + 10;
  const pillY = placeAbove
    ? Math.max(bounds.minY + 8, ry - pillH - 8)
    : Math.min(bounds.maxY - pillH - 8, ry + rh + 8);
  const pillX = Math.max(
    bounds.minX + 10,
    Math.min(bounds.maxX - estPillW - 10, rx)
  );

  const maskId = `spot-mask-${beatStartFrame}`;
  const expandOffset = interpolate(enter, [0, 1], [14, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 20,
        opacity: enter,
      }}
    >
      <svg
        width={STAGE_W}
        height={STAGE_H}
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <mask id={maskId}>
            <rect x={0} y={0} width={STAGE_W} height={STAGE_H} fill="white" />
            <rect
              x={rx - expandOffset}
              y={ry - expandOffset}
              width={rw + expandOffset * 2}
              height={rh + expandOffset * 2}
              rx={10}
              fill="black"
            />
          </mask>
        </defs>

        {/* Soft dimmed focus backdrop outside highlighted element */}
        <rect
          x={0}
          y={0}
          width={STAGE_W}
          height={STAGE_H}
          fill={`rgba(3, 7, 18, ${dimOpacity * enter})`}
          mask={`url(#${maskId})`}
        />

        {/* Subtle outer aura */}
        <rect
          x={rx - 2}
          y={ry - 2}
          width={rw + 4}
          height={rh + 4}
          rx={11}
          fill="none"
          stroke={palette.stroke}
          strokeOpacity={0.32 * pulse}
          strokeWidth={5}
        />

        {/* Crisp inner spotlight border */}
        <rect
          x={rx}
          y={ry}
          width={rw}
          height={rh}
          rx={9}
          fill="none"
          stroke={palette.stroke}
          strokeOpacity={0.95}
          strokeWidth={2}
        />
      </svg>

      {label ? (
        <div
          style={{
            position: 'absolute',
            left: pillX,
            top: pillY,
            transform: `scale(${invScale})`,
            transformOrigin: 'top left',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            backgroundColor: palette.bg,
            border: `1px solid ${palette.stroke}`,
            boxShadow: `0 6px 18px rgba(0, 0, 0, 0.55), 0 0 14px ${palette.glow}`,
            borderRadius: 7,
            padding: '5px 12px',
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            maxWidth: 420,
          }}
        >
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: '999px',
              backgroundColor: palette.stroke,
              boxShadow: `0 0 8px ${palette.stroke}`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              color: palette.text,
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: '0.01em',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {label}
          </span>
        </div>
      ) : null}
    </div>
  );
};

