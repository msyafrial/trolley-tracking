import React from 'react';
import { Composition } from 'remotion';
import rawTimeline from './data/timeline.json';
import rawShortTimeline from './data/shortTimeline.json';
import type { ShortTimelineManifest, TimelineManifest } from './types/timeline';
import { TrolleyProductDemo } from './compositions/TrolleyProductDemo';
import { TrolleyShortDemo } from './compositions/TrolleyShortDemo';

const timeline = rawTimeline as TimelineManifest;
const shortTimeline = rawShortTimeline as ShortTimelineManifest;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TrolleyProductDemo"
        component={TrolleyProductDemo}
        durationInFrames={Math.max(30, timeline.totalDurationFrames)}
        fps={timeline.fps || 30}
        width={timeline.width || 1920}
        height={timeline.height || 1080}
      />
      <Composition
        id="TrolleyShortDemo"
        component={TrolleyShortDemo}
        durationInFrames={Math.max(30, shortTimeline.totalDurationFrames)}
        fps={shortTimeline.fps || 30}
        width={shortTimeline.width || 1080}
        height={shortTimeline.height || 1920}
      />
    </>
  );
};

