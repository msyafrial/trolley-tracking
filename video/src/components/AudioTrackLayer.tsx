import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import { SCENE_DIRECTOR_PLANS } from '../data/directorScript';
import type { TimelineManifest } from '../types/timeline';

interface AudioTrackLayerProps {
  timeline: TimelineManifest;
}

const SFX_DURATION_FRAMES: Record<string, number> = {
  'curious-riser': 32,
  'zoom-in': 14,
  'whoosh-soft': 18,
  'click-ui': 6,
  'hover-tick': 6,
  'alert-ping': 26,
  'modal-open': 16,
  'keycap-tap': 10,
  'success-chime': 48,
};

export const AudioTrackLayer: React.FC<AudioTrackLayerProps> = ({ timeline }) => {
  const { durationInFrames } = useVideoConfig();

  const hasSfx = (name: string) => timeline.sfxAvailable.includes(`sfx/${name}.mp3`);

  // Dynamic studio auto-ducking whenever BGM is enabled (timeline.bgmSrc !== null)
  const getBgmVolume = (frame: number): number => {
    const baseDuck = 0.085;
    const idleBed = 0.23;
    const rampFrames = 12;

    const introFade = interpolate(frame, [0, 36], [0.3, 1], { extrapolateRight: 'clamp' });
    const outroFade = interpolate(
      frame,
      [Math.max(36, durationInFrames - 72), durationInFrames],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
    );

    let voPresence = 0;
    for (const iv of timeline.voIntervals) {
      if (frame >= iv.startFrame - rampFrames && frame <= iv.endFrame + rampFrames) {
        if (frame >= iv.startFrame && frame <= iv.endFrame) {
          voPresence = 1;
          break;
        }
        if (frame < iv.startFrame) {
          voPresence = Math.max(voPresence, 1 - (iv.startFrame - frame) / rampFrames);
        } else {
          voPresence = Math.max(voPresence, 1 - (frame - iv.endFrame) / rampFrames);
        }
      }
    }

    const level = idleBed - voPresence * (idleBed - baseDuck);
    return level * introFade * outroFade;
  };

  return (
    <>
      {/* 1. Optional Ambient BGM Loop with Automatic VO Ducking */}
      {timeline.bgmSrc ? (
        <Audio src={staticFile(timeline.bgmSrc)} loop volume={getBgmVolume} />
      ) : null}

      {/* 2. Cold Open Signature Stinger */}
      {hasSfx('intro-stinger') ? (
        <Sequence from={0} durationInFrames={68} name="SFX: Cold Open Stinger">
          <Audio src={staticFile('sfx/intro-stinger.mp3')} volume={0.44} />
        </Sequence>
      ) : null}

      {/* 3. Transition Whoosh from Opening Intro into Scene 1 */}
      {hasSfx('whoosh-soft') && timeline.introTransitionFrames > 0 ? (
        <Sequence
          from={Math.max(0, timeline.introDurationFrames - 3)}
          durationInFrames={18}
          name="SFX: Intro -> Scene 1 Whoosh"
        >
          <Audio src={staticFile('sfx/whoosh-soft.mp3')} volume={0.32} />
        </Sequence>
      ) : null}

      {/* 4. All 23 ElevenLabs Voiceover Clips */}
      {timeline.scenes.flatMap((scene) =>
        scene.segments.map((seg) => (
          <Sequence
            key={seg.file}
            from={seg.startFrame}
            durationInFrames={seg.durationFrames}
            name={`VO: ${seg.file}`}
          >
            <Audio src={staticFile(seg.src)} volume={1} />
          </Sequence>
        ))
      )}

      {/* 5. Beat-Exact Cinema SFX Cues & Transition Whooshes */}
      {timeline.scenes.map((scene) => {
        const plan = SCENE_DIRECTOR_PLANS[scene.sceneNumber];
        const beats = plan?.beats ?? [];
        const closingSeg = scene.segments.find((s) => s.kind === 'closing');

        return (
          <React.Fragment key={`sfx-${scene.id}`}>
            {/* Beat-synchronized SFX cues (zoom-in, keycap-tap, curious-riser, alert-ping, etc.) */}
            {beats.map((beat) => {
              if (!beat.sfx || !hasSfx(beat.sfx)) return null;
              const startAt = Math.max(0, scene.startFrame + beat.atFrame);
              const dur = SFX_DURATION_FRAMES[beat.sfx] || 20;
              return (
                <Sequence
                  key={`sfx-${beat.id}`}
                  from={startAt}
                  durationInFrames={dur}
                  name={`SFX: ${beat.id} (${beat.sfx})`}
                >
                  <Audio
                    src={staticFile(`sfx/${beat.sfx}.mp3`)}
                    volume={beat.sfxVolume ?? 0.28}
                  />
                </Sequence>
              );
            })}

            {/* Scene Transition Whoosh cleanly bridging between scenes */}
            {scene.transitionAfterFrames > 0 && hasSfx('whoosh-soft') ? (
              <Sequence from={Math.max(0, scene.endFrame - 4)} durationInFrames={18}>
                <Audio src={staticFile('sfx/whoosh-soft.mp3')} volume={0.28} />
              </Sequence>
            ) : null}

            {/* Final warm resolution chord on Closing CTA */}
            {closingSeg && hasSfx('success-chime') ? (
              <Sequence from={Math.max(0, closingSeg.endFrame - 12)} durationInFrames={48}>
                <Audio src={staticFile('sfx/success-chime.mp3')} volume={0.38} />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      })}
    </>
  );
};
