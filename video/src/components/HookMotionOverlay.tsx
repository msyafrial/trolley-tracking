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
      config: { damping: 16, stiffness: 140, mass: 0.78 },
    });

  const wave = 0.5 + 0.5 * Math.sin((frame / 26) * Math.PI * 2);

  switch (sceneNumber) {
    case 1: {
      // VO timing: 10..175 multi-line/parallel -> 188 wrong slot -> 251 overtime -> 333 batch block -> 410 real-time radar
      const introLines = sp(8);
      const wrongSlot = sp(184);
      const overtime = sp(248);
      const batchBlock = sp(328);
      const radarSweep = sp(404);
      const radarX = interpolate(frame, [404, 505], [40, 720], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const flowShift = ((frame * 2.2) % 120) / 120;
      const pulseRing = 1 + 0.55 * wave;

      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {/* 3 Parallel Production Rows */}
          {[0, 1, 2].map((rowIdx) => {
            const ry = 36 + rowIdx * 90;
            const yOp = rowIdx === 0 ? 1 : 0.72;
            const dotX = 110 + ((flowShift + rowIdx * 0.33) % 1) * 530;
            const blockedDotX = batchBlock > 0.2 && rowIdx === 0 ? Math.min(dotX, 345) : dotX;
            return (
              <g key={rowIdx} opacity={introLines * yOp}>
                <rect x="34" y={ry} width="692" height="68" rx="12" fill="rgba(15,23,42,0.88)" stroke="rgba(56,189,248,0.24)" strokeWidth="1.5" />
                <text x="52" y={ry + 40} fill="#94a3b8" fontFamily={MONO} fontSize="13" fontWeight="800">{`LINE 0${rowIdx + 1}`}</text>
                <line x1="120" y1={ry + 34} x2="670" y2={ry + 34} stroke="rgba(56,189,248,0.22)" strokeWidth="3" strokeDasharray="6 6" />
                <circle cx={blockedDotX} cy={ry + 34} r="7" fill={rowIdx === 0 && batchBlock > 0.3 ? '#f59e0b' : '#10b981'} />
              </g>
            );
          })}

          {/* 184f: TR-104 Wrong Slot Alert on Line 1 */}
          <g transform={`translate(285, 24) scale(${0.86 + 0.14 * wrongSlot})`} opacity={wrongSlot}>
            <rect width="166" height="84" rx="12" fill="#2c0b14" stroke="#ef4444" strokeWidth="2.4" />
            <text x="83" y="28" textAnchor="middle" fill="#fca5a5" fontFamily={MONO} fontSize="12" fontWeight="800">WRONG SLOT</text>
            <text x="83" y="52" textAnchor="middle" fill="#f8fafc" fontFamily={MONO} fontSize="17" fontWeight="800">TR-104</text>
            <text x="83" y="72" textAnchor="middle" fill="#f87171" fontFamily={F} fontSize="11" fontWeight="700">DYE-01A IN</text>
          </g>
          {wrongSlot > 0.1 ? (
            <circle cx="368" cy="66" r={42 * pulseRing} fill="none" stroke="#ef4444" strokeWidth="2" opacity={(1 - wave) * wrongSlot * 0.7} />
          ) : null}

          {/* 248f: FIN-01 Overtime Alert */}
          <g transform={`translate(520, 24) scale(${0.86 + 0.14 * overtime})`} opacity={overtime}>
            <rect width="176" height="84" rx="12" fill="#2c0b14" stroke="#ef4444" strokeWidth="2.4" />
            <text x="88" y="28" textAnchor="middle" fill="#fbbf24" fontFamily={MONO} fontSize="12" fontWeight="800">OVERTIME ALARM</text>
            <text x="88" y="52" textAnchor="middle" fill="#f8fafc" fontFamily={MONO} fontSize="17" fontWeight="800">FIN-01</text>
            <text x="88" y="72" textAnchor="middle" fill="#fca5a5" fontFamily={MONO} fontSize="12" fontWeight="800">02:34 / 02:20</text>
          </g>

          {/* 328f: Downstream Batch Bottleneck Barrier */}
          <g opacity={batchBlock}>
            <rect x="200" y="218" width="360" height="44" rx="10" fill="rgba(127,29,29,0.92)" stroke="#ef4444" strokeWidth="2" />
            <text x="380" y="245" textAnchor="middle" fill="#fee2e2" fontFamily={F} fontSize="14" fontWeight="800">
              ! SATU BATCH PRODUKSI TERHAMBAT
            </text>
          </g>

          {/* 404f: Real-time Radar Detection Sweep */}
          {radarSweep > 0.05 ? (
            <g opacity={radarSweep}>
              <line x1={radarX} y1="16" x2={radarX} y2="294" stroke="#38bdf8" strokeWidth="3" />
              <rect x={radarX - 42} y="16" width="42" height="278" fill="rgba(56,189,248,0.14)" />
              <rect x="235" y="258" width="290" height="36" rx="9" fill="#0c4a6e" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="380" y="281" textAnchor="middle" fill="#e0f2fe" fontFamily={F} fontSize="13.5" fontWeight="800">
                Deteksi Real-Time Sebelum Terlambat
              </text>
            </g>
          ) : null}
        </svg>
      );
    }

    case 2: {
      // VO timing: 8..85 production report -> 92..166 warehouse mismatch
      const prodIn = sp(6);
      const whIn = sp(86);
      const conflictIn = sp(104);
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          <g transform={`translate(56, 62) scale(${0.92 + 0.08 * prodIn})`} opacity={prodIn}>
            <rect width="265" height="186" rx="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.4" />
            <text x="24" y="42" fill="#38bdf8" fontFamily={F} fontSize="14" fontWeight="800">LAYAR LANTAI PRODUKSI</text>
            <text x="24" y="106" fill="#f8fafc" fontFamily={MONO} fontSize="52" fontWeight="800">51</text>
            <text x="108" y="102" fill="#94a3b8" fontFamily={F} fontSize="16" fontWeight="700">Troli Aktif</text>
            <rect x="24" y="132" width="217" height="32" rx="8" fill="rgba(56,189,248,0.14)" stroke="rgba(56,189,248,0.4)" />
            <text x="132" y="153" textAnchor="middle" fill="#bae6fd" fontFamily={F} fontSize="13" fontWeight="700">Laporan Shift A</text>
          </g>

          <g transform={`translate(439, 62) scale(${0.92 + 0.08 * whIn})`} opacity={whIn}>
            <rect width="265" height="186" rx="16" fill="#0f172a" stroke="#ef4444" strokeWidth="2.4" />
            <text x="24" y="42" fill="#fca5a5" fontFamily={F} fontSize="14" fontWeight="800">DATA GUDANG</text>
            <text x="24" y="106" fill="#f8fafc" fontFamily={MONO} fontSize="52" fontWeight="800">54</text>
            <text x="108" y="102" fill="#94a3b8" fontFamily={F} fontSize="16" fontWeight="700">Troli Tercatat</text>
            <rect x="24" y="132" width="217" height="32" rx="8" fill="rgba(239,68,68,0.18)" stroke="#ef4444" />
            <text x="132" y="153" textAnchor="middle" fill="#fecaca" fontFamily={F} fontSize="13" fontWeight="700">Tidak Cocok (-3 Unit)</text>
          </g>

          <g transform={`translate(380, 155) scale(${conflictIn})`} opacity={conflictIn}>
            <circle r="44" fill="#450a0a" stroke="#ef4444" strokeWidth="3" />
            <text x="0" y="6" textAnchor="middle" fill="#fee2e2" fontFamily={MONO} fontSize="34" fontWeight="800">≠</text>
            <text x="0" y="28" textAnchor="middle" fill="#fca5a5" fontFamily={F} fontSize="10.5" fontWeight="800">SELISIH</text>
          </g>
        </svg>
      );
    }

    case 3: {
      // VO timing: 8..120 slipped in queue -> 130..280 warehouse + thousand assets -> 294 no manual scroll -> 368 Ctrl+K!
      const queueFocus = sp(10);
      const gridExpand = sp(128);
      const strikeManual = sp(290);
      const ctrlK = sp(360);
      const keyPress = frame >= 372 && frame <= 398 ? 0.88 : 1.0;
      const scrollThumbY = 58 + (Math.sin(frame / 10) * 0.5 + 0.5) * 145;

      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {/* Left: Trolley Slipped Inside Machine Queue (frame 10+) */}
          <g transform="translate(36, 36)" opacity={queueFocus}>
            <rect width="206" height="238" rx="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="18" y="34" fill="#38bdf8" fontFamily={MONO} fontSize="12.5" fontWeight="800">MACHINE QUEUE</text>
            {['#1 TR-113', '#2 TR-114', '#3 TR-115'].map((lbl, idx) => (
              <g key={lbl} transform={`translate(16, ${54 + idx * 54})`}>
                <rect
                  width="174"
                  height="44"
                  rx="9"
                  fill={idx === 0 ? 'rgba(239,68,68,0.24)' : '#1e293b'}
                  stroke={idx === 0 ? '#ef4444' : '#334155'}
                  strokeWidth={idx === 0 ? 2 : 1.2}
                />
                <text x="16" y="27" fill={idx === 0 ? '#fecaca' : '#cbd5e1'} fontFamily={MONO} fontSize="14" fontWeight="800">
                  {lbl}
                </text>
              </g>
            ))}
          </g>

          {/* Center: Dozens to Thousands of Factory Assets Grid (frame 128+) */}
          <g transform="translate(268, 36)" opacity={gridExpand}>
            <rect width="250" height="238" rx="14" fill="#0f172a" stroke={ctrlK > 0.3 ? '#f59e0b' : '#475569'} strokeWidth="2" />
            <text x="18" y="34" fill="#94a3b8" fontFamily={MONO} fontSize="12.5" fontWeight="800">FLOOR + WAREHOUSE ASSETS</text>
            {Array.from({ length: 12 }, (_, idx) => {
              const cx = 24 + (idx % 4) * 52;
              const cy = 54 + Math.floor(idx / 4) * 54;
              const isTarget = idx === 5;
              return (
                <rect
                  key={idx}
                  x={cx}
                  y={cy}
                  width="42"
                  height="40"
                  rx="7"
                  fill={isTarget && ctrlK > 0.2 ? 'rgba(245,158,11,0.34)' : 'rgba(30,41,59,0.85)'}
                  stroke={isTarget && ctrlK > 0.2 ? '#f59e0b' : '#334155'}
                  strokeWidth={isTarget && ctrlK > 0.2 ? 2.5 : 1}
                  opacity={isTarget ? 1 : 1 - ctrlK * 0.65}
                />
              );
            })}
            {/* Manual Scrollbar + Red Strike at 290f */}
            <rect x="228" y="52" width="10" height="164" rx="5" fill="#1e293b" />
            <rect x="228" y={scrollThumbY} width="10" height="32" rx="5" fill="#64748b" />
            {strikeManual > 0.05 ? (
              <g opacity={strikeManual}>
                <line x1="214" y1="54" x2="246" y2="216" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                <text x="125" y="226" textAnchor="middle" fill="#fca5a5" fontFamily={F} fontSize="12.5" fontWeight="800">
                  Jangan Scroll Manual!
                </text>
              </g>
            ) : null}
          </g>

          {/* Right: Ctrl + K Shortcut Keycaps (frame 360+) */}
          <g transform={`translate(544, 72) scale(${0.92 + 0.08 * ctrlK})`} opacity={ctrlK}>
            <rect width="182" height="166" rx="16" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.4" />
            <text x="91" y="38" textAnchor="middle" fill="#fbbf24" fontFamily={F} fontSize="13" fontWeight="800">INSTANT SHORTCUT</text>
            <g transform={`translate(91, 92) scale(${keyPress}) translate(-91, -92)`}>
              <rect x="22" y="64" width="68" height="48" rx="9" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.2" />
              <text x="56" y="94" textAnchor="middle" fill="#fef3c7" fontFamily={MONO} fontSize="17" fontWeight="800">Ctrl</text>
              <text x="100" y="94" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="18" fontWeight="800">+</text>
              <rect x="114" y="64" width="48" height="48" rx="9" fill="#1e293b" stroke="#f59e0b" strokeWidth="2.2" />
              <text x="138" y="94" textAnchor="middle" fill="#fef3c7" fontFamily={MONO} fontSize="18" fontWeight="800">K</text>
            </g>
            <text x="91" y="142" textAnchor="middle" fill="#e0f2fe" fontFamily={MONO} fontSize="12.5" fontWeight="800">Fokus Cari 1 Detik</text>
          </g>
        </svg>
      );
    }

    case 4: {
      // VO timing: 8..80 no detail page -> 148 standby -> 184 inactive -> 232 overtime
      const hideDetail = interpolate(frame, [20, 72], [1, 0.2], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const stStandby = sp(128);
      const stInactive = sp(178);
      const stOver = sp(224);

      const cards = [
        { label: 'STANDBY', sub: 'Berkedip Kuning', color: '#facc15', gain: stStandby, op: 0.45 + 0.55 * wave, bg: '#0f172a' },
        { label: 'INACTIVE', sub: 'Abu Nonaktif', color: '#64748b', gain: stInactive, op: 1, bg: '#161d29' },
        { label: 'OVERTIME', sub: 'Merah + Alarm', color: '#ef4444', gain: stOver, op: 0.5 + 0.5 * wave, bg: '#260b12' },
      ];

      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {/* Top pill: No need to open detail pages */}
          <g opacity={hideDetail}>
            <rect x="195" y="18" width="370" height="36" rx="9" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
            <text x="380" y="41" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="13" fontWeight="700">
              ✕ Tanpa Buka Halaman Detail Satu per Satu
            </text>
          </g>

          {cards.map((c, idx) => {
            const x = 62 + idx * 224;
            return (
              <g key={c.label} transform={`translate(${x}, ${82 + (1 - c.gain) * 16})`} opacity={0.25 + 0.75 * c.gain}>
                <rect width="192" height="184" rx="16" fill={c.bg} stroke={c.color} strokeOpacity={c.op} strokeWidth="3.2" />
                <circle cx="164" cy="28" r="7" fill={c.color} opacity={c.op} />
                <text x="20" y="36" fill="#f8fafc" fontFamily={F} fontSize="18" fontWeight="800">{c.label}</text>
                <text x="20" y="64" fill={c.color} fontFamily={F} fontSize="13.5" fontWeight="700">{c.sub}</text>
                <rect x="20" y="110" width="152" height="12" rx="6" fill="#0f172a" />
                <rect x="20" y="110" width={c.label === 'INACTIVE' ? 0 : (c.label === 'OVERTIME' ? 152 : 95)} height="12" rx="6" fill={c.color} />
                <text x="20" y="154" fill="#94a3b8" fontFamily={MONO} fontSize="12">INSTANT VISUAL CODE</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 5: {
      // VO timing: 8..60 operator confused -> 66 READY -> 132 OFFLINE -> 184 EMPTY
      const sReady = sp(64);
      const sOffline = sp(128);
      const sEmpty = sp(180);
      const cards = [
        { title: 'READY', sub: 'Tidak Ada Troli', color: '#10b981', frameColor: '#10b981', gain: sReady, kind: 'ready' },
        { title: 'OFFLINE', sub: 'Sensor Reader Mati', color: '#ef4444', frameColor: '#ef4444', gain: sOffline, kind: 'offline' },
        { title: 'EMPTY', sub: 'Troli Tanpa Muatan', color: '#38bdf8', frameColor: '#10b981', gain: sEmpty, kind: 'empty' },
      ];
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {cards.map((c, idx) => {
            const x = 58 + idx * 226;
            return (
              <g key={c.title} transform={`translate(${x}, ${54 + (1 - c.gain) * 18})`} opacity={0.18 + 0.82 * c.gain}>
                <rect width="196" height="202" rx="16" fill="#0f172a" stroke={c.frameColor} strokeWidth="2.8" />
                <rect
                  x="48"
                  y="36"
                  width="100"
                  height="88"
                  rx="12"
                  fill="rgba(2,6,23,0.85)"
                  stroke={c.color}
                  strokeWidth="2.2"
                  strokeDasharray={c.kind === 'ready' ? '6 4' : undefined}
                />
                {c.kind === 'empty' ? (
                  <line x1="60" y1="48" x2="136" y2="112" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
                ) : null}
                <text x="98" y="86" textAnchor="middle" fill={c.color} fontFamily={MONO} fontSize="18" fontWeight="800">{c.title}</text>
                <text x="98" y="164" textAnchor="middle" fill="#f8fafc" fontFamily={F} fontSize="14" fontWeight="700">{c.sub}</text>
              </g>
            );
          })}
        </svg>
      );
    }

    case 6: {
      // VO timing: 8..80 check IP sensor -> 87..155 error reason -> 159 without leaving dashboard
      const sensorCard = sp(24);
      const errorCard = sp(86);
      const instantBanner = sp(158);
      const curY = interpolate(frame, [20, 88], [98, 178], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const curX = interpolate(frame, [20, 88], [160, 176], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          <g transform="translate(54, 46)">
            <rect width="188" height="200" rx="16" fill="#0f172a" stroke="#10b981" strokeWidth="2.8" />
            <rect x="50" y="68" width="88" height="74" rx="10" fill="rgba(239,68,68,0.22)" stroke="#ef4444" strokeWidth="2.2" />
            <text x="94" y="110" textAnchor="middle" fill="#fecaca" fontFamily={MONO} fontSize="15" fontWeight="800">TR-104</text>
            <text x="94" y="176" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="12" fontWeight="700">FRAME + TROLLEY</text>
          </g>

          <g transform={`translate(290, 34) scale(${0.92 + 0.08 * sensorCard})`} opacity={sensorCard}>
            <rect width="410" height="96" rx="12" fill="#0c1a30" stroke="#38bdf8" strokeWidth="2.2" />
            <text x="20" y="34" fill="#38bdf8" fontFamily={MONO} fontSize="14" fontWeight="800">IP ADDRESS &amp; HARDWARE SENSOR</text>
            <text x="20" y="62" fill="#e2e8f0" fontFamily={MONO} fontSize="14">AR27 • ID 4C80F219 • IP: 192.168.10.103</text>
            <text x="20" y="84" fill="#94a3b8" fontFamily={MONO} fontSize="12">ETHERNET • Firmware v2.4.8</text>
          </g>

          <g transform={`translate(290, 148) scale(${0.92 + 0.08 * errorCard})`} opacity={errorCard}>
            <rect width="410" height="96" rx="12" fill="#240e16" stroke="#ef4444" strokeWidth="2.2" />
            <text x="20" y="34" fill="#f87171" fontFamily={MONO} fontSize="14" fontWeight="800">ALASAN STATUS MERAH</text>
            <text x="20" y="64" fill="#fecaca" fontFamily={F} fontSize="14" fontWeight="700">Wrong slot at DYE-01A IN (expected DYE-01B)</text>
            <text x="20" y="84" fill="#94a3b8" fontFamily={MONO} fontSize="12">ORD-084 • Navy #14 • Batt 84%</text>
          </g>

          <g opacity={instantBanner}>
            <rect x="290" y="258" width="410" height="34" rx="8" fill="rgba(16,185,129,0.16)" stroke="#10b981" strokeWidth="1.6" />
            <text x="495" y="280" textAnchor="middle" fill="#6ee7b7" fontFamily={F} fontSize="13" fontWeight="800">
              ✓ Tanpa Berpindah dari Dashboard Utama
            </text>
          </g>

          <polygon points={`${curX},${curY} ${curX + 22},${curY + 14} ${curX + 12},${curY + 18} ${curX + 16},${curY + 28} ${curX + 11},${curY + 30} ${curX + 6},${curY + 20} ${curX},${curY + 26}`} fill="#f8fafc" stroke="#0ea5e9" strokeWidth="1.8" />
        </svg>
      );
    }

    case 7: {
      // VO timing: 8..78 parallel lines -> 78..172 plenty data -> 178..300 late awareness of 1 fault node
      const faultHit = sp(178);
      const tickerShift = -((frame * 2.4) % 240);
      const sonar = 1 + 0.85 * wave;
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {/* 4 Parallel Line Status Bars */}
          {[0, 1, 2, 3].map((lIdx) => {
            const isFault = lIdx === 0 && faultHit > 0.25;
            return (
              <g key={lIdx} transform={`translate(56, ${116 + lIdx * 44})`}>
                <rect width="648" height="32" rx="8" fill="#0f172a" stroke={isFault ? '#ef4444' : '#10b981'} strokeWidth={isFault ? 2.2 : 1.5} />
                <text x="16" y="21" fill={isFault ? '#fca5a5' : '#6ee7b7'} fontFamily={MONO} fontSize="12.5" fontWeight="800">
                  {`LINE 0${lIdx + 1} • ${isFault ? '1 TITIK GANGGUAN (FIN-01)' : 'RUNNING DATA OK'}`}
                </text>
              </g>
            );
          })}

          {faultHit > 0.1 ? (
            <circle cx="380" cy="132" r={22 * sonar} fill="none" stroke="#ef4444" strokeWidth="2.4" opacity={(1 - wave) * faultHit} />
          ) : null}

          {/* Alert Ticker Radar shooting into top toolbar */}
          <g transform={`translate(56, ${38 + (1 - faultHit) * 20})`} opacity={faultHit}>
            <rect width="648" height="48" rx="10" fill="rgba(127,29,29,0.75)" stroke="#ef4444" strokeWidth="2.4" />
            <clipPath id="hook7-clip">
              <rect x="10" y="4" width="628" height="40" />
            </clipPath>
            <g clipPath="url(#hook7-clip)">
              <text x={24 + tickerShift} y="30" fill="#fee2e2" fontFamily={MONO} fontSize="14" fontWeight="700">
                [ALERT RADAR] FIN-01 exceeded target (02:34 / 02:20)   •   [WRONG SLOT] TR-104 at DYE-01A
              </text>
            </g>
          </g>
        </svg>
      );
    }

    case 8: {
      // VO timing: 8..185 close-reopen wastes time -> 192..358 stacked popup keeps parent context intact!
      const stackedMode = sp(190);
      const bounceLoop = Math.sin(frame / 7) * 8;
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {stackedMode < 0.5 ? (
            <g transform={`translate(${180 + bounceLoop}, 58)`} opacity={1 - stackedMode * 1.8}>
              <rect width="400" height="190" rx="14" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.2" />
              <text x="200" y="46" textAnchor="middle" fill="#fbbf24" fontFamily={F} fontSize="16" fontWeight="800">
                Tutup Popup Utama → Buka Ulang
              </text>
              <text x="200" y="102" textAnchor="middle" fill="#fca5a5" fontFamily={MONO} fontSize="22" fontWeight="800">
                ↻ MEMBUANG WAKTU
              </text>
              <text x="200" y="148" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="13.5">
                Filter &amp; konteks tabel harus diulang terus
              </text>
            </g>
          ) : null}

          <g opacity={stackedMode}>
            <g transform="translate(86, 26)">
              <rect width="460" height="205" rx="14" fill="#0f172a" stroke="#475569" strokeWidth="2" />
              <text x="22" y="34" fill="#94a3b8" fontFamily={MONO} fontSize="13" fontWeight="800">TABEL INDUK (TETAP UTUH)</text>
              <rect x="22" y="54" width="416" height="30" rx="6" fill="#1e293b" />
              <rect x="22" y="92" width="416" height="30" rx="6" fill="#1e293b" />
              <rect x="22" y="130" width="416" height="30" rx="6" fill="#1e293b" />
            </g>
            <g transform={`translate(214, ${78 + (1 - stackedMode) * 28})`}>
              <rect width="470" height="200" rx="14" fill="#0c182e" stroke="#38bdf8" strokeWidth="2.6" />
              <text x="24" y="36" fill="#38bdf8" fontFamily={MONO} fontSize="13" fontWeight="800">POPUP RIWAYAT BERTUMPUK</text>
              <text x="24" y="70" fill="#f8fafc" fontFamily={F} fontSize="21" fontWeight="800">TR-101 History • Tanpa Tutup Tabel</text>
              <rect x="24" y="96" width="422" height="34" rx="8" fill="rgba(16,185,129,0.18)" stroke="#10b981" strokeWidth="1.5" />
              <text x="38" y="118" fill="#6ee7b7" fontFamily={MONO} fontSize="13">Tutup → Langsung Kembali ke Tabel Induk</text>
            </g>
          </g>
        </svg>
      );
    }

    case 9: {
      // VO timing: 8..130 complaint -> 158 trace machines -> 226 trace carrying trolleys
      const complaintIn = sp(14);
      const machinesTrace = sp(154);
      const trolleysDock = sp(224);
      const stages = [
        { m: 'ORD IN', t: 'Start', c: '#10b981' },
        { m: 'KNT-01', t: 'TR-105', c: '#10b981' },
        { m: 'DYE-01A', t: 'TR-101', c: '#10b981' },
        { m: 'FIN-01', t: 'TR-109', c: '#ef4444' },
        { m: 'OUTPUT', t: '1 Troli', c: '#64748b' },
      ];
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          {/* Batch Complaint Pill */}
          <g opacity={complaintIn}>
            <rect x="200" y="18" width="360" height="42" rx="10" fill="#2c0b14" stroke="#ef4444" strokeWidth="2" />
            <text x="380" y="44" textAnchor="middle" fill="#fecaca" fontFamily={F} fontSize="14" fontWeight="800">
              ! Komplain Kualitas: Batch ORD-083
            </text>
          </g>

          {/* Horizontal Trace Flow */}
          <line x1="90" y1="145" x2="670" y2="145" stroke="rgba(56,189,248,0.3)" strokeWidth="3.5" opacity={machinesTrace} />
          {stages.map((st, idx) => {
            const x = 32 + idx * 144;
            const nodeIn = sp(140 + idx * 14);
            return (
              <g key={st.m} transform={`translate(${x}, 86)`} opacity={0.2 + 0.8 * nodeIn}>
                <rect width="124" height="118" rx="12" fill="#0f172a" stroke={st.c} strokeWidth="2.4" />
                <text x="62" y="34" textAnchor="middle" fill="#f8fafc" fontFamily={MONO} fontSize="14" fontWeight="800">{st.m}</text>
                <g opacity={trolleysDock}>
                  <rect x="14" y="62" width="96" height="36" rx="7" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="1.4" />
                  <text x="62" y="85" textAnchor="middle" fill="#bae6fd" fontFamily={MONO} fontSize="13.5" fontWeight="800">{st.t}</text>
                </g>
              </g>
            );
          })}
          <text x="380" y="256" textAnchor="middle" fill="#94a3b8" fontFamily={F} fontSize="14" fontWeight="700" opacity={trolleysDock}>
            Terlacak Lengkap dari Hulu ke Hilir dalam Hitungan Detik
          </text>
        </svg>
      );
    }

    case 10: {
      // VO timing: 8..115 buffer not overcrowded -> 122..217 block critical low battery from production
      const fillRatio = interpolate(frame, [8, 92], [0.35, 0.88], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const shieldIn = sp(118);
      const trolleyX = interpolate(frame, [118, 170], [415, 456], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          <g transform="translate(58, 60)">
            <rect width="290" height="190" rx="14" fill="#0f172a" stroke="#f59e0b" strokeWidth="2.4" />
            <text x="22" y="38" fill="#fbbf24" fontFamily={MONO} fontSize="14" fontWeight="800">BUFFER AREA GUDANG</text>
            <text x="22" y="92" fill="#f8fafc" fontFamily={MONO} fontSize="42" fontWeight="800">{Math.round(fillRatio * 100)}%</text>
            <rect x="22" y="124" width="246" height="16" rx="8" fill="#1e293b" />
            <rect x="22" y="124" width={246 * fillRatio} height="16" rx="8" fill="#f59e0b" />
            <text x="22" y="166" fill="#fde68a" fontFamily={F} fontSize="13" fontWeight="700">Cegah Penuh Sesak (HIGH LOAD)</text>
          </g>

          <g transform={`translate(${trolleyX}, 60)`} opacity={shieldIn}>
            <rect width="248" height="190" rx="14" fill="#240e16" stroke="#ef4444" strokeWidth="2.6" />
            <text x="20" y="38" fill="#fca5a5" fontFamily={MONO} fontSize="14" fontWeight="800">BATERAI KRITIS DITAHAN</text>
            <text x="20" y="92" fill="#f8fafc" fontFamily={MONO} fontSize="34" fontWeight="800">TR-602 • 12%</text>
            <rect x="20" y="120" width="208" height="44" rx="9" fill="rgba(239,68,68,0.28)" stroke="#ef4444" strokeWidth="1.6" />
            <text x="124" y="147" textAnchor="middle" fill="#fee2e2" fontFamily={F} fontSize="13.5" fontWeight="800">
              Dilarang Masuk Produksi!
            </text>
          </g>
        </svg>
      );
    }

    case 11:
    default: {
      // VO timing: 8..78 signal lost -> 84 since when -> 139 last gateway -> 196 battery vs left building
      const sigLost = sp(26);
      const cardWhen = sp(84);
      const cardGw = sp(139);
      const cardCause = sp(196);
      const waveOut = 1 + 0.8 * wave;
      return (
        <svg viewBox="0 0 760 310" width="760" height="310">
          <g transform="translate(134, 155)">
            <circle r={42 * waveOut} fill="none" stroke={sigLost > 0.3 ? '#e879f9' : '#10b981'} strokeWidth="2.5" opacity={1 - wave} />
            <circle r="48" fill={sigLost > 0.3 ? '#2e1065' : '#064e3b'} stroke={sigLost > 0.3 ? '#e879f9' : '#10b981'} strokeWidth="2.8" />
            <text x="0" y="-4" textAnchor="middle" fill="#f8fafc" fontFamily={MONO} fontSize="18" fontWeight="800">TR-108</text>
            <text x="0" y="18" textAnchor="middle" fill={sigLost > 0.3 ? '#fca5a5' : '#6ee7b7'} fontFamily={F} fontSize="11.5" fontWeight="800">
              {sigLost > 0.3 ? 'HILANG SINYAL' : 'ONLINE'}
            </text>
          </g>

          <g transform={`translate(260, 26)`} opacity={cardWhen}>
            <rect width="452" height="74" rx="12" fill="#0f172a" stroke="#e879f9" strokeWidth="2" />
            <text x="20" y="30" fill="#e879f9" fontFamily={MONO} fontSize="13" fontWeight="800">SEJAK KAPAN HILANGNYA?</text>
            <text x="20" y="56" fill="#f8fafc" fontFamily={F} fontSize="15" fontWeight="700">Lost 3 Days 4 Hours Ago (Eskalasi &gt; 24H)</text>
          </g>

          <g transform={`translate(260, 118)`} opacity={cardGw}>
            <rect width="452" height="74" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="20" y="30" fill="#38bdf8" fontFamily={MONO} fontSize="13" fontWeight="800">DI GATEWAY MANA TERAKHIR TERBACA?</text>
            <text x="20" y="56" fill="#f8fafc" fontFamily={MONO} fontSize="14.5" fontWeight="700">SG10-GW-02 (DYE-01 Out) • RSSI -89 dBm</text>
          </g>

          <g transform={`translate(260, 210)`} opacity={cardCause}>
            <rect width="452" height="74" rx="12" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
            <text x="20" y="30" fill="#fbbf24" fontFamily={MONO} fontSize="13" fontWeight="800">HABIS BATERAI ATAU KELUAR AREA?</text>
            <text x="20" y="56" fill="#f8fafc" fontFamily={F} fontSize="14.5" fontWeight="700">Last Battery: 84% vs 4% • Toward Shipping Gate</text>
          </g>
        </svg>
      );
    }
  }
};

/**
 * Clean Full-Hook Animated Motion Illustration Card shown over a dark blurred
 * live dashboard backdrop during each scene's opening hook, then smoothly
 * fading away right as the main demonstration unblurs.
 */
export const HookMotionOverlay: React.FC<HookMotionOverlayProps> = ({
  sceneNumber,
  hookTitle,
  hookSubtitle,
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

  const barScale = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const opacity = enter * fadeOut;
  const scale =
    interpolate(enter, [0, 1], [0.94, 1]) +
    interpolate(fadeOut, [0, 1], [0.03, 0]);
  const accent = isSpotlightScene ? '#f59e0b' : '#38bdf8';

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
          backgroundColor: 'rgba(8, 15, 29, 0.90)',
          border: `1.5px solid ${accent}77`,
          borderRadius: 20,
          padding: '24px 34px 22px 34px',
          boxShadow: `0 28px 80px rgba(2, 6, 23, 0.85), 0 0 42px ${accent}24`,
        }}
      >
        <div
          style={{
            height: 3,
            width: '100%',
            borderRadius: 999,
            background: `linear-gradient(90deg, ${accent}, rgba(56,189,248,0.08))`,
            transformOrigin: 'left center',
            transform: `scaleX(${barScale})`,
            marginBottom: 14,
          }}
        />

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
            backgroundColor: 'rgba(2, 6, 23, 0.58)',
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
