import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import rawShortTimeline from '../data/shortTimeline.json';
import { SHORT_DIRECTOR_BEATS, SHORT_TOP_BANNERS } from '../data/shortDirectorScript';
import type { ShortTimelineManifest } from '../types/timeline';
import { LiveDashboardStage } from '../components/LiveDashboardStage';
import { ShortClosingEndCard } from '../components/ShortClosingEndCard';
import { ShortHookIllustration } from '../components/ShortHookIllustration';
import { ShortSubtitleOverlay } from '../components/ShortSubtitleOverlay';

const shortTimeline = rawShortTimeline as ShortTimelineManifest;

const BEZEL_W = 984;
const BEZEL_H = 870;

const SFX_DURATION_FRAMES: Record<string, number> = {
  'intro-stinger': 62,
  'curious-riser': 32,
  'zoom-in': 14,
  'whoosh-soft': 18,
  'click-ui': 8,
  'hover-tick': 6,
  'alert-ping': 26,
  'modal-open': 16,
  'keycap-tap': 10,
  'success-chime': 48,
};

const RECAP_PILLS = [
  { label: 'LIVE FLOOR REAL-TIME', color: '#10b981' },
  { label: 'SMART SEARCH 1 DETIK', color: '#38bdf8' },
  { label: 'RADAR ALERT & MISSING', color: '#ef4444' },
  { label: 'ORDER PROCESS FLOW', color: '#f59e0b' },
];

