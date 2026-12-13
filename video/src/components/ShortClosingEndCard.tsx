import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Full-screen Closing End Card for 9:16 YouTube Shorts (f812..f940).
 * Placed strictly inside the YouTube Shorts Safe Zone:
 *  - top >= 175px (below top Shorts chrome)
 *  - right >= 156px (clear of right-hand Like/Comment/Share buttons)
 *  - bottom >= 460px free (clear of bottom title, channel handle & Related Video button).
 * Free of any third-party attribution or fixed factory numbers.
 */
export const ShortClosingEndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < 812) {
    return null;
  }

  const localFrame = frame - 812;
  const bgOpacity = interpolate(localFrame, [0, 14], [0, 1], { extrapolateRight: 'clamp' });
  const cardSpring = spring({
    frame: Math.max(0, localFrame - 4),
    fps,
    config: { damping: 16, stiffness: 135 },
  });
  const ctaSpring = spring({
    frame: Math.max(0, localFrame - 16),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const arrowBob = Math.sin((localFrame / 14) * Math.PI) * 10;

  return (
    <AbsoluteFill
      style={{
        opacity: bgOpacity,
        backgroundColor: '#070d19',
        backgroundImage:
          'radial-gradient(circle at 46% 38%, rgba(56, 189, 248, 0.22) 0%, rgba(7, 13, 25, 0.98) 72%)',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        zIndex: 45,
      }}
    >
      {/* Architectural Blueprint Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.055) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Safe Zone Container (y: 185..1440, x: 54..924) */}
      <div
        style={{
          position: 'absolute',
          top: 185,
          left: 54,
          right: 156,
          bottom: 470,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          textAlign: 'center',
        }}
      >
        {/* Top Product Identity Pill */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 24px',
            borderRadius: 999,
            border: '1.5px solid rgba(56, 189, 248, 0.45)',
            backgroundColor: 'rgba(12, 74, 110, 0.45)',
            color: '#38bdf8',
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: '0.12em',
          }}
        >
          <span>TROLLEY TRACKING DASHBOARD</span>
        </div>

        {/* Main CTA Headline */}
        <div
          style={{
            transform: `scale(${interpolate(cardSpring, [0, 1], [0.94, 1])})`,
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 58,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: '-0.02em',
              color: '#f8fafc',
            }}
          >
            Tonton Video Lengkapnya
          </h1>
          <p
            style={{
              margin: '12px 0 0 0',
              fontSize: 44,
              fontWeight: 800,
              lineHeight: 1.15,
              color: '#38bdf8',
            }}
          >
            di Channel YouTube Kami
          </p>
        </div>

        {/* Full Demo Video Mockup Thumbnail Card (16:9) */}
        <div
          style={{
            width: '100%',
            backgroundColor: '#0f172a',
            border: '2px solid rgba(56, 189, 248, 0.5)',
            borderRadius: 24,
            padding: 20,
            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65), 0 0 36px rgba(56, 189, 248, 0.16)',
            transform: `scale(${interpolate(cardSpring, [0, 1], [0.92, 1])})`,
          }}
        >
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 360,
              borderRadius: 16,
              backgroundColor: '#070d19',
              backgroundImage:
                'radial-gradient(circle at 50% 45%, rgba(16, 185, 129, 0.16) 0%, rgba(7, 13, 25, 0.96) 76%)',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            {/* Mini Preview Flow Row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
              {[
                { label: 'LIVE FLOOR', color: '#10b981' },
                { label: 'SMART SEARCH', color: '#38bdf8' },
                { label: 'ORDER FLOW', color: '#f59e0b' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 8,
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: `1px solid ${item.color}88`,
                    color: item.color,
                    fontSize: 15,
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                  }}
                >
                  {item.label}
                </div>
              ))}
            </div>

            {/* YouTube Red Play Button */}
            <div
              style={{
                width: 112,
                height: 78,
                borderRadius: 20,
                backgroundColor: '#ef4444',
                boxShadow: '0 10px 28px rgba(239, 68, 68, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 22,
              }}
            >
              <svg width={38} height={38} viewBox="0 0 24 24" fill="#ffffff">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>

            <div style={{ fontSize: 24, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>
              FULL DEMO • ALL FEATURES (6 MENIT)
            </div>
            <div style={{ fontSize: 18, fontWeight: 600, color: '#94a3b8' }}>
              Smart Search, Alert Radar, Order Flow hingga Audit Forensik
            </div>
          </div>
        </div>

        {/* Bottom Safe-Zone CTA + Animated Downward Arrow to YouTube Related Video Link */}
        <div
          style={{
            opacity: ctaSpring,
            transform: `translateY(${interpolate(ctaSpring, [0, 1], [16, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div
            style={{
              padding: '16px 32px',
              borderRadius: 16,
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              border: '1.5px solid rgba(125, 211, 252, 0.55)',
              boxShadow: '0 10px 28px rgba(14, 165, 233, 0.35)',
              color: '#f8fafc',
              fontSize: 25,
              fontWeight: 800,
            }}
          >
            Subscribe &amp; Klik Link Video Lengkap di Bawah
          </div>

          <div
            style={{
              transform: `translateY(${arrowBob}px)`,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#fbbf24',
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14" />
              <path d="M5 12l7 7 7-7" />
            </svg>
            <span>KLIK RELATED VIDEO DI BAWAH</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
