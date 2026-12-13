import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  TransitionSeries,
  linearTiming,
  springTiming,
  type TransitionPresentation,
} from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { iris } from '@remotion/transitions/iris';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import rawTimeline from '../data/timeline.json';
import { SCENE_STORY, type SceneTransitionKind } from '../data/sceneNarrative';
import type { TimelineManifest } from '../types/timeline';
import { AudioTrackLayer } from '../components/AudioTrackLayer';
import { ClosingEndCard } from '../components/ClosingEndCard';
import { OpeningIntroCard } from '../components/OpeningIntroCard';
import { SceneLayer } from '../components/SceneLayer';
import { SubtitleBar } from '../components/SubtitleBar';

const timeline = rawTimeline as TimelineManifest;

//eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolvePresentation(kind: SceneTransitionKind): TransitionPresentation<any> {
  switch (kind) {
    case 'iris':
      return iris({ width: timeline.width || 1920, height: timeline.height || 1080 });
    case 'slide-right':
      return slide({ direction: 'from-right' });
    case 'slide-left':
      return slide({ direction: 'from-left' });
    case 'slide-bottom':
      return slide({ direction: 'from-bottom' });
    case 'wipe-left':
      return wipe({ direction: 'from-left' });
    case 'fade':
    default:
      return fade();
  }
}

export const TrolleyProductDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames)) * 100));
  const closingScene = timeline.scenes.find((s) => s.sceneNumber === 12);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070d19' }}>
      {/* Choreographed Cold Open + 12 Scenes connected by @remotion/transitions */}
      <TransitionSeries>
        {/* Cold Opening Bumper */}
        <TransitionSeries.Sequence
          durationInFrames={timeline.introSequenceDurationFrames}
          name="00: Cold Open Title"
        >
          <OpeningIntroCard />
        </TransitionSeries.Sequence>

        {timeline.introTransitionFrames > 0 ? (
          <TransitionSeries.Transition
            presentation={resolvePresentation('iris')}
            timing={linearTiming({ durationInFrames: timeline.introTransitionFrames })}
          />
        ) : null}

        {timeline.scenes.map((scene) => {
          const story = SCENE_STORY[scene.sceneNumber];
          const transKind = story?.transitionAfter || 'fade';

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence
                durationInFrames={scene.sequenceDurationFrames}
                name={`${scene.id}: ${story?.plainTitle || scene.title}`}
              >
                <SceneLayer scene={scene} />
              </TransitionSeries.Sequence>

              {scene.transitionAfterFrames > 0 ? (
                <TransitionSeries.Transition
                  presentation={resolvePresentation(transKind)}
                  timing={
                    transKind === 'fade'
                      ? linearTiming({ durationInFrames: scene.transitionAfterFrames })
                      : springTiming({
                          config: { damping: 200 },
                          durationInFrames: scene.transitionAfterFrames,
                        })
                  }
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      {/* Branded 4-Pillar Closing End Screen layered smoothly over final Scene 12 section */}
      {closingScene ? (
        <Sequence
          from={closingScene.startFrame + Math.round(closingScene.durationFrames * 0.44)}
          durationInFrames={
            closingScene.durationFrames - Math.round(closingScene.durationFrames * 0.44)
          }
          name="Closing End Card"
        >
          <ClosingEndCard bgmSrc={timeline.bgmSrc} />
        </Sequence>
      ) : null}

      {/* Master Audio (Cold Open Stinger + 23 VO + Intrigue/UI SFX + Auto-Ducked BGM Loop) */}
      <AudioTrackLayer timeline={timeline} />

      {/* Synchronized Broadcast Subtitle Bar */}
      <SubtitleBar cues={timeline.subtitles} />

      {/* Ultra-slim Sky Progress Line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 4,
          width: `${progressPct}%`,
          backgroundColor: '#38bdf8',
          boxShadow: '0 0 12px rgba(56, 189, 248, 0.85)',
          zIndex: 60,
        }}
      />
    </AbsoluteFill>
  );
};
