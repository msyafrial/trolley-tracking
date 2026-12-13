import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';

interface HookMotionOverlayProps {
  sceneNumber: number;
  hookTitle: string;
  hookSubtitle: string;
  badgeText?: string;
  isSpotlightScene?: boolean;
  hookEndLocalFrame?: number;
}

const F = "'Inter', 'Segoe UI', system-ui, sans-serif";
const MONO = "'JetBrains Mono', 'Consolas', monospace";

const SceneHookIllustration: React.FC<{ sceneNumber: number; frame: number; fps: number }> = ({
  sceneNumber,
  frame,
  fps,
}) => {
  const sp = (delay: number) =>
    spring({
      frame: Math.max(0, frame - delay),
      fps,
      config: { damping: 16, stiffness: 135, mass: 0.8 },
    });

  const wave = 0.5 + 0.5 * Math.sin((frame / 28) * Math.PI * 2);

  switch (sceneNumber) {
    case 1: {
      // Multi-line production flow with wrong slot & overtime alert pulses
      const s1 = sp(6);
      const s2 = sp(16);
      const s3 = sp(26);
      const alertRing = interpolate(frame % 48, [0, 47], [0.7, 1.55]);
      const alertOp = interpolate(frame % 48, [0, 47], [0.8, 0]);
      const travel = interpolate(frame, [20, 160], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const packetX = 110 + travel * 520;
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          {/* Background Flow Track */}
          <line x1="120" y1="150" x2="640" y2="150" stroke="rgba(56,189,248,0.28)" strokeWidth="4" strokeDasharray="8 6" />
          <circle cx={packetX} cy="150" r="8" fill="#38bdf8" />
          <circle cx={packetX} cy="150" r="15" fill="rgba(56,189,248,0.22)" />

          {/* Stage 1 Knitting */}
          <g transform={`translate(34, 75) scale(${0.85 + 0.15 * s1})`} opacity={s1}>
            <rect width="186" height="150" rx="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.2" />
            <text x="16" y="34" fill="#38bdf8" fontFamily={F} fontSize="13" fontWeight="800">STAGE 1 • KNITTING</text>
            <text x="16" y="64" fill="#f8fafc" fontFamily={F} fontSize="22" fontWeight="800">KNT-01</text>
            <rect x="16" y="88" width="154" height="8" rx="4" fill="#1e293b" />
            <rect x="16" y="88" width={104 * s1} height="8" rx="4" fill="#10b981" />
            <text x="16" y="124" fill="#94a3b8" fontFamily={MONO} fontSize="13">TR-101 • 01:24</text>
          </g>

          {/* Stage 2 Dyeing + Wrong Slot Alert */}
          <g transform={`translate(287, 75) scale(${0.85 + 0.15 * s2})`} opacity={s2}>
            <rect width="186" height="150" rx="14" fill="#0f172a" stroke="#a855f7" strokeWidth="2.2" />
            <text x="16" y="34" fill="#c084fc" fontFamily={F} fontSize="13" fontWeight="800">STAGE 2 • DYEING</text>
            <text x="16" y="64" fill="#f8fafc" fontFamily={F} fontSize="22" fontWeight="800">DYE-01A</text>
            <rect x="14" y="86" width="158" height="36" rx="8" fill="rgba(239,68,68,0.18)" stroke="#ef4444" strokeWidth="1.5" />
            <text x="93" y="109" textAnchor="middle" fill="#fca5a5" fontFamily={F} fontSize="12.5" fontWeight="700">! TR-104 Wrong Slot</text>
          </g>
          <circle cx="380" cy="180" r={30 * alertRing} fill="none" stroke="#ef4444" strokeWidth="2" opacity={alertOp} />

          {/* Stage 3 Finishing + Overtime Alert */}
          <g transform={`translate(540, 75) scale(${0.85 + 0.15 * s3})`} opacity={s3}>
            <rect width="186" height="150" rx="14" fill="rgba(69,10,10,0.45)" stroke="#ef4444" strokeWidth="2.5" />
            <text x="16" y="34" fill="#fbbf24" fontFamily={F} fontSize="13" fontWeight="800">STAGE 3 • FINISHING</text>
            <text x="16" y="64" fill="#f8fafc" fontFamily={F} fontSize="22" fontWeight="800">FIN-01</text>
            <rect x="14" y="86" width="158" height="36" rx="8" fill="rgba(239,68,68,0.28)" stroke="#ef4444" strokeWidth="1.5" />
            <text x="93" y="109" textAnchor="middle" fill="#fee2e2" fontFamily={MONO} fontSize="13" fontWeight="800">OVERTIME 02:34</text>
          </g>
        </svg>
      );
    }

    case 2: {
      // Mismatched Floor vs Warehouse converging into Single Source of Truth
      const enter = sp(4);
      const merge = interpolate(frame, [45, 95], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1) });
      const leftX = interpolate(merge, [0, 1], [60, 150]);
      const rightX = interpolate(merge, [0, 1], [480, 390]);
      const centerScale = sp(72);
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <g transform={`translate(${leftX}, 70)`} opacity={enter}>
            <rect width="220" height="160" rx="14" fill="#0f172a" stroke={merge > 0.7 ? '#10b981' : '#f59e0b'} strokeWidth="2.2" />
            <text x="20" y="38" fill="#94a3b8" fontFamily={F} fontSize="13" fontWeight="700">PRODUCTION FLOOR</text>
            <text x="20" y="96" fill="#f8fafc" fontFamily={MONO} fontSize="46" fontWeight="800">{merge > 0.65 ? '63' : '51'}</text>
            <text x="20" y="132" fill={merge > 0.65 ? '#34d399' : '#fbbf24'} fontFamily={F} fontSize="14" fontWeight="700">
              {merge > 0.65 ? 'SYNCED 100%' : 'Manual Count Mismatch'}
            </text>
          </g>
          <g transform={`translate(${rightX}, 70)`} opacity={enter}>
            <rect width="220" height="160" rx="14" fill="#0f172a" stroke={merge > 0.7 ? '#10b981' : '#ef4444'} strokeWidth="2.2" />
            <text x="20" y="38" fill="#94a3b8" fontFamily={F} fontSize="13" fontWeight="700">WAREHOUSE LOG</text>
            <text x="20" y="96" fill="#f8fafc" fontFamily={MONO} fontSize="46" fontWeight="800">{merge > 0.65 ? '63' : '54'}</text>
            <text x="20" y="132" fill={merge > 0.65 ? '#34d399' : '#fca5a5'} fontFamily={F} fontSize="14" fontWeight="700">
              {merge > 0.65 ? 'SYNCED 100%' : 'Gap Detected!'}
            </text>
          </g>
          <g transform={`translate(380, 150) scale(${centerScale})`} opacity={centerScale}>
            <circle r="44" fill="#064e3b" stroke="#10b981" strokeWidth="3" />
            <text x="0" y="-4" textAnchor="middle" fill="#d1fae5" fontFamily={MONO} fontSize="22" fontWeight="800">63 = 63</text>
            <text x="0" y="18" textAnchor="middle" fill="#6ee7b7" fontFamily={F} fontSize="11" fontWeight="800">GLOBAL KPI</text>
          </g>
        </svg>
      );
    }

    case 3: {
      // Spotlight Search Matrix + Ctrl+K key press + target lock-on
      const scanX = interpolate(frame, [0, 80], [80, 620], { extrapolateRight: 'clamp' });
      const lockIn = sp(70);
      const ctrlPress = frame > 55 && frame < 75 ? 0.9 : 1.0;
      const dots = Array.from({ length: 18 }, (_, i) => ({
        x: 95 + (i % 6) * 95,
        y: 65 + Math.floor(i / 6) * 78,
        isTarget: i === 9,
      }));
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          {dots.map((d, idx) => (
            <g key={idx}>
              <rect
                x={d.x - 24}
                y={d.y - 18}
                width="48"
                height="36"
                rx="8"
                fill={d.isTarget ? 'rgba(14,165,233,0.28)' : 'rgba(30,41,59,0.7)'}
                stroke={d.isTarget ? '#38bdf8' : 'rgba(100,116,139,0.4)'}
                strokeWidth={d.isTarget ? 2.5 : 1.2}
                opacity={d.isTarget ? 1 : 1 - lockIn * 0.68}
              />
              {d.isTarget ? (
                <text x={d.x} y={d.y + 5} textAnchor="middle" fill="#e0f2fe" fontFamily={MONO} fontSize="11" fontWeight="800">TR-113</text>
              ) : null}
            </g>
          ))}
          {/* Radar Scan Line */}
          <line x1={scanX} y1="30" x2={scanX} y2="250" stroke="#38bdf8" strokeWidth="2.5" opacity={1 - lockIn} />
          {/* Target Lock Crosshair */}
          <g transform={`translate(380, 143) scale(${1.35 - 0.35 * lockIn})`} opacity={lockIn}>
            <circle r="42" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="8 5" />
            <circle r="54" fill="none" stroke="rgba(245,158,11,0.35)" strokeWidth="2" />
          </g>
          {/* Floating Ctrl + K Keycaps */}
          <g transform={`translate(565, 226) scale(${ctrlPress})`}>
            <rect width="74" height="44" rx="9" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            <text x="37" y="28" textAnchor="middle" fill="#fef3c7" fontFamily={MONO} fontSize="17" fontWeight="800">Ctrl</text>
            <text x="86" y="28" fill="#94a3b8" fontFamily={F} fontSize="18" fontWeight="800">+</text>
            <rect x="106" width="52" height="44" rx="9" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            <text x="132" y="28" textAnchor="middle" fill="#fef3c7" fontFamily={MONO} fontSize="18" fontWeight="800">K</text>
          </g>
        </svg>
      );
    }

    case 4: {
      // 4 Machine Status Signatures lighting sequentially
      const items = [
        { label: 'RUNNING', sub: 'Solid Green', color: '#10b981', delay: 6, pulse: 1 },
        { label: 'STANDBY', sub: 'Blink Amber', color: '#facc15', delay: 22, pulse: 0.45 + 0.55 * wave },
        { label: 'INACTIVE', sub: 'Full Slate Gray', color: '#64748b', delay: 38, pulse: 1 },
        { label: 'OVERTIME', sub: 'Red + Alert', color: '#ef4444', delay: 54, pulse: 0.45 + 0.55 * wave },
      ];
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          {items.map((it, i) => {
            const e = sp(it.delay);
            const x = 35 + i * 178;
            return (
              <g key={it.label} transform={`translate(${x}, ${75 + (1 - e) * 18})`} opacity={e}>
                <rect
                  width="158"
                  height="154"
                  rx="14"
                  fill={it.label === 'INACTIVE' ? '#161d29' : '#0f172a'}
                  stroke={it.color}
                  strokeOpacity={it.pulse}
                  strokeWidth="3"
                />
                <circle cx="132" cy="26" r="6" fill={it.color} opacity={it.pulse} />
                <text x="18" y="32" fill="#f8fafc" fontFamily={F} fontSize="16" fontWeight="800">{it.label}</text>
                <text x="18" y="60" fill={it.color} fontFamily={F} fontSize="13" fontWeight="700">{it.sub}</text>
                <rect x="18" y="96" width="122" height="10" rx="5" fill="#1e293b" />
                <rect x="18" y="96" width={it.label === 'OVERTIME' ? 122 : 78} height="10" rx="5" fill={it.color} />
                <text x="18" y="132" fill="#94a3b8" fontFamily={MONO} fontSize="12">TARGET • TIMER</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 5: {
      // READY vs OFFLINE vs EMPTY Hatched Trolley
      const cards = [
        { title: 'READY', sub: 'Sensor Online • Kosong', color: '#10b981', delay: 8, kind: 'ready' },
        { title: 'OFFLINE', sub: 'Reader Disconnected', color: '#ef4444', delay: 24, kind: 'offline' },
        { title: 'EMPTY', sub: 'Troli Tanpa Muatan', color: '#38bdf8', delay: 40, kind: 'empty' },
      ];
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          {cards.map((c, i) => {
            const e = sp(c.delay);
            const x = 62 + i * 224;
            return (
              <g key={c.title} transform={`translate(${x}, ${55 + (1 - e) * 16})`} opacity={e}>
                <rect width="190" height="190" rx="16" fill="#0f172a" stroke={c.kind === 'empty' ? '#10b981' : c.color} strokeWidth="2.5" />
                <rect x="48" y="34" width="94" height="82" rx="12" fill="rgba(15,23,42,0.9)" stroke={c.color} strokeWidth="2" strokeDasharray={c.kind === 'ready' ? '6 4' : undefined} />
                {c.kind === 'empty' ? (
                  <line x1="60" y1="46" x2="130" y2="104" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
                ) : null}
                <text x="95" y="81" textAnchor="middle" fill={c.color} fontFamily={MONO} fontSize="17" fontWeight="800">{c.title}</text>
                <text x="95" y="152" textAnchor="middle" fill="#f8fafc" fontFamily={F} fontSize="14" fontWeight="700">{c.sub}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 6: {
      // Dual Hover Telemetry: Cursor -> Sensor AR27 + Trolley BLE Cards
      const c1 = sp(8);
      const c2 = sp(34);
      const cx = interpolate(frame, [10, 56], [190, 240], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <g transform="translate(80, 68)">
            <rect width="180" height="164" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="2.6" />
            <rect x="52" y="42" width="76" height="68" rx="10" fill="rgba(239,68,68,0.2)" stroke="#ef4444" strokeWidth="2.2" />
            <text x="90" y="82" textAnchor="middle" fill="#fecaca" fontFamily={MONO} fontSize="14" fontWeight="800">TR-104</text>
            <text x="90" y="142" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="12" fontWeight="700">SLOT FRAME + ICON</text>
          </g>
          {/* Floating Sensor Spec Card */}
          <g transform={`translate(320, 32) scale(${0.9 + 0.1 * c1})`} opacity={c1}>
            <rect width="360" height="106" rx="12" fill="#0c1a30" stroke="#38bdf8" strokeWidth="2" />
            <text x="20" y="34" fill="#38bdf8" fontFamily={MONO} fontSize="14" fontWeight="800">SENSOR AR27 • 4C80F219 (ONLINE)</text>
            <text x="20" y="64" fill="#e2e8f0" fontFamily={MONO} fontSize="13">Conn: ETHERNET • IP: 192.168.10.103</text>
            <text x="20" y="88" fill="#94a3b8" fontFamily={MONO} fontSize="12">Firmware: v2.4.8 • No Tab Switch</text>
          </g>
          {/* Floating Trolley BLE Error Card */}
          <g transform={`translate(320, 160) scale(${0.9 + 0.1 * c2})`} opacity={c2}>
            <rect width="360" height="106" rx="12" fill="#1f1219" stroke="#ef4444" strokeWidth="2" />
            <text x="20" y="34" fill="#f87171" fontFamily={MONO} fontSize="14" fontWeight="800">TR-104 • ERROR • BATT 84%</text>
            <text x="20" y="64" fill="#fecaca" fontFamily={F} fontSize="13" fontWeight="700">Wrong slot at DYE-01A IN (expected DYE-01B)</text>
            <text x="20" y="88" fill="#94a3b8" fontFamily={MONO} fontSize="12">Order: ORD-084 • Navy #14 • 185 kg</text>
          </g>
          {/* Pointer Icon */}
          <polygon points={`${cx},150 ${cx + 22},164 ${cx + 12},168 ${cx + 16},178 ${cx + 11},180 ${cx + 6},170 ${cx},176`} fill="#f8fafc" stroke="#0ea5e9" strokeWidth="1.8" />
        </svg>
      );
    }

    case 7: {
      // Bottleneck Radar Pulse rising into continuous Red Alert Ticker Bar
      const tickerShift = -((frame * 2.4) % 240);
      const alertWave = interpolate(frame % 42, [0, 41], [0.5, 1.9]);
      const alertOp = interpolate(frame % 42, [0, 41], [0.85, 0]);
      const cardIn = sp(10);
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          {/* Running Ticker Bar */}
          <g transform="translate(60, 42)" opacity={cardIn}>
            <rect width="640" height="48" rx="10" fill="rgba(127,29,29,0.55)" stroke="#ef4444" strokeWidth="2.2" />
            <clipPath id="hook-ticker-clip">
              <rect x="8" y="4" width="624" height="40" rx="8" />
            </clipPath>
            <g clipPath="url(#hook-ticker-clip)">
              <text x={24 + tickerShift} y="30" fill="#fee2e2" fontFamily={MONO} fontSize="14" fontWeight="700">
                [OVER TARGET] FIN-01 exceeded target (02:34)   •   [WRONG SLOT] TR-104 at DYE-01A   •   [OVER TARGET] DYE-04C
              </text>
            </g>
          </g>
          {/* Line Bottleneck Radar Node */}
          <g transform="translate(380, 195)">
            <circle r={42 * alertWave} fill="none" stroke="#ef4444" strokeWidth="2.5" opacity={alertOp} />
            <circle r="34" fill="#450a0a" stroke="#ef4444" strokeWidth="2.5" />
            <text x="0" y="-2" textAnchor="middle" fill="#fecaca" fontFamily={F} fontSize="12" fontWeight="800">BOTTLENECK</text>
            <text x="0" y="16" textAnchor="middle" fill="#f8fafc" fontFamily={MONO} fontSize="13" fontWeight="800">FIN-01</text>
          </g>
          <line x1="380" y1="158" x2="380" y2="96" stroke="#ef4444" strokeWidth="2.4" strokeDasharray="5 4" />
        </svg>
      );
    }

    case 8: {
      // 3D Stacked Modal Layers (Parent KPI table intact behind Detail History)
      const backIn = sp(8);
      const frontIn = sp(28);
      const liftY = interpolate(frontIn, [0, 1], [34, 0]);
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <g transform={`translate(90, 32) scale(${0.92 + 0.08 * backIn})`} opacity={backIn * 0.85}>
            <rect width="460" height="210" rx="14" fill="#0f172a" stroke="#475569" strokeWidth="2" />
            <text x="22" y="34" fill="#94a3b8" fontFamily={MONO} fontSize="13" fontWeight="800">LAYER 1 • ALL TROLLEYS TABLE (PRESERVED)</text>
            <rect x="22" y="54" width="416" height="28" rx="6" fill="#1e293b" />
            <rect x="22" y="92" width="416" height="28" rx="6" fill="#1e293b" />
            <rect x="22" y="130" width="416" height="28" rx="6" fill="#1e293b" />
          </g>
          <g transform={`translate(210, ${74 + liftY})`} opacity={frontIn}>
            <rect width="470" height="196" rx="14" fill="#0c182e" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="24" y="36" fill="#38bdf8" fontFamily={MONO} fontSize="13" fontWeight="800">LAYER 2 • STACKED HISTORY POPUP</text>
            <text x="24" y="68" fill="#f8fafc" fontFamily={F} fontSize="21" fontWeight="800">TR-101 Movement &amp; Pagination (10-50)</text>
            <rect x="24" y="92" width="422" height="32" rx="7" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.4" />
            <text x="38" y="113" fill="#6ee7b7" fontFamily={MONO} fontSize="13">Close returns cleanly without losing table filter</text>
          </g>
        </svg>
      );
    }

    case 9: {
      // End-to-end Order Traceability Pipeline (ORD-083 -> Green vs Red duration)
      const beamX = 72 + interpolate(frame, [10, 130], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) * 600;
      const nodes = [
        { name: 'ORD IN', val: '14:40', color: '#10b981', delay: 6 },
        { name: 'KNT-01', val: '00:36', color: '#10b981', delay: 20 },
        { name: 'DYE-01A', val: '00:36', color: '#10b981', delay: 34 },
        { name: 'FIN-01', val: '02:34!', color: '#ef4444', delay: 48 },
        { name: 'OUTPUT', val: '1 Troli', color: '#64748b', delay: 62 },
      ];
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <line x1="70" y1="150" x2="680" y2="150" stroke="rgba(56,189,248,0.3)" strokeWidth="3.5" />
          <circle cx={beamX} cy="150" r="8" fill="#38bdf8" />
          {nodes.map((n, idx) => {
            const e = sp(n.delay);
            const x = 32 + idx * 144;
            return (
              <g key={n.name} transform={`translate(${x}, 90)`} opacity={e}>
                <rect width="124" height="120" rx="12" fill="#0f172a" stroke={n.color} strokeWidth="2.4" />
                <text x="14" y="34" fill="#cbd5e1" fontFamily={MONO} fontSize="13" fontWeight="800">{n.name}</text>
                <rect x="14" y="64" width="96" height="34" rx="7" fill="rgba(15,23,42,0.9)" stroke={n.color} strokeWidth="1.4" />
                <text x="62" y="86" textAnchor="middle" fill={n.color} fontFamily={MONO} fontSize="14" fontWeight="800">{n.val}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 10: {
      // Storage Capacity Gauge + Red Shield intercepting Low Battery Trolley
      const fillRatio = interpolate(frame, [6, 65], [0.25, 0.88], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const shieldIn = sp(44);
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <g transform="translate(65, 58)">
            <rect width="300" height="184" rx="14" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.2" />
            <text x="22" y="38" fill="#fbbf24" fontFamily={MONO} fontSize="15" fontWeight="800">STORAGE B • HIGH LOAD</text>
            <text x="22" y="88" fill="#f8fafc" fontFamily={MONO} fontSize="38" fontWeight="800">{Math.round(fillRatio * 100)}%</text>
            <rect x="22" y="122" width="256" height="16" rx="8" fill="#1e293b" />
            <rect x="22" y="122" width={256 * fillRatio} height="16" rx="8" fill="#f59e0b" />
            <text x="22" y="164" fill="#94a3b8" fontFamily={F} fontSize="13">Real-time Buffer Zone Capacity</text>
          </g>
          <g transform={`translate(415, 58) scale(${0.9 + 0.1 * shieldIn})`} opacity={shieldIn}>
            <rect width="280" height="184" rx="14" fill="#1f1219" stroke="#ef4444" strokeWidth="2.4" />
            <text x="22" y="38" fill="#f87171" fontFamily={MONO} fontSize="15" fontWeight="800">BLOCKED AT STORAGE</text>
            <text x="22" y="88" fill="#fecaca" fontFamily={MONO} fontSize="30" fontWeight="800">TR-602 • 12%</text>
            <rect x="22" y="114" width="236" height="42" rx="8" fill="rgba(239,68,68,0.22)" stroke="#ef4444" strokeWidth="1.5" />
            <text x="140" y="140" textAnchor="middle" fill="#fee2e2" fontFamily={F} fontSize="14" fontWeight="800">Wajib Ganti Baterai!</text>
          </g>
        </svg>
      );
    }

    case 11:
    default: {
      // Missing Trolley Signal Lost + 4 Forensic Telemetry Panels
      const lostWave = interpolate(frame % 46, [0, 45], [0.4, 1.8]);
      const lostOp = interpolate(frame % 46, [0, 45], [0.85, 0]);
      const pIn = sp(26);
      return (
        <svg viewBox="0 0 760 300" width="760" height="300">
          <g transform="translate(150, 150)">
            <circle r={42 * lostWave} fill="none" stroke="#a855f7" strokeWidth="2.5" opacity={lostOp} />
            <circle r="44" fill="#2e1065" stroke="#e879f9" strokeWidth="2.6" />
            <text x="0" y="-4" textAnchor="middle" fill="#fae8ff" fontFamily={MONO} fontSize="18" fontWeight="800">TR-108</text>
            <text x="0" y="18" textAnchor="middle" fill="#fca5a5" fontFamily={F} fontSize="11" fontWeight="800">SIGNAL LOST</text>
          </g>
          <g transform={`translate(285, 42) scale(${0.92 + 0.08 * pIn})`} opacity={pIn}>
            <rect width="420" height="98" rx="12" fill="#0f172a" stroke="#e879f9" strokeWidth="2" />
            <text x="20" y="34" fill="#e879f9" fontFamily={MONO} fontSize="13" fontWeight="800">LAST GATEWAY &amp; RSSI • SG10-GW-02 (-89 dBm)</text>
            <text x="20" y="68" fill="#f8fafc" fontFamily={F} fontSize="15" fontWeight="700">Escalate &gt; 24H Overdue + Last Battery 84%</text>
          </g>
          <g transform={`translate(285, 160) scale(${0.92 + 0.08 * pIn})`} opacity={pIn}>
            <rect width="420" height="98" rx="12" fill="#064e3b" stroke="#10b981" strokeWidth="2" />
            <text x="20" y="36" fill="#6ee7b7" fontFamily={MONO} fontSize="14" fontWeight="800">FORENSIC AUDIT + LOCATE BAY + MARK FOUND</text>
            <text x="20" y="68" fill="#d1fae5" fontFamily={F} fontSize="14">Lacak lokasi fisik terakhir &amp; pulihkan ke active pool</text>
          </g>
        </svg>
      );
    }
  }
};

/**
 * Full-Hook Animated Motion Illustration Card shown over a dark blurred
 * live dashboard backdrop during each scene's opening hook, then smoothly
 * fading away right as the main demonstration unblurs.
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

  const holdEnd = hookEndLocalFrame > 40 ? hookEndLocalFrame + 4 : 0;
  if (sceneNumber >= 12 || holdEnd <= 0 || frame > holdEnd) {
    return null;
  }

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.78 },
  });

  const fadeOut = interpolate(
    frame,
    [Math.max(18, hookEndLocalFrame - 12), holdEnd],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = enter * fadeOut;
  const scale =
    interpolate(enter, [0, 1], [0.94, 1]) +
    interpolate(fadeOut, [0, 1], [0.03, 0]);
  const accent = isSpotlightScene || badgeText ? '#f59e0b' : '#38bdf8';
  const label = badgeText || `SCENE ${String(sceneNumber).padStart(2, '0')} • HOOK KONTEKS`;

  return (
    <div
      style={{
        position: 'absolute',
        top: 96,
        left: 36,
        right: 36,
        bottom: 84,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 34,
        opacity,
        fontFamily: F,
      }}
    >
      <div
        style={{
          width: 860,
          transform: `scale(${scale})`,
          backgroundColor: 'rgba(8, 15, 29, 0.88)',
          border: `1.5px solid ${accent}77`,
          borderRadius: 20,
          padding: '26px 34px 22px 34px',
          boxShadow: `0 28px 80px rgba(2, 6, 23, 0.85), 0 0 42px ${accent}24`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <span
            style={{
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.14em',
              color: '#070d19',
              backgroundColor: accent,
              padding: '4px 12px',
              borderRadius: 6,
              textTransform: 'uppercase',
            }}
          >
            {label}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: '#94a3b8' }}>
            Live Dashboard Preview Memasuki Demo...
          </span>
        </div>

        <h2
          style={{
            margin: '0 0 6px 0',
            fontSize: 28,
            fontWeight: 800,
            color: '#f8fafc',
            letterSpacing: '-0.02em',
          }}
        >
          {hookTitle}
        </h2>
        <p style={{ margin: '0 0 14px 0', fontSize: 15.5, color: '#cbd5e1', fontWeight: 500 }}>
          {hookSubtitle}
        </p>

        <div
          style={{
            backgroundColor: 'rgba(2, 6, 23, 0.55)',
            border: '1px solid rgba(56, 189, 248, 0.22)',
            borderRadius: 14,
            display: 'flex',
            justifyContent: 'center',
            padding: '8px 10px',
          }}
        >
          <SceneHookIllustration sceneNumber={sceneNumber} frame={frame} fps={fps} />
        </div>
      </div>
    </div>
  );
};
