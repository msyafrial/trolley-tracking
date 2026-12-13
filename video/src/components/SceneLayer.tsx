import React from 'react';
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { SCENE_DIRECTOR_PLANS } from '../data/directorScript';
import { SCENE_STORY } from '../data/sceneNarrative';
import type { SceneItem } from '../types/timeline';
import { DynamicHeaderBar } from './DynamicHeaderBar';
import { HookMotionOverlay } from './HookMotionOverlay';
import { LiveDashboardStage } from './LiveDashboardStage';

interface SceneLayerProps {
  scene: SceneItem;
}

const VIEWPORT_H = 900; // 1080 - 96 (top bar) - 84 (subtitle zone)
const STAGE_SCALE = VIEWPORT_H / 860;

export const SceneLayer: React.FC<SceneLayerProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const plan = SCENE_DIRECTOR_PLANS[scene.sceneNumber];
  const story = SCENE_STORY[scene.sceneNumber];
  const beats = plan?.beats ?? [
    {
      id: `${scene.id}-default`,
      atFrame: 0,
      headerTitle: scene.title,
      headerSubtitle: '',
      camera: { scale: 1.0 },
      action: { type: 'resetFloor' as const, scrollTop: 0 },
    },
  ];

  // Resolve the active beat at the current scene-local frame
  let activeBeatIdx = 0;
  for (let i = 0; i < beats.length; i++) {
    if (beats[i].atFrame <= frame) {
      activeBeatIdx = i;
    }
  }
  const activeBeat = beats[activeBeatIdx];
  const prevBeat = activeBeatIdx > 0 ? beats[activeBeatIdx - 1] : null;

  // Expressive entrance spring for the framed dashboard viewport
  const sceneEnter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 135, mass: 0.85 },
  });
  const stageOpacity = interpolate(frame, [0, 10], [0.85, 1], { extrapolateRight: 'clamp' });
  const stageScale = interpolate(sceneEnter, [0, 1], [0.985, 1]);

  // Blur live dashboard backdrop smoothly while HookMotionOverlay introduces the scene (Scenes 1..11)
  const hookEnd = scene.hookEndLocalFrame ?? 0;
  const hasHookPhase = scene.sceneNumber <= 11 && hookEnd > 40;
  const unblurT = hasHookPhase
    ? interpolate(frame, [Math.max(12, hookEnd - 12), hookEnd + 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    : 1;
  const backdropBlurPx = hasHookPhase ? 12 * (1 - unblurT) : 0;
  const backdropBrightness = hasHookPhase ? 0.42 + 0.58 * unblurT : 1;
  const backdropZoom = hasHookPhase ? 1.03 - 0.03 * unblurT : 1;
  const suppressHookOverlays = Boolean(hasHookPhase && frame < hookEnd - 4);

  // On Scene 12, hide header bar as soon as opaque ClosingEndCard enters at local frame 492
  const hideHeaderForClosing = scene.sceneNumber === 12 && frame >= 488;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#070d19',
        backgroundImage:
          'linear-gradient(rgba(56, 189, 248, 0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }}
    >
      {/* Top 88px Keynote Header Ribbon Backdrop */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 88,
          backgroundColor: 'rgba(7, 13, 25, 0.96)',
          borderBottom: '1px solid rgba(56, 189, 248, 0.22)',
          zIndex: 30,
        }}
      />

      {/* Framed Live HTML/CSS/SVG Dashboard Stage (1400x860 scaled sharply to fit 1848x900) */}
      <div
        style={{
          position: 'absolute',
          top: 96,
          left: 36,
          right: 36,
          bottom: 84,
          borderRadius: 14,
          overflow: 'clip',
          border: '1px solid rgba(56, 189, 248, 0.26)',
          boxShadow: '0 20px 56px rgba(0, 0, 0, 0.68)',
          backgroundColor: '#070d19',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: stageOpacity,
          transform: `scale(${stageScale})`,
        }}
      >
        <div
          style={{
            width: 1400,
            height: 860,
            transform: `scale(${STAGE_SCALE * backdropZoom})`,
            transformOrigin: 'center center',
            flexShrink: 0,
            filter:
              backdropBlurPx > 0.05
                ? `blur(${backdropBlurPx.toFixed(2)}px) brightness(${backdropBrightness.toFixed(2)})`
                : 'none',
          }}
        >
          <LiveDashboardStage
            dashboardSrc={scene.dashboardSrc || 'dashboard/index.html'}
            beats={beats}
            activeBeatIdx={activeBeatIdx}
            activeBeat={activeBeat}
            prevBeat={prevBeat}
            suppressOverlays={suppressHookOverlays}
          />
        </div>
      </div>

      {/* Centered Hook Motion Illustration over the blurred live dashboard (Scenes 1..11) */}
      <HookMotionOverlay
        sceneNumber={scene.sceneNumber}
        hookTitle={story?.plainTitle || beats[0]?.headerTitle || scene.title}
        hookSubtitle={story?.plainTagline || beats[0]?.headerSubtitle || ''}
        badgeText={story?.badgeText || beats[0]?.headerBadge}
        isSpotlightScene={Boolean(plan?.isSpotlightScene)}
        hookEndLocalFrame={scene.hookEndLocalFrame}
      />

      {/* VO-Synced Dynamic Header Title & Legend Chips */}
      {!hideHeaderForClosing ? (
        <DynamicHeaderBar
          sceneNumber={scene.sceneNumber}
          badgeText={activeBeat.headerBadge}
          headerTitle={activeBeat.headerTitle}
          headerSubtitle={activeBeat.headerSubtitle}
          beatStartFrame={activeBeat.atFrame}
          legendTitle={activeBeat.legendTitle}
          legendItems={activeBeat.legendItems}
          isSpotlightScene={Boolean(plan?.isSpotlightScene)}
        />
      ) : null}
    </AbsoluteFill>
  );
};
