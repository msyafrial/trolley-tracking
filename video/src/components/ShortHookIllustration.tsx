import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * 3-phase vector motion illustration synchronized 1:1 with Hook Variation B:
 *  Phase 1 (f000..f049): "Pabrik sudah modern,"
 *  Phase 2 (f050..f106): "tapi cari posisi troli"
 *  Phase 3 (f107..f176): "masih jalan kaki keliling lantai produksi?!"
 * Rendered inside the 984x870 hero bezel over the blurred live dashboard.
 */
export const ShortHookIllustration: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame >= 176) {
    return null;
  }

  const exitOpacity = interpolate(frame, [162, 176], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const phase1Opacity =
    interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' }) *
    interpolate(frame, [42, 54], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const phase2Opacity =
    interpolate(frame, [46, 56], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    interpolate(frame, [98, 110], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const phase3Opacity = interpolate(frame, [102, 114], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Animated progress helpers
  const pulseFlow = ((frame % 36) / 36) * 640;
  const radarSweepDeg = (frame - 48) * 9;
  const searchSpin = 0.55 + 0.45 * Math.sin((frame - 48) * 0.4);
  const walkProgress = interpolate(frame, [108, 168], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wastedSeconds = Math.round(interpolate(frame, [108, 170], [4, 28], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }));

  const p1Spring = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const p2Spring = spring({
    frame: Math.max(0, frame - 48),
    fps,
    config: { damping: 15, stiffness: 140 },
  });
  const p3Spring = spring({
    frame: Math.max(0, frame - 104),
    fps,
    config: { damping: 15, stiffness: 135 },
  });

  // Winding search path coordinates in 840x520 SVG space
  const pathPoints = [
    { x: 130, y: 120 },
    { x: 420, y: 120 },
    { x: 420, y: 260 },
    { x: 700, y: 260 },
    { x: 700, y: 400 },
    { x: 240, y: 400 },
  ];
  const segCount = pathPoints.length - 1;
  const segPos = walkProgress * segCount;
  const segIdx = Math.min(segCount - 1, Math.floor(segPos));
  const segT = segPos - segIdx;
  const walkerX =
    pathPoints[segIdx].x + (pathPoints[segIdx + 1].x - pathPoints[segIdx].x) * segT;
  const walkerY =
    pathPoints[segIdx].y + (pathPoints[segIdx + 1].y - pathPoints[segIdx].y) * segT;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 25,
        opacity: exitOpacity,
        backgroundColor: 'rgba(7, 13, 25, 0.72)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 40,
        pointerEvents: 'none',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* PHASE 1: Modern Production Flow */}
      {phase1Opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 40,
            opacity: phase1Opacity,
            transform: `scale(${interpolate(p1Spring, [0, 1], [0.94, 1])})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              border: '1px solid rgba(56, 189, 248, 0.45)',
              backgroundColor: 'rgba(12, 74, 110, 0.55)',
              color: '#38bdf8',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.1em',
              marginBottom: 34,
            }}
          >
            OTOMASI MESIN PRODUKSI AKTIF
          </div>

          <svg width={840} height={320} viewBox="0 0 840 320">
            {/* Connection Track */}
            <line
              x1={140}
              y1={145}
              x2={700}
              y2={145}
              stroke="rgba(56, 189, 248, 0.25)"
              strokeWidth={6}
              strokeLinecap="round"
            />
            <line
              x1={100 + pulseFlow}
              y1={145}
              x2={175 + pulseFlow}
              y2={145}
              stroke="#38bdf8"
              strokeWidth={6}
              strokeLinecap="round"
            />

            {[
              { x: 140, label: 'KNITTING', sub: 'Stage 01', color: '#38bdf8', glow: 'rgba(56,189,248,0.22)' },
              { x: 420, label: 'DYEING', sub: 'Stage 02', color: '#e879f9', glow: 'rgba(232,121,249,0.22)' },
              { x: 700, label: 'FINISHING', sub: 'Stage 03', color: '#f59e0b', glow: 'rgba(245,158,11,0.22)' },
            ].map((node) => (
              <g key={node.label}>
                <circle cx={node.x} cy={145} r={74} fill={node.glow} />
                <rect
                  x={node.x - 95}
                  y={85}
                  width={190}
                  height={120}
                  rx={20}
                  fill="#0f172a"
                  stroke={node.color}
                  strokeWidth={3}
                />
                <circle cx={node.x} cy={118} r={10} fill={node.color} />
                <text
                  x={node.x}
                  y={156}
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize={22}
                  fontWeight={800}
                >
                  {node.label}
                </text>
                <text
                  x={node.x}
                  y={182}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize={16}
                  fontWeight={600}
                >
                  {node.sub}
                </text>
              </g>
            ))}
          </svg>

          <p
            style={{
              margin: '16px 0 0 0',
              fontSize: 28,
              fontWeight: 700,
              color: '#e2e8f0',
              textAlign: 'center',
            }}
          >
            Mesin &amp; Sistem Lini Sudah Terdigitalisasi...
          </p>
        </div>
      ) : null}

      {/* PHASE 2: Searching Missing Trolley Position */}
      {phase2Opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 40,
            opacity: phase2Opacity,
            transform: `scale(${interpolate(p2Spring, [0, 1], [0.92, 1])})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              padding: '8px 20px',
              borderRadius: 999,
              border: '1px solid rgba(245, 158, 11, 0.5)',
              backgroundColor: 'rgba(120, 53, 15, 0.55)',
              color: '#fbbf24',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.1em',
              marginBottom: 24,
            }}
          >
            LOKASI ASET TERPUTUS
          </div>

          <svg width={520} height={420} viewBox="0 0 520 420">
            <circle cx={260} cy={210} r={168} fill="none" stroke="rgba(239, 68, 68, 0.22)" strokeWidth={2} strokeDasharray="8 8" />
            <circle cx={260} cy={210} r={116} fill="none" stroke="rgba(245, 158, 11, 0.32)" strokeWidth={2} />
            <g transform={`translate(260 210) rotate(${radarSweepDeg})`}>
              <path d="M 0 0 L 165 -36 A 170 170 0 0 1 165 36 Z" fill="rgba(239, 68, 68, 0.22)" />
              <line x1={0} y1={0} x2={168} y2={0} stroke="#ef4444" strokeWidth={3} />
            </g>

            {/* Trolley Unknown Card */}
            <g opacity={0.85 + 0.15 * searchSpin}>
              <rect
                x={140}
                y={145}
                width={240}
                height={130}
                rx={20}
                fill="#1e1b2e"
                stroke="#ef4444"
                strokeWidth={3.5}
              />
              <text
                x={260}
                y={202}
                textAnchor="middle"
                fill="#fca5a5"
                fontSize={44}
                fontWeight={900}
                letterSpacing="0.06em"
              >
                TR-???
              </text>
              <text
                x={260}
                y={242}
                textAnchor="middle"
                fill="#fef3c7"
                fontSize={18}
                fontWeight={700}
              >
                POSISI TIDAK DIKETAHUI
              </text>
            </g>
          </svg>
        </div>
      ) : null}

      {/* PHASE 3: Walking Around the Factory Floor */}
      {phase3Opacity > 0.01 ? (
        <div
          style={{
            position: 'absolute',
            inset: 36,
            opacity: phase3Opacity,
            transform: `scale(${interpolate(p3Spring, [0, 1], [0.94, 1])})`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '10px 24px',
              borderRadius: 999,
              border: '1px solid rgba(239, 68, 68, 0.55)',
              backgroundColor: 'rgba(127, 29, 29, 0.65)',
              color: '#fee2e2',
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '0.06em',
              marginBottom: 18,
            }}
          >
            <span>PENCARIAN MANUAL</span>
            <span style={{ color: '#fbbf24' }}>• WAKTU TERBUANG +{wastedSeconds}M</span>
          </div>

          <svg width={840} height={500} viewBox="0 0 840 500">
            {/* Zone Cards */}
            {[
              { x: 60, y: 60, w: 310, h: 140, title: 'LINE PRODUKSI A' },
              { x: 470, y: 60, w: 310, h: 140, title: 'LINE PRODUKSI B' },
              { x: 470, y: 310, w: 310, h: 140, title: 'AREA GUDANG' },
              { x: 60, y: 310, w: 310, h: 140, title: 'ZONA FINISHING' },
            ].map((z) => (
              <g key={z.title}>
                <rect
                  x={z.x}
                  y={z.y}
                  width={z.w}
                  height={z.h}
                  rx={18}
                  fill="rgba(15, 23, 42, 0.9)"
                  stroke="rgba(148, 163, 184, 0.35)"
                  strokeWidth={2}
                />
                <text
                  x={z.x + z.w / 2}
                  y={z.y + z.h / 2 + 7}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize={22}
                  fontWeight={700}
                >
                  {z.title}
                </text>
              </g>
            ))}

            {/* Winding Search Path */}
            <polyline
              points={pathPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="rgba(239, 68, 68, 0.35)"
              strokeWidth={6}
              strokeDasharray="12 10"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={pathPoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#ef4444"
              strokeWidth={6}
              strokeDasharray="12 10"
              strokeDashoffset={-frame * 4}
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Moving Footstep Marker */}
            <circle cx={walkerX} cy={walkerY} r={26} fill="rgba(239, 68, 68, 0.28)" />
            <circle cx={walkerX} cy={walkerY} r={14} fill="#ef4444" stroke="#fef2f2" strokeWidth={3} />
          </svg>
        </div>
      ) : null}
    </div>
  );
};
