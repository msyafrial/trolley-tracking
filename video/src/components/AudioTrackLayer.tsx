import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from 'remotion';
import type { TimelineManifest } from '../types/timeline';

interface AudioTrackLayerProps {
  timeline: TimelineManifest;
}

const ALERT_SCENES = new Set([4, 7, 11]);
const MODAL_SCENES = new Set([6, 8, 9]);
const SEARCH_TAP_SCENES = new Set([2, 3, 10]);

export const AudioTrackLayer: React.FC<AudioTrackLayerProps> = ({ timeline }) => {
  const { durationInFrames } = useVideoConfig();

  const hasSfx = (name: string) => timeline.sfxAvailable.includes(`sfx/${name}`);

  // Dynamic studio auto-ducking: lowers ambient music smoothly whenever VO speaks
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
      {/* 1. Warm Ambient Dark-Tech BGM Loop with Automatic VO Ducking */}
      {timeline.bgmSrc ? (
        <Audio src={staticFile(timeline.bgmSrc)} loop volume={getBgmVolume} />
      ) : null}

      {/* 2. Cold Open Signature Stinger */}
      {hasSfx('intro-stinger.mp3') ? (
        <Sequence from={0} durationInFrames={68} name="SFX: Cold Open Stinger">
          <Audio src={staticFile('sfx/intro-stinger.mp3')} volume={0.44} />
        </Sequence>
      ) : null}

      {/* 3. First Transition Whoosh from Opening Intro into Scene 1 */}
      {hasSfx('whoosh-soft.mp3') && timeline.introTransitionFrames > 0 ? (
        <Sequence
          from={Math.max(0, timeline.introDurationFrames - 3)}
          durationInFrames={18}
          name="SFX: Intro -> Scene 1 Whoosh"
        >
          <Audio src={staticFile('sfx/whoosh-soft.mp3')} volume={0.34} />
        </Sequence>
      ) : null}

      {/* 4. Exact 23 ElevenLabs Voiceover Clips */}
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

      {/* 5. Synchronized Intriguing Hook Risers, Scene Transition Whooshes & UI Accents */}
      {timeline.scenes.map((scene) => {
        const hookSeg = scene.segments.find((s) => s.kind === 'hook');
        const mainSeg = scene.segments.find((s) => s.kind === 'main');
        const closingSeg = scene.segments.find((s) => s.kind === 'closing');

        return (
          <React.Fragment key={`sfx-${scene.id}`}>
            {/* Soft intriguing riser right as each Hook poses its question */}
            {hookSeg && hasSfx('curious-riser.mp3') ? (
              <Sequence from={Math.max(0, hookSeg.startFrame - 4)} durationInFrames={30}>
                <Audio src={staticFile('sfx/curious-riser.mp3')} volume={0.28} />
              </Sequence>
            ) : null}

            {/* Transition whoosh cleanly bridging to the next scene */}
            {scene.transitionAfterFrames > 0 && hasSfx('whoosh-soft.mp3') ? (
              <Sequence from={Math.max(0, scene.endFrame - 4)} durationInFrames={18}>
                <Audio src={staticFile('sfx/whoosh-soft.mp3')} volume={0.28} />
              </Sequence>
            ) : null}

            {/* Subtle hover crystal tick when main walkthrough begins */}
            {mainSeg && hasSfx('hover-tick.mp3') ? (
              <Sequence from={mainSeg.startFrame + 6} durationInFrames={8}>
                <Audio src={staticFile('sfx/hover-tick.mp3')} volume={0.24} />
              </Sequence>
            ) : null}

            {/* Crisp UI tap accent during interactive search/tab/filter scenes */}
            {SEARCH_TAP_SCENES.has(scene.sceneNumber) && mainSeg && hasSfx('click-ui.mp3') ? (
              <Sequence from={mainSeg.startFrame + 45} durationInFrames={8}>
                <Audio src={staticFile('sfx/click-ui.mp3')} volume={0.30} />
              </Sequence>
            ) : null}

            {/* Warm radar ping on alert/overtime/missing signal scenes */}
            {ALERT_SCENES.has(scene.sceneNumber) && mainSeg && hasSfx('alert-ping.mp3') ? (
              <Sequence from={mainSeg.startFrame + 38} durationInFrames={24}>
                <Audio src={staticFile('sfx/alert-ping.mp3')} volume={0.25} />
              </Sequence>
            ) : null}

            {/* Layered harmonic reveal on multi-modal & hover inspection scenes */}
            {MODAL_SCENES.has(scene.sceneNumber) && mainSeg && hasSfx('modal-open.mp3') ? (
              <Sequence from={mainSeg.startFrame + 48} durationInFrames={16}>
                <Audio src={staticFile('sfx/modal-open.mp3')} volume={0.24} />
              </Sequence>
            ) : null}

            {/* Lush resolution chord landing softly as the final CTA settles */}
            {closingSeg && hasSfx('success-chime.mp3') ? (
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
