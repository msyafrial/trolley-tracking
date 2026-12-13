import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface HookMotionOverlayProps {
  sceneNumber: number;
  hookTitle: string;
  hookSubtitle: string;
  badgeText?: string;
  isSpotlightScene?: boolean;
  hookEndLocalFrame?: number;
}

/**
 * Kinetic cinema chapter-hook card displayed cleanly over the opening of scenes 1..11
 * so every transition and verbal hook opens with intentional motion & visual energy.
 */
export const HookMotionOverlay: React.FC<HookMotionOverlayProps> = ({
  sceneNumber,
  hookTitle,
  hookSubtitle,
  badgeText,
  isSpotlightScene = false,
  hookEndLocalFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const holdEnd = 74;
  if (sceneNumber >= 12 || hookEndLocalFrame < 90 || frame > holdEnd) {
    return null;
  }

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.72 },
  });

  const exitProgress = interpolate(frame, [56, holdEnd], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = enter * (1 - exitProgress);
  const translateX = interpolate(enter, [0, 1], [-28, 0]) - exitProgress * 22;
  const translateY = interpolate(enter, [0, 1], [10, 0]);
  const barScaleX = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 140 },
  });
  const sheenX = interpolate(frame, [10, 44], [-140, 560], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const accent = isSpotlightScene || badgeText ? '#f59e0b' : '#38bdf8';
  const label = badgeText || `SCENE ${String(sceneNumber).padStart(2, '0')} • HOOK`;

  return (
    <div
      style={{
        position: 'absolute',
        top: 114,
        left: 56,
        zIndex: 34,
        pointerEvents: 'none',
        opacity,
        transform: `translate(${translateX}px, ${translateY}px)`,
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          maxWidth: 640,
          backgroundColor: 'rgba(9, 17, 32, 0.90)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${accent}66`,
          borderLeft: `4px solid ${accent}`,
          borderRadius: 12,
          padding: '14px 20px 15px 18px',
          boxShadow: `0 18px 42px rgba(2, 6, 23, 0.72), 0 0 24px ${accent}22`,
        }}
      >
        {/* Subtle sweeping glass sheen */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: sheenX,
            width: 110,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.09) 50%, transparent 100%)',
            transform: 'skewX(-18deg)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: '#070d19',
              backgroundColor: accent,
              padding: '3px 9px',
              borderRadius: 5,
              textTransform: 'uppercase',
            }}
          >
            {label}
          </span>
          <div
            style={{
              height: 2,
              flex: 1,
              background: `linear-gradient(90deg, ${accent}aa, transparent)`,
              transformOrigin: 'left center',
              transform: `scaleX(${barScaleX})`,
            }}
          />
        </div>

        <div
          style={{
            fontSize: 21,
            fontWeight: 800,
            color: '#f8fafc',
            letterSpacing: '-0.015em',
            lineHeight: 1.24,
            marginBottom: 4,
          }}
        >
          {hookTitle}
        </div>

        <div
          style={{
            fontSize: 13.5,
            fontWeight: 500,
            color: '#cbd5e1',
            lineHeight: 1.35,
          }}
        >
          {hookSubtitle}
        </div>
      </div>
    </div>
  );
};

