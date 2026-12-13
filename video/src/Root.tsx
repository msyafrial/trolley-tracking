import React from 'react';
import { Composition } from 'remotion';
import rawTimeline from './data/timeline.json';
import type { TimelineManifest } from './types/timeline';
import { TrolleyProductDemo } from './compositions/TrolleyProductDemo';

const timeline = rawTimeline as TimelineManifest;

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TrolleyProductDemo"
      component={TrolleyProductDemo}
      durationInFrames={Math.max(30, timeline.totalDurationFrames)}
      fps={timeline.fps || 30}
      width={timeline.width || 1920}
      height={timeline.height || 1080}
    />
  );
};