export const TrolleyShortDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Active director beat lookup
  let activeBeatIdx = 0;
  for (let i = 0; i < SHORT_DIRECTOR_BEATS.length; i++) {
    if (frame >= SHORT_DIRECTOR_BEATS[i].atFrame) {
      activeBeatIdx = i;
    } else {
      break;
    }
  }
  const activeBeat = SHORT_DIRECTOR_BEATS[activeBeatIdx];
  const prevBeat = activeBeatIdx > 0 ? SHORT_DIRECTOR_BEATS[activeBeatIdx - 1] : null;

  // Active top kinetic headline banner lookup
  const activeBanner =
    SHORT_TOP_BANNERS.find((b) => frame >= b.startFrame && frame < b.endFrame) ??
    SHORT_TOP_BANNERS[SHORT_TOP_BANNERS.length - 1];
  const bannerLocal = Math.max(0, frame - activeBanner.startFrame);
  const bannerIn = spring({
    frame: bannerLocal,
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.7 },
  });

  // Blur live dashboard ONLY during the opening hook illustration (f000..f175);
  // Omit CSS filter completely afterwards so compositor stays 100% sharp & static.
  const hookBlur =
    frame < 176
      ? interpolate(frame, [160, 176], [8, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const progressPct = Math.min(
    100,
    Math.max(0, (frame / Math.max(1, durationInFrames)) * 100)
  );

  const hasSfx = (name: string) =>
    shortTimeline.sfxAvailable.includes(`sfx/${name}.mp3`);

  const getBgmVolume = (f: number): number => {
    const baseDuck = 0.08;
    const idleBed = 0.2;
    const introFade = interpolate(f, [0, 24], [0.35, 1], { extrapolateRight: 'clamp' });
    const outroFade = interpolate(
      f,
      [Math.max(24, durationInFrames - 45), durationInFrames],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );
    const voActive = f <= shortTimeline.voDurationFrames ? 1 : 0;
    const level = idleBed - voActive * (idleBed - baseDuck);
    return level * introFade * outroFade;
  };

  const showRecapPills = frame >= 756 && frame < 816;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070d19',
        fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
      }}
    >
      {/* Dynamic Blueprint Backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(circle at 50% 42%, ${activeBanner.accent}24 0%, rgba(7, 13, 25, 0.98) 70%)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          pointerEvents: 'none',
        }}
      />

      {/* Top Ultra-Slim Progress Bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: 5,
          width: `${progressPct}%`,
          backgroundColor: activeBanner.accent,
          boxShadow: `0 0 14px ${activeBanner.accent}`,
          zIndex: 60,
        }}
      />

      {/* Top Kinetic Headline Band (y: 148..330) */}
      <div
        style={{
          position: 'absolute',
          top: 148,
          left: 52,
          right: 52,
          height: 182,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          opacity: interpolate(bannerIn, [0, 1], [0.25, 1]),
          transform: `translateY(${interpolate(bannerIn, [0, 1], [10, 0])}px)`,
          zIndex: 30,
        }}
      >
        {/* Clean Accent Pill (no forbidden SCENE / HOOK words) */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.88)',
            border: `1.5px solid ${activeBanner.accent}80`,
            color: activeBanner.accent,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: '0.11em',
            marginBottom: 14,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: activeBanner.accent,
            }}
          />
          <span>{activeBanner.pill}</span>
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 46,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: '-0.02em',
            color: '#f8fafc',
          }}
        >
          {activeBanner.line1}
        </h1>
        <p
          style={{
            margin: '4px 0 0 0',
            fontSize: 40,
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.015em',
            color: activeBanner.accent,
          }}
        >
          {activeBanner.line2}
        </p>
      </div>

      {/* Hero Dashboard Bezel (984x870 centered at y: 350..1220) */}
      <div
        style={{
          position: 'absolute',
          top: 350,
          left: 48,
          width: BEZEL_W,
          height: BEZEL_H,
          borderRadius: 24,
          overflow: 'hidden',
          border: `2px solid ${activeBanner.accent}66`,
          boxShadow: `0 24px 64px rgba(0, 0, 0, 0.72), 0 0 36px ${activeBanner.accent}22`,
          backgroundColor: '#070d19',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: BEZEL_W,
            height: BEZEL_H,
            filter: hookBlur > 0.1 ? `blur(${hookBlur}px)` : undefined,
          }}
        >
          <LiveDashboardStage
            dashboardSrc={shortTimeline.dashboardSrc}
            beats={SHORT_DIRECTOR_BEATS}
            activeBeatIdx={activeBeatIdx}
            activeBeat={activeBeat}
            prevBeat={prevBeat}
            viewportWidth={BEZEL_W}
            viewportHeight={BEZEL_H}
            suppressOverlays={frame < 176 || frame >= 752}
          />
        </div>

        {/* 3-Phase Hook Motion Illustration (f000..f176) */}
        <ShortHookIllustration />

        {/* Recap Pills over zoomed-out floor (f756..f816) */}
        {showRecapPills ? (
          <div
            style={{
              position: 'absolute',
              left: 28,
              right: 28,
              bottom: 28,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
              zIndex: 28,
              pointerEvents: 'none',
            }}
          >
            {RECAP_PILLS.map((p, idx) => {
              const pSpring = spring({
                frame: Math.max(0, frame - (756 + idx * 4)),
                fps,
                config: { damping: 16, stiffness: 150 },
              });
              return (
                <div
                  key={p.label}
                  style={{
                    opacity: pSpring,
                    transform: `translateY(${interpolate(pSpring, [0, 1], [12, 0])}px)`,
                    padding: '12px 16px',
                    borderRadius: 12,
                    backgroundColor: 'rgba(7, 13, 25, 0.92)',
                    border: `1.5px solid ${p.color}88`,
                    color: p.color,
                    fontSize: 18,
                    fontWeight: 800,
                    textAlign: 'center',
                    letterSpacing: '0.04em',
                  }}
                >
                  {p.label}
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Word-Highlighted Subtitle Bar inside Safe Zone (y: 1254..1430) */}
      <ShortSubtitleOverlay cues={shortTimeline.subtitles} />

      {/* Closing YouTube Full-Demo CTA End Card (f812..f940) */}
      <ShortClosingEndCard />

      {/* Master Audio Layer: VO + Beat SFX + Optional BGM */}
      <Audio src={staticFile(shortTimeline.voSrc)} volume={1} />

      {shortTimeline.bgmSrc ? (
        <Audio src={staticFile(shortTimeline.bgmSrc)} loop volume={getBgmVolume} />
      ) : null}

      {/* Opening Intro Stinger at f000 */}
      {hasSfx('intro-stinger') ? (
        <Sequence from={0} durationInFrames={SFX_DURATION_FRAMES['intro-stinger']} name="SFX: Hook Intro Stinger">
          <Audio src={staticFile('sfx/intro-stinger.mp3')} volume={0.34} />
        </Sequence>
      ) : null}

      {/* Hook Radar Alert Ping at Phase 2 (f052) */}
      {hasSfx('alert-ping') ? (
        <Sequence from={52} durationInFrames={SFX_DURATION_FRAMES['alert-ping']} name="SFX: Hook Radar">
          <Audio src={staticFile('sfx/alert-ping.mp3')} volume={0.24} />
        </Sequence>
      ) : null}

      {/* Beat SFX & Pre-Click Tactile Cues */}
      {SHORT_DIRECTOR_BEATS.map((beat) => {
        const preDelay = beat.preClick ? beat.preClick.delayFrames ?? 14 : 0;
        const impactAt = beat.atFrame + Math.max(4, preDelay - 4);
        const sfxStart = beat.atFrame + preDelay;

        return (
          <React.Fragment key={`short-sfx-${beat.id}`}>
            {beat.preClick && hasSfx('click-ui') ? (
              <Sequence
                from={impactAt}
                durationInFrames={SFX_DURATION_FRAMES['click-ui']}
                name={`SFX PreClick: ${beat.id}`}
              >
                <Audio
                  src={staticFile('sfx/click-ui.mp3')}
                  volume={beat.preClick.sfxVolume ?? 0.32}
                />
              </Sequence>
            ) : null}

            {beat.sfx && hasSfx(beat.sfx) && !(beat.preClick && beat.sfx === 'click-ui') ? (
              <Sequence
                from={sfxStart}
                durationInFrames={SFX_DURATION_FRAMES[beat.sfx] || 20}
                name={`SFX Beat: ${beat.id} (${beat.sfx})`}
              >
                <Audio
                  src={staticFile(`sfx/${beat.sfx}.mp3`)}
                  volume={beat.sfxVolume ?? 0.26}
                />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      })}

      {/* Closing Resolution Chime (f818) */}
      {hasSfx('success-chime') ? (
        <Sequence from={818} durationInFrames={SFX_DURATION_FRAMES['success-chime']} name="SFX: Closing CTA">
          <Audio src={staticFile('sfx/success-chime.mp3')} volume={0.34} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

