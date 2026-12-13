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
}

/**
 * Deterministic SVG pointer cursor gliding smoothly inside the 1400x860 stage,
 * with a clean radial click ripple on interactive actions.
 */
export const VirtualCursorVFX: React.FC<VirtualCursorVFXProps> = ({
  visible,
  fromX,
  fromY,
  toX,
  toY,
  beatStartFrame,
  clickRipple = false,
}) => {
  const frame = useCurrentFrame();

  if (!visible) {
    return null;
  }

  const localFrame = Math.max(0, frame - beatStartFrame);
  const moveProgress = interpolate(localFrame, [0, 14], [0, 1], {
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const cx = fromX + (toX - fromX) * moveProgress;
  const cy = fromY + (toY - fromY) * moveProgress;

  // Click tap squish & expanding ripple right after cursor reaches target (frame 14..28)
  const clickT = localFrame - 13;
  const showRipple = clickRipple && clickT >= 0 && clickT <= 18;
  const rippleScale = showRipple
    ? interpolate(clickT, [0, 18], [0.4, 2.3], { extrapolateRight: 'clamp' })
    : 1;
  const rippleOpacity = showRipple
    ? interpolate(clickT, [0, 18], [0.85, 0], { extrapolateRight: 'clamp' })
    : 0;
  const cursorScale =
    clickRipple && clickT >= 0 && clickT <= 6
      ? interpolate(clickT, [0, 3, 6], [1, 0.84, 1], { extrapolateRight: 'clamp' })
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
        zIndex: 25,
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
            backgroundColor: 'rgba(56, 189, 248, 0.22)',
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
          }}
        />
      ) : null}

      <svg
        width="28"
        height="32"
        viewBox="0 0 28 32"
        style={{
          position: 'absolute',
          left: cx - 3,
          top: cy - 2,
          transform: `scale(${cursorScale})`,
          transformOrigin: '3px 2px',
          filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.65))',
        }}
      >
        <path
          d="M3 2L24 16.5L14.2 18.2L18.5 27.5L14.2 29.5L9.8 20L3 25.5V2Z"
          fill="#f8fafc"
          stroke="#0ea5e9"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

