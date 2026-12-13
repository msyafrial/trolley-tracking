import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

interface VirtualCursorVFXProps {
  visible: boolean;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  beatStartFrame: number;
  clickRipple?: boolean;
  /** Scene-local frame offset within the beat when pointer glides and fires click */
  glideFrames?: number;
  clickAtOffset?: number;
}

/**
 * Deterministic SVG pointer cursor gliding smoothly inside the 1400x860 stage,
 * with double-ring radial click ripple, press dot flash, and cursor press squish.
 */
export const VirtualCursorVFX: React.FC<VirtualCursorVFXProps> = ({
  visible,
  fromX,
  fromY,
  toX,
  toY,
  beatStartFrame,
  clickRipple = false,
  glideFrames = 10,
  clickAtOffset,
}) => {
  const frame = useCurrentFrame();

  if (!visible) {
    return null;
  }

  const localFrame = Math.max(0, frame - beatStartFrame);
  const safeGlide = Math.max(4, glideFrames);
  const moveProgress = interpolate(localFrame, [0, safeGlide], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const cx = fromX + (toX - fromX) * moveProgress;
  const cy = fromY + (toY - fromY) * moveProgress;

  const impactAt = clickAtOffset ?? safeGlide;
  const clickT = localFrame - impactAt;
  const showRipple = clickRipple && clickT >= 0 && clickT <= 20;

  const rippleScale = showRipple
    ? interpolate(clickT, [0, 18], [0.35, 2.55], { extrapolateRight: 'clamp' })
    : 1;
  const rippleOpacity = showRipple
    ? interpolate(clickT, [0, 18], [0.95, 0], { extrapolateRight: 'clamp' })
    : 0;

  const echoT = Math.max(0, clickT - 3);
  const showEcho = clickRipple && clickT >= 3 && clickT <= 20;
  const echoScale = showEcho
    ? interpolate(echoT, [0, 17], [0.45, 3.1], { extrapolateRight: 'clamp' })
    : 1;
  const echoOpacity = showEcho
    ? interpolate(echoT, [0, 17], [0.65, 0], { extrapolateRight: 'clamp' })
    : 0;

  const flashOpacity =
    clickRipple && clickT >= 0 && clickT <= 5
      ? interpolate(clickT, [0, 2, 5], [0.9, 1, 0], { extrapolateRight: 'clamp' })
      : 0;

  const cursorScale =
    clickRipple && clickT >= -1 && clickT <= 6
      ? interpolate(clickT, [-1, 2, 6], [1, 0.78, 1], { extrapolateRight: 'clamp' })
      : 1;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: 1400,
        height: 860,
        pointerEvents: 'none',
        zIndex: 26,
      }}
    >
      {showRipple ? (
        <div
          style={{
            position: 'absolute',
            left: cx - 18,
            top: cy - 18,
            width: 36,
            height: 36,
            borderRadius: '999px',
            border: '2.5px solid #38bdf8',
            backgroundColor: 'rgba(56, 189, 248, 0.28)',
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
          }}
        />
      ) : null}

      {showEcho ? (
        <div
          style={{
            position: 'absolute',
            left: cx - 18,
            top: cy - 18,
            width: 36,
            height: 36,
            borderRadius: '999px',
            border: '1.5px solid #e0f2fe',
            transform: `scale(${echoScale})`,
            opacity: echoOpacity,
          }}
        />
      ) : null}

      {flashOpacity > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: cx - 6,
            top: cy - 6,
            width: 12,
            height: 12,
            borderRadius: '999px',
            backgroundColor: '#f0f9ff',
            boxShadow: '0 0 14px #38bdf8',
            opacity: flashOpacity,
          }}
        />
      ) : null}

      <svg
        width="30"
        height="34"
        viewBox="0 0 28 32"
        style={{
          position: 'absolute',
          left: cx - 3,
          top: cy - 2,
          transform: `scale(${cursorScale})`,
          transformOrigin: '3px 2px',
          filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.75))',
        }}
      >
        <path
          d="M3 2L24 16.5L14.2 18.2L18.5 27.5L14.2 29.5L9.8 20L3 25.5V2Z"
          fill="#f8fafc"
          stroke="#0ea5e9"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
