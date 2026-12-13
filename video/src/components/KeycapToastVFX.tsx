import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface KeycapToastVFXProps {
  keys: string[];
  caption?: string;
  beatStartFrame: number;
  durationFrames?: number;
}

/**
 * Tactile glowing keyboard shortcut overlay rendered cleanly in the lower-right safe corner
 * without covering the center UI or bottom subtitle bar.
 */
export const KeycapToastVFX: React.FC<KeycapToastVFXProps> = ({
  keys,
  caption,
  beatStartFrame,
  durationFrames = 64,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - beatStartFrame;
  if (!keys.length || localFrame < 0 || localFrame > durationFrames) {
    return null;
  }

  const enter = spring({
    frame: localFrame,
    fps,
    config: { damping: 15, stiffness: 165, mass: 0.7 },
  });
  const exit = interpolate(
    localFrame,
    [Math.max(8, durationFrames - 10), durationFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = enter * exit;
  const translateY = interpolate(enter, [0, 1], [14, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        right: 48,
        bottom: 98,
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        backgroundColor: 'rgba(10, 18, 34, 0.96)',
        border: '1px solid rgba(245, 158, 11, 0.55)',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.6), 0 0 20px rgba(245, 158, 11, 0.2)',
        borderRadius: 12,
        padding: '10px 16px',
        zIndex: 48,
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {keys.map((k, idx) => (
          <React.Fragment key={k + idx}>
            {idx > 0 ? (
              <span style={{ color: '#94a3b8', fontSize: 15, fontWeight: 700 }}>+</span>
            ) : null}
            <kbd
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 36,
                height: 32,
                padding: '0 10px',
                borderRadius: 7,
                background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                border: '1px solid rgba(245, 158, 11, 0.65)',
                borderBottomWidth: 3,
                color: '#fef3c7',
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: '0.03em',
                fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
              }}
            >
              {k}
            </kbd>
          </React.Fragment>
        ))}
      </div>
      {caption ? (
        <span style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600 }}>{caption}</span>
      ) : null}
    </div>
  );
};

