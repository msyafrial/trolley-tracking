import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { LegendBadge } from '../data/sceneNarrative';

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

interface DynamicHeaderBarProps {
  sceneNumber: number;
  badgeText?: string;
  headerTitle: string;
  headerSubtitle: string;
  beatStartFrame: number;
  legendTitle?: string;
  legendItems?: LegendBadge[];
  isSpotlightScene?: boolean;
}

/**
 * VO-Synced 88px Top Keynote Header Bar.
 * Animates cleanly whenever active DirectorBeat updates its headline or legend chips
 * so the on-screen title always matches the narrator sentence word-for-word.
 */
export const DynamicHeaderBar: React.FC<DynamicHeaderBarProps> = ({
  sceneNumber,
  badgeText,
  headerTitle,
  headerSubtitle,
  beatStartFrame,
  legendTitle,
  legendItems,
  isSpotlightScene = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localBeatFrame = Math.max(0, frame - beatStartFrame);
  const titleIn = spring({
    frame: localBeatFrame,
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.7 },
  });

  const accent = isSpotlightScene || badgeText ? '#f59e0b' : '#38bdf8';
  const badgeLabel = badgeText || `Bagian ${String(sceneNumber).padStart(2, '0')} / 12`;
  const translateY = interpolate(titleIn, [0, 1], [6, 0]);

  return (
    <>
      {/* Left VO-Synced Title Pill */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 36,
          height: 62,
          backgroundColor: 'rgba(12, 20, 36, 0.96)',
          border: `1px solid ${accent}55`,
          boxShadow: `0 6px 20px rgba(0,0,0,0.42), 0 0 14px ${accent}1a`,
          borderRadius: 10,
          padding: '8px 16px',
          maxWidth: 880,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 4,
          zIndex: 40,
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            opacity: titleIn,
            transform: `translateY(${translateY}px)`,
          }}
        >
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.09em',
              color: '#070d19',
              backgroundColor: accent,
              padding: '3px 8px',
              borderRadius: 5,
              textTransform: 'uppercase',
              flexShrink: 0,
            }}
          >
            {badgeLabel}
          </span>
          <span
            style={{
              fontSize: 18,
              fontWeight: 700,
              color: '#f8fafc',
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
            }}
          >
            {headerTitle}
          </span>
        </div>
        <span
          style={{
            opacity: titleIn,
            fontSize: 13,
            fontWeight: 500,
            color: '#cbd5e1',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {headerSubtitle}
        </span>
      </div>

      {/* Right VO-Synced Legend Badges */}
      {legendItems && legendItems.length > 0 ? (
        <div
          style={{
            position: 'absolute',
            top: 14,
            right: 36,
            height: 62,
            backgroundColor: 'rgba(12, 20, 36, 0.96)',
            border: '1px solid rgba(56, 189, 248, 0.34)',
            boxShadow: '0 6px 20px rgba(0, 0, 0, 0.42)',
            borderRadius: 10,
            padding: '8px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 5,
            maxWidth: 920,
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
            {legendTitle || `Ringkasan Bagian ${sceneNumber}`}
          </span>
          <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 7, overflow: 'hidden' }}>
            {legendItems.map((item) => {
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
      ) : null}
    </>
  );
};

