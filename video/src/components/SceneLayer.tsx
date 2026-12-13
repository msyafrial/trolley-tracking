import React from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { SCENE_STORY } from '../data/sceneNarrative';
import type { SceneItem } from '../types/timeline';
import { HookTitleCard } from './HookTitleCard';
import { LaymanCalloutOverlay } from './LaymanCalloutOverlay';

interface SceneLayerProps {
  scene: SceneItem;
}

export const SceneLayer: React.FC<SceneLayerProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const story = SCENE_STORY[scene.sceneNumber] || {
    plainTitle: scene.title,
    plainTagline: '',
    transitionAfter: 'fade' as const,
  };

  const mainSeg = scene.segments.find((s) => s.kind === 'main');
  const legendStart = mainSeg
    ? Math.max(20, mainSeg.startFrame - scene.startFrame + 12)
    : Math.round(scene.durationFrames * 0.25);
  const legendDuration = Math.max(90, scene.durationFrames - legendStart - 16);

  const closingCutoff =
    scene.sceneNumber === 12
      ? Math.round(scene.durationFrames * 0.44) + 30
      : scene.sequenceDurationFrames;
  const showVideo = scene.hasRecording && frame < closingCutoff;
  const hookDuration =
    scene.sceneNumber === 12
      ? Math.max(40, Math.round(scene.durationFrames * 0.44) - 4)
      : Math.max(40, scene.durationFrames - 8);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070d19',
        backgroundImage:
          'linear-gradient(rgba(56, 189, 248, 0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      {/* Top Keynote Header Bar backdrop (keeps overlays 100% outside dashboard area) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 88,
          backgroundColor: 'rgba(7, 13, 25, 0.94)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.22)',
          zIndex: 30,
        }}
      />

      {/* Dedicated Framed Dashboard Viewport (zero overlap with top bar or bottom subtitles) */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 36,
          right: 36,
          bottom: 84,
          borderRadius: 14,
          overflow: 'hidden',
          border: '1px solid rgba(56, 189, 248, 0.24)',
          boxShadow: '0 20px 52px rgba(0, 0, 0, 0.65)',
          backgroundColor: '#070d19',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {showVideo ? (
          <OffthreadVideo
            src={staticFile(scene.recordingSrc)}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
            }}
          />
        ) : !scene.hasRecording ? (
          <div
            style={{
              width: 1120,
              borderRadius: 16,
              border: '1px solid rgba(56, 189, 248, 0.35)',
              backgroundColor: 'rgba(15, 23, 42, 0.85)',
              padding: '38px 44px',
              fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
            }}
          >
            <h2 style={{ margin: '0 0 10px 0', color: '#f8fafc', fontSize: 34, fontWeight: 800 }}>
              {story.plainTitle}
            </h2>
            <p style={{ margin: 0, color: '#38bdf8', fontSize: 20, fontWeight: 500 }}>
              {story.plainTagline}
            </p>
          </div>
        ) : null}
      </div>

      {/* Persistent Scene Title Pill (cleanly left-aligned in top 88px header bar) */}
      <Sequence from={4} durationInFrames={hookDuration}>
        <HookTitleCard
          sceneNumber={scene.sceneNumber}
          plainTitle={story.plainTitle}
          plainTagline={story.plainTagline}
          badgeText={story.badgeText}
        />
      </Sequence>

      {/* Plain-Language Legend Badges (cleanly right-aligned in top 88px header bar) */}
      {story.legendItems && legendDuration > 45 ? (
        <LaymanCalloutOverlay
          story={story}
          sceneNumber={scene.sceneNumber}
          appearAtFrame={legendStart}
          durationInFrames={legendDuration}
        />
      ) : null}
    </AbsoluteFill>
  );
};
