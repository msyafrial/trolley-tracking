export interface SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
}

export interface VoiceSegment {
  file: string;
  src: string;
  kind: 'hook' | 'main' | 'closing';
  durationSec: number;
  startFrame: number;
  durationFrames: number;
  endFrame: number;
  subtitleText: string;
  cues: SubtitleCue[];
}

export interface SceneItem {
  sceneNumber: number;
  id: string;
  title: string;
  visualHook: string;
  highlights: string[];
  dashboardSrc: string;
  startFrame: number;
  durationFrames: number;
  sequenceDurationFrames: number;
  transitionAfterFrames: number;
  hookEndLocalFrame?: number;
  endFrame: number;
  segments: VoiceSegment[];
}

export interface VoInterval {
  startFrame: number;
  endFrame: number;
  file: string;
}

export interface TimelineManifest {
  fps: number;
  width: number;
  height: number;
  renderMode: 'live-dom';
  introDurationFrames: number;
  introTransitionFrames: number;
  introSequenceDurationFrames: number;
  totalDurationFrames: number;
  totalDurationSec: number;
  bgmSrc: string | null;
  sfxAvailable: string[];
  voCount: number;
  dashboardAssetsCount: number;
  scenes: SceneItem[];
  voIntervals: VoInterval[];
  subtitles: SubtitleCue[];
}

export interface ShortWordTiming {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface ShortSubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  words: ShortWordTiming[];
}

export interface ShortTimelineManifest {
  fps: number;
  width: number;
  height: number;
  voSrc: string;
  voDurationSeconds: number;
  voDurationFrames: number;
  totalDurationFrames: number;
  totalDurationSec: number;
  bgmSrc: string | null;
  sfxAvailable: string[];
  dashboardSrc: string;
  dashboardAssetsCount: number;
  subtitles: ShortSubtitleCue[];
}
