import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { ShortSubtitleCue } from '../types/timeline';

interface ShortSubtitleOverlayProps {
  cues: ShortSubtitleCue[];
}

/**
 * Large word-highlighted caption bar positioned inside the YouTube Shorts Safe Zone:
 *  - top: 1252px (below the 984x870 hero bezel ending at 1220px)
 *  - right: 168px (clears YouTube Shorts right-side action buttons >=160px)
 *  - max bottom <= 1450px (clears YouTube Shorts bottom 420px title/link area)
 *  - automatically hides when ShortClosingEndCard enters full screen (frame >= 818).
 */
export const ShortSubtitleOverlay: React.FC<ShortSubtitleOverlayProps> = ({ cues }) => {
  const frame = useCurrentFrame();

  if (frame >= 818) {
    return null;
  }

  const activeCue = cues.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!activeCue) {
    return null;
  }

  const localFrame = frame - activeCue.startFrame;
  const totalSpan = Math.max(1, activeCue.endFrame - activeCue.startFrame);
  const fadeIn = interpolate(localFrame, [0, 3], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(localFrame, [Math.max(3, totalSpan - 3), totalSpan], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(localFrame, [0, 4], [8, 0], { extrapolateRight: 'clamp' });

  return (
    <div
      style={{
        position: 'absolute',
        top: 1254,
        left: 48,
        right: 168,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${translateY}px)`,
          backgroundColor: 'rgba(7, 13, 25, 0.94)',
          border: '1.5px solid rgba(56, 189, 248, 0.42)',
          boxShadow: '0 12px 30px rgba(0, 0, 0, 0.65), 0 0 22px rgba(56, 189, 248, 0.14)',
          borderRadius: 18,
          padding: '18px 26px',
          width: '100%',
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            fontSize: 38,
            fontWeight: 800,
            lineHeight: 1.32,
            textAlign: 'center',
            letterSpacing: '-0.01em',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.85)',
          }}
        >
          {activeCue.words.map((w, idx) => {
            const isActive = frame >= w.startFrame && frame < w.endFrame;
            const isSpoken = frame >= w.endFrame;
            const color = isActive ? '#fbbf24' : isSpoken ? '#f8fafc' : '#94a3b8';
            return (
              <React.Fragment key={`${w.startFrame}-${idx}`}>
                <span
                  style={{
                    color,
                    textShadow: isActive
                      ? '0 0 16px rgba(251, 191, 36, 0.48), 0 2px 4px rgba(0,0,0,0.9)'
                      : '0 2px 4px rgba(0, 0, 0, 0.85)',
                  }}
                >
                  {w.text}
                </span>
                {idx < activeCue.words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          })}
        </p>
      </div>
    </div>
  );
};

