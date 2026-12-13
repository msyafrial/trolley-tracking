import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { LegendBadge, SceneStoryMeta } from '../data/sceneNarrative';

const TONE_COLORS: Record<LegendBadge['tone'], { bg: string; border: string; dot: string; text: string }> = {
  sky: {
    bg: 'rgba(14, 165, 233, 0.14)',
    border: 'rgba(56, 189, 248, 0.45)',
    dot: '#38bdf8',
    text: '#e0f2fe',
  },
  emerald: {
    bg: 'rgba(16, 185, 129, 0.14)',
    border: 'rgba(16, 185, 129, 0.45)',
    dot: '#10b981',
    text: '#d1fae5',
  },
  amber: {
    bg: 'rgba(245, 158, 11, 0.15)',
    border: 'rgba(245, 158, 11, 0.48)',
    dot: '#f59e0b',
    text: '#fef3c7',
  },
  red: {
    bg: 'rgba(239, 68, 68, 0.15)',
    border: 'rgba(239, 68, 68, 0.48)',
    dot: '#ef4444',
    text: '#fee2e2',
  },
  purple: {
    bg: 'rgba(232, 121, 249, 0.14)',
    border: 'rgba(232, 121, 249, 0.45)',
    dot: '#e879f9',
    text: '#fae8ff',
  },
  slate: {
    bg: 'rgba(100, 116, 139, 0.2)',
    border: 'rgba(148, 163, 184, 0.42)',
    dot: '#94a3b8',
    text: '#e2e8f0',
  },
};

interface LaymanCalloutOverlayProps {
  story: SceneStoryMeta;
  sceneNumber: number;
  appearAtFrame: number;
  durationInFrames: number;
}

/**
 * Compact top-right legend pill bar placed cleanly inside the 86px header strip
 * so it never covers KPI cards or active modals on the dashboard below.
 */
export const LaymanCalloutOverlay: React.FC<LaymanCalloutOverlayProps> = ({
  story,
  sceneNumber,
  appearAtFrame,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!story.legendItems || story.legendItems.length === 0) {
    return null;
  }

  const localFrame = frame - appearAtFrame;
  if (localFrame < 0 || localFrame > durationInFrames) {
    return null;
  }
  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.8 },
  });
  const exit = interpolate(
    localFrame,
    [Math.max(12, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = enter * exit;
  const translateX = interpolate(enter, [0, 1], [22, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 14,
        right: 36,
        height: 62,
        opacity,
        transform: `translateX(${translateX}px)`,
        backgroundColor: 'rgba(12, 20, 36, 0.96)',
        border: '1px solid rgba(56, 189, 248, 0.34)',
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.42)',
        borderRadius: 10,
        padding: '8px 14px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 5,
        maxWidth: 980,
        zIndex: 42,
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.09em',
          textTransform: 'uppercase',
          color: '#38bdf8',
          lineHeight: 1,
        }}
      >
        {story.legendTitle || `Ringkasan Bagian ${sceneNumber}`}
      </span>

      <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 7, overflow: 'hidden' }}>
        {story.legendItems.map((item) => {
          const palette = TONE_COLORS[item.tone];
          return (
            <div
              key={item.label}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                backgroundColor: palette.bg,
                border: `1px solid ${palette.border}`,
                borderRadius: 6,
                padding: '4px 9px',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '999px',
                  backgroundColor: palette.dot,
                  boxShadow: `0 0 8px ${palette.dot}`,
                }}
              />
              <span
                style={{
                  color: palette.text,
                  fontSize: 12.5,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
