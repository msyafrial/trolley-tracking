import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

const PILLARS = [
  {
    title: 'Pantau Produksi Real-Time',
    desc: 'Lihat status mesin & posisi troli dari rajut hingga finishing',
    color: '#10b981',
  },
  {
    title: 'Cari Lokasi dalam 1 Detik',
    desc: 'Ketik kode troli, mesin, atau order — langsung terarah',
    color: '#38bdf8',
  },
  {
    title: 'Alarm Gangguan Otomatis',
    desc: 'Masalah overtime & salah slot langsung muncul di radar atas',
    color: '#f59e0b',
  },
  {
    title: 'Jejak Order & Aset Lengkap',
    desc: 'Audit riwayat proses, gudang & troli hilang sinyal dengan presisi',
    color: '#e879f9',
  },
];

export const ClosingEndCard: React.FC<{ bgmSrc?: string | null }> = ({ bgmSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 125 },
  });

  const bgOpacity = interpolate(frame, [0, 24], [0, 1], { extrapolateRight: 'clamp' });
  const scale = interpolate(headerIn, [0, 1], [0.95, 1]);

  const ctaIn = spring({
    frame: Math.max(0, frame - 36),
    fps,
    config: { damping: 15, stiffness: 135 },
  });

  return (
    <AbsoluteFill
      style={{
        opacity: bgOpacity,
        backgroundColor: '#070d19',
        backgroundImage:
          'radial-gradient(circle at 50% 38%, rgba(14, 165, 233, 0.18) 0%, rgba(7, 13, 25, 0.96) 70%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        padding: 72,
        zIndex: 35,
      }}
    >
      {/* Subtle architectural blueprint grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.055) 1px, transparent 1px)',
          backgroundSize: '52px 52px',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          transform: `scale(${scale})`,
          textAlign: 'center',
          maxWidth: 1180,
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '7px 18px',
            borderRadius: 999,
            border: '1px solid rgba(56, 189, 248, 0.42)',
            backgroundColor: 'rgba(12, 74, 110, 0.36)',
            color: '#38bdf8',
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            marginBottom: 20,
          }}
        >
          <span>Fleksibel untuk Berbagai Skala Pabrik</span>
        </div>

        <h1
          style={{
            margin: '0 0 12px 0',
            fontSize: 60,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            color: '#f8fafc',
          }}
        >
          Trolley Tracking Dashboard
        </h1>

        <p
          style={{
            margin: '0 0 36px 0',
            fontSize: 24,
            fontWeight: 500,
            color: '#94a3b8',
          }}
        >
          Pergerakan Aset Tercatat Presisi • Keputusan Operasional Jauh Lebih Cepat
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
            marginBottom: 38,
            textAlign: 'left',
          }}
        >
          {PILLARS.map((p, idx) => {
            const pSpring = spring({
              frame: Math.max(0, frame - (10 + idx * 6)),
              fps,
              config: { damping: 16, stiffness: 130 },
            });
            return (
              <div
                key={p.title}
                style={{
                  opacity: pSpring,
                  transform: `translateY(${interpolate(pSpring, [0, 1], [16, 0])}px)`,
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  backgroundColor: 'rgba(15, 23, 42, 0.86)',
                  border: `1px solid ${p.color}4d`,
                  borderRadius: 12,
                  padding: '16px 20px',
                }}
              >
                <span
                  style={{
                    marginTop: 5,
                    flexShrink: 0,
                    width: 11,
                    height: 11,
                    borderRadius: '999px',
                    backgroundColor: p.color,
                    boxShadow: `0 0 12px ${p.color}`,
                  }}
                />
                <div>
                  <div style={{ color: '#f8fafc', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
                    {p.title}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 15, lineHeight: 1.35 }}>{p.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            opacity: ctaIn,
            transform: `scale(${interpolate(ctaIn, [0, 1], [0.92, 1])})`,
            display: 'inline-block',
            background: 'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)',
            color: '#070d19',
            fontSize: 22,
            fontWeight: 800,
            padding: '16px 40px',
            borderRadius: 12,
            boxShadow: '0 14px 36px rgba(14, 165, 233, 0.36)',
          }}
        >
          Hubungi Tim Kami untuk Sesi Demo Langsung
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: 18,
          right: 28,
          fontSize: 13,
          color: '#64748b',
        }}
      >
        {bgmSrc && bgmSrc.toLowerCase().includes('kevin macleod')
          ? 'Music: "Half Mystery" Kevin MacLeod (incompetech.com) CC BY 4.0 • Voice: elevenlabs.io'
          : 'Voice narration powered by elevenlabs.io'}
      </div>
    </AbsoluteFill>
  );
};
