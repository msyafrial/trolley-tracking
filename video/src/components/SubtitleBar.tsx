import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { SubtitleCue } from '../types/timeline';

interface SubtitleBarProps {
  cues: SubtitleCue[];
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({ cues }) => {
  const frame = useCurrentFrame();
  const activeCue = cues.find((c) => frame >= c.startFrame && frame < c.endFrame);

  if (!activeCue) {
    return null;
  }

  const localFrame = frame - activeCue.startFrame;
  const totalSpan = Math.max(1, activeCue.endFrame - activeCue.startFrame);
  const fadeIn = interpolate(localFrame, [0, 4], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(localFrame, [Math.max(4, totalSpan - 4), totalSpan], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(localFrame, [0, 5], [8, 0], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 18,
        display: 'flex',
        justifyContent: 'center',
        paddingLeft: 80,
        paddingRight: 80,
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          maxWidth: 1320,
          backgroundColor: 'rgba(7, 13, 25, 0.96)',
          border: '1px solid rgba(56, 189, 248, 0.38)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55), 0 0 18px rgba(56, 189, 248, 0.12)',
          borderRadius: 10,
          padding: '10px 26px',
        }}
      >
        <p
          style={{
            margin: 0,
            color: '#f8fafc',
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            fontSize: 25,
            fontWeight: 600,
            lineHeight: 1.32,
            textAlign: 'center',
            letterSpacing: '-0.01em',
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
          }}
        >
          {activeCue.text}
        </p>
      </div>
    </div>
  );
};

