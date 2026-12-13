import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface HookTitleCardProps {
  sceneNumber: number;
  plainTitle: string;
  plainTagline: string;
  badgeText?: string;
}

/**
 * Top-left keynote header banner positioned cleanly in the dedicated 86px header zone
 * so the dashboard viewport below is 100% unobstructed.
 */
export const HookTitleCard: React.FC<HookTitleCardProps> = ({
  sceneNumber,
  plainTitle,
  plainTagline,
  badgeText,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 145, mass: 0.8 },
  });

  const exit = interpolate(
    frame,
    [Math.max(12, durationInFrames - 12), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = enter * exit;
  const translateX = interpolate(enter, [0, 1], [-18, 0]);
  const accent = badgeText ? '#f59e0b' : '#38bdf8';

  return (
    <div
      style={{
        position: 'absolute',
        top: 14,
        left: 36,
        opacity,
        transform: `translateX(${translateX}px)`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 4,
        height: 62,
        backgroundColor: 'rgba(12, 20, 36, 0.96)',
        border: `1px solid ${accent}55`,
        boxShadow: `0 6px 20px rgba(0,0,0,0.42), 0 0 14px ${accent}1a`,
        borderRadius: 10,
        padding: '8px 16px',
        maxWidth: 820,
        zIndex: 40,
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
          {badgeText
            ? `${badgeText} • ${String(sceneNumber).padStart(2, '0')}`
            : `Bagian ${String(sceneNumber).padStart(2, '0')} / 12`}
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
          {plainTitle}
        </span>
      </div>
      <span
        style={{
          fontSize: 13,
          fontWeight: 500,
          color: '#cbd5e1',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {plainTagline}
      </span>
    </div>
  );
};
