import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

export const OpeningIntroCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const titleSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 16, stiffness: 135, mass: 0.8 },
  });

  const subSpring = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const pulseRadius = interpolate(frame % 45, [0, 44], [0.6, 2.2]);
  const pulseOpacity = interpolate(frame % 45, [0, 44], [0.55, 0]);
  const exitFade = interpolate(
    frame,
    [Math.max(10, durationInFrames - 16), durationInFrames],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const titleY = interpolate(titleSpring, [0, 1], [28, 0]);
  const subY = interpolate(subSpring, [0, 1], [18, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070d19',
        opacity: exitFade,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* Subtle architectural telemetry grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.06) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* Radar glow halo */}
      <div
        style={{
          position: 'absolute',
          width: 340,
          height: 340,
          borderRadius: '999px',
          border: '2px solid rgba(56, 189, 248, 0.45)',
          transform: `scale(${pulseRadius})`,
          opacity: pulseOpacity,
        }}
      />

      {/* Center brand mark + kinetic headline */}
      <div
        style={{
          zIndex: 2,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            transform: `scale(${interpolate(titleSpring, [0, 1], [0.7, 1])})`,
            opacity: titleSpring,
            width: 82,
            height: 82,
            borderRadius: 20,
            background: 'linear-gradient(135deg, rgba(14,165,233,0.22), rgba(16,185,129,0.16))',
            border: '1.5px solid rgba(56, 189, 248, 0.55)',
            boxShadow: '0 0 42px rgba(56, 189, 248, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 28,
          }}
        >
          <svg width="46" height="46" viewBox="0 0 44 44" fill="none">
            <rect x="6" y="10" width="32" height="20" rx="5" stroke="#38bdf8" strokeWidth="2.6" fill="rgba(56,189,248,0.12)" />
            <path d="M12 17H32M12 23H26" stroke="#10b981" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="14" cy="35" r="3.2" fill="#38bdf8" />
            <circle cx="30" cy="35" r="3.2" fill="#38bdf8" />
          </svg>
        </div>

        <div
          style={{
            opacity: titleSpring,
            transform: `translateY(${titleY}px)`,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              color: '#38bdf8',
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              marginBottom: 12,
            }}
          >
            REAL-TIME BLE ASSET MONITORING
          </span>
          <h1
            style={{
              margin: '0 0 14px 0',
              fontSize: 66,
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#f8fafc',
              textShadow: '0 6px 32px rgba(0,0,0,0.6)',
            }}
          >
            Trolley Tracking Dashboard
          </h1>
        </div>

        <p
          style={{
            margin: 0,
            opacity: subSpring,
            transform: `translateY(${subY}px)`,
            fontSize: 25,
            fontWeight: 500,
            color: '#94a3b8',
            maxWidth: 1080,
            whiteSpace: 'nowrap',
          }}
        >
          Pantau Posisi Troli, Status Mesin &amp; Alur Order Pabrik Tanpa Tebak-Tebakan
        </p>
      </div>
    </AbsoluteFill>
  );
};

