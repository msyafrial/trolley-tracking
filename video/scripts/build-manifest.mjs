/**
 * Builds video/src/data/timeline.json from:
 *  - video/video-product.md (scene titles, visual hooks, highlight points, exact subtitle text)
 *  - video/vo/*.mp3 (probed exact durations via cached ffmpeg-win64.exe)
 *  - video/bgm/*, video/sfx/*, video/recordings/* (mirrored to video/public/ for Remotion staticFile)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const FPS = 30;
const INTRO_DURATION_FRAMES = 78; // 2.6s animated Cold Open before Scene 1 begins
const TRANSITION_FRAMES = 20;     // 0.67s smooth @remotion/transitions cross-overlap between scenes
const SCENE_LEAD_FRAMES = 8;      // 0.27s visual settle before each scene VO starts
const HOOK_TO_MAIN_GAP_FRAMES = 12;
const SCENE_GAP_FRAMES = 18;
const SCENE_12_TAIL_HOLD_FRAMES = 120; // 4.0s hold for Closing End Screen

function findFfprobe() {
  const binName = process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe';
  const remotionCompositorDir = path.join(ROOT, 'node_modules', '@remotion');
  if (fs.existsSync(remotionCompositorDir)) {
    const pkgs = fs.readdirSync(remotionCompositorDir).filter((d) => d.startsWith('compositor-'));
    for (const p of pkgs) {
      const exe = path.join(remotionCompositorDir, p, binName);
      if (fs.existsSync(exe)) return exe;
    }
  }
  return 'ffprobe';
}

function probeDurationSeconds(ffprobeBin, filePath) {
  // Copy into os.tmpdir() briefly because Windows OneDrive reparse points can deny read access to MinGW ffprobe/ffmpeg
  const tmpFile = path.join(
    os.tmpdir(),
    `tt-probe-${process.pid}-${path.basename(filePath)}`
  );
  fs.copyFileSync(filePath, tmpFile);
  try {
    const out = execFileSync(
      ffprobeBin,
      [
        '-v',
        'error',
        '-show_entries',
        'format=duration',
        '-of',
        'default=noprint_wrappers=1:nokey=1',
        tmpFile,
      ],
      { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'] }
    ).trim();
    const val = parseFloat(out);
    if (!Number.isFinite(val) || val <= 0) {
      throw new Error(`Invalid duration output "${out}" for ${filePath}`);
    }
    return val;
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
}

function stripTags(raw) {
  return raw
    .replace(/\[[^\]]+\]\s*/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function splitSubtitleChunks(text, maxChars = 64) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];

  // First break on sentence enders or em-dash / ellipsis pauses
  const rawClauses = clean
    .split(/(?<=[.?!])\s+|(?<=—)\s+|(?<=\.\.\.)\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks = [];
  for (const clause of rawClauses) {
    if (clause.length <= maxChars) {
      chunks.push(clause);
      continue;
    }
    // Split softly on comma or semicolon if long
    const subParts = clause.split(/(?<=[,;:])\s+/).map((s) => s.trim()).filter(Boolean);
    let buffer = '';
    for (const part of subParts) {
      if (!buffer) {
        if (part.length <= maxChars) {
          buffer = part;
        } else {
          // Hard word-wrap overly long sub-clause
          const words = part.split(' ');
          let line = '';
          for (const w of words) {
            if ((line + ' ' + w).trim().length > maxChars && line) {
              chunks.push(line.trim());
              line = w;
            } else {
              line = (line + ' ' + w).trim();
            }
          }
          if (line) buffer = line;
        }
      } else if ((buffer + ' ' + part).length <= maxChars) {
        buffer = `${buffer} ${part}`;
      } else {
        chunks.push(buffer);
        if (part.length <= maxChars) {
          buffer = part;
        } else {
          const words = part.split(' ');
          let line = '';
          for (const w of words) {
            if ((line + ' ' + w).trim().length > maxChars && line) {
              chunks.push(line.trim());
              line = w;
            } else {
              line = (line + ' ' + w).trim();
            }
          }
          buffer = line;
        }
      }
    }
    if (buffer) chunks.push(buffer);
  }
  return chunks;
}

function buildTimedCues(text, startFrame, durationFrames) {
  const chunks = splitSubtitleChunks(text);
  if (chunks.length === 0) return [];

  const weights = chunks.map((c) => Math.max(8, c.replace(/[^a-zA-Z0-9]/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = startFrame;
  return chunks.map((chunk, idx) => {
    const isLast = idx === chunks.length - 1;
    const span = isLast
      ? startFrame + durationFrames - cursor
      : Math.max(15, Math.round((weights[idx] / totalWeight) * durationFrames));
    const cue = {
      startFrame: cursor,
      endFrame: isLast ? startFrame + durationFrames : cursor + span,
      text: chunk,
    };
    cursor = cue.endFrame;
    return cue;
  });
}

function mirrorDashboardApp(appRoot, publicDashboardDir) {
  const filesToMirror = [
    'index.html',
    path.join('css', 'styles.css'),
    path.join('js', 'data.js'),
    path.join('js', 'dashboard.js'),
  ];
  for (const rel of filesToMirror) {
    const src = path.join(appRoot, rel);
    const dst = path.join(publicDashboardDir, rel);
    if (!fs.existsSync(src)) {
      throw new Error(`Missing dashboard source file: ${src}`);
    }
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    const srcStat = fs.statSync(src);
    const needsCopy =
      !fs.existsSync(dst) ||
      fs.statSync(dst).size !== srcStat.size ||
      Math.abs(fs.statSync(dst).mtimeMs - srcStat.mtimeMs) > 10;
    if (needsCopy) {
      fs.copyFileSync(src, dst);
    }
  }
  return filesToMirror.length;
}

function mirrorDir(srcDir, destDir, extensions) {
  if (!fs.existsSync(srcDir)) return [];
  fs.mkdirSync(destDir, { recursive: true });
  const files = fs
    .readdirSync(srcDir)
    .filter((f) => extensions.some((ext) => f.toLowerCase().endsWith(ext)));

  // Remove stale files in destDir that no longer exist in srcDir
  for (const existing of fs.readdirSync(destDir)) {
    if (!files.includes(existing)) {
      fs.unlinkSync(path.join(destDir, existing));
    }
  }

  for (const file of files) {
    const src = path.join(srcDir, file);
    const dst = path.join(destDir, file);
    const srcStat = fs.statSync(src);
    const needsCopy =
      !fs.existsSync(dst) ||
      fs.statSync(dst).size !== srcStat.size ||
      Math.abs(fs.statSync(dst).mtimeMs - srcStat.mtimeMs) > 10;
    if (needsCopy) {
      fs.copyFileSync(src, dst);
    }
  }
  return files;
}

function parseScriptMarkdown(mdText) {
  const sceneSections = mdText.split(/\r?\n## Scene (\d+)\s+—\s+([^\r\n]+)/);
  const scenes = [];

  for (let i = 1; i < sceneSections.length; i += 3) {
    const sceneNumber = Number(sceneSections[i]);
    const sceneTitle = sceneSections[i + 1].trim();
    const body = sceneSections[i + 2] || '';

    const hookDescMatch = body.match(/\*\*Visual Hook\*\*:\s*([^\n]+)/);
    const visualHook = hookDescMatch ? hookDescMatch[1].trim() : '';

    const highlightMatches = [...body.matchAll(/^\s*\d+\.\s+(.+)$/gm)].map((m) =>
      m[1].replace(/\*\*/g, '').trim()
    );

    const voRegex = /File Audio:\s*`([^`]+\.mp3)`[^\n]*\r?\n\s*```text\r?\n([\s\S]*?)\r?\n\s*```/g;
    const segments = [];
    let match;
    while ((match = voRegex.exec(body)) !== null) {
      const file = match[1].trim();
      const rawText = match[2].trim();
      const subtitleText = stripTags(rawText);
      const kind = file.includes('-hook.')
        ? 'hook'
        : file.includes('-closing.')
          ? 'closing'
          : 'main';
      segments.push({
        file,
        kind,
        rawText,
        subtitleText,
      });
    }

    scenes.push({
      sceneNumber,
      id: `scene-${String(sceneNumber).padStart(2, '0')}`,
      title: sceneTitle,
      visualHook,
      highlights: highlightMatches.slice(0, 4),
      segments,
    });
  }

  return scenes;
}

function main() {
  const ffprobeBin = findFfprobe();
  const appRoot = path.resolve(ROOT, '..');
  const mdPath = path.join(ROOT, 'video-product.md');
  const mdText = fs.readFileSync(mdPath, 'utf-8');

  const publicDir = path.join(ROOT, 'public');
  const noBgm =
    process.argv.includes('--no-bgm') || process.env.NO_BGM === '1';
  const voFiles = mirrorDir(path.join(ROOT, 'vo'), path.join(publicDir, 'vo'), ['.mp3', '.wav']);
  const sfxFiles = mirrorDir(path.join(ROOT, 'sfx'), path.join(publicDir, 'sfx'), ['.mp3', '.wav']);
  const bgmFiles = noBgm
    ? (() => {
        fs.rmSync(path.join(publicDir, 'bgm'), { recursive: true, force: true });
        return [];
      })()
    : mirrorDir(path.join(ROOT, 'bgm'), path.join(publicDir, 'bgm'), ['.mp3', '.wav', '.m4a']);
  // Option 1 renders live HTML/CSS/SVG DOM directly; clean any legacy recordings from public/
  fs.rmSync(path.join(publicDir, 'recordings'), { recursive: true, force: true });
  const dashboardCount = mirrorDashboardApp(appRoot, path.join(publicDir, 'dashboard'));

  const preferredBgm = noBgm
    ? null
    : bgmFiles.find((f) => f !== 'industrial-tech-bed.mp3') || bgmFiles[0] || null;

  const parsedScenes = parseScriptMarkdown(mdText);

  const alignmentPath = path.join(ROOT, 'src', 'data', 'vo-alignment.json');
  const voAlignment = fs.existsSync(alignmentPath)
    ? JSON.parse(fs.readFileSync(alignmentPath, 'utf-8'))
    : {};

  let cursorFrame = INTRO_DURATION_FRAMES;
  const timelineScenes = [];
  const allVoIntervals = [];
  const allCues = [];

  for (let sIdx = 0; sIdx < parsedScenes.length; sIdx++) {
    const scene = parsedScenes[sIdx];
    const sceneStartFrame = cursorFrame;
    cursorFrame += sIdx === 0 ? 10 : SCENE_LEAD_FRAMES;
    const segmentItems = [];
    let hookEndLocalFrame = 0;

    for (let vIdx = 0; vIdx < scene.segments.length; vIdx++) {
      const seg = scene.segments[vIdx];
      const voPath = path.join(ROOT, 'vo', seg.file);
      if (!fs.existsSync(voPath)) {
        throw new Error(`Missing VO file: ${voPath}`);
      }
      const durationSec = probeDurationSeconds(ffprobeBin, voPath);
      const durationFrames = Math.ceil(durationSec * FPS);

      const startFrame = cursorFrame;
      const endFrame = startFrame + durationFrames;

      if (seg.kind === 'hook') {
        hookEndLocalFrame = endFrame - sceneStartFrame;
      }

      const aligned = voAlignment[seg.file];
      let cues;
      if (aligned && Array.isArray(aligned.cues) && aligned.cues.length > 0) {
        let prevEnd = startFrame;
        cues = aligned.cues.map((c, idx) => {
          const isLast = idx === aligned.cues.length - 1;
          let sF = Math.max(prevEnd, startFrame + Math.round(c.startSec * FPS));
          sF = Math.min(sF, endFrame - 2);
          let eF = isLast
            ? Math.min(endFrame, Math.max(sF + 4, startFrame + Math.round(c.endSec * FPS)))
            : Math.min(endFrame - 1, Math.max(sF + 4, startFrame + Math.round(c.endSec * FPS)));
          prevEnd = eF;
          return {
            startFrame: sF,
            endFrame: eF,
            text: c.text,
          };
        });
      } else {
        cues = buildTimedCues(seg.subtitleText, startFrame, durationFrames);
      }

      allCues.push(...cues);
      allVoIntervals.push({ startFrame, endFrame, file: seg.file });

      segmentItems.push({
        file: seg.file,
        src: `vo/${seg.file}`,
        kind: seg.kind,
        durationSec: Number(durationSec.toFixed(3)),
        startFrame,
        durationFrames,
        endFrame,
        subtitleText: seg.subtitleText,
        cues,
      });

      cursorFrame = endFrame;
      if (vIdx < scene.segments.length - 1) {
        cursorFrame += HOOK_TO_MAIN_GAP_FRAMES;
      }
    }

    const tailPadFrames =
      scene.sceneNumber === 12 ? SCENE_12_TAIL_HOLD_FRAMES : SCENE_GAP_FRAMES;
    cursorFrame += tailPadFrames;

    const isLastScene = sIdx === parsedScenes.length - 1;
    const transitionAfterFrames = isLastScene ? 0 : TRANSITION_FRAMES;
    const visualDurationFrames = cursorFrame - sceneStartFrame;

    timelineScenes.push({
      sceneNumber: scene.sceneNumber,
      id: scene.id,
      title: scene.title,
      visualHook: scene.visualHook,
      highlights: scene.highlights,
      dashboardSrc: 'dashboard/index.html',
      startFrame: sceneStartFrame,
      durationFrames: visualDurationFrames,
      // Add overlap frames so TransitionSeries places scene i+1 at exact cursorFrame
      sequenceDurationFrames: visualDurationFrames + transitionAfterFrames,
      transitionAfterFrames,
      hookEndLocalFrame,
      endFrame: cursorFrame,
      segments: segmentItems,
    });
  }

  const timeline = {
    fps: FPS,
    width: 1920,
    height: 1080,
    renderMode: 'live-dom',
    introDurationFrames: INTRO_DURATION_FRAMES,
    introTransitionFrames: TRANSITION_FRAMES,
    introSequenceDurationFrames: INTRO_DURATION_FRAMES + TRANSITION_FRAMES,
    totalDurationFrames: cursorFrame,
    totalDurationSec: Number((cursorFrame / FPS).toFixed(2)),
    bgmSrc: preferredBgm ? `bgm/${preferredBgm}` : null,
    sfxAvailable: sfxFiles.map((f) => `sfx/${f}`),
    voCount: voFiles.length,
    dashboardAssetsCount: dashboardCount,
    scenes: timelineScenes,
    voIntervals: allVoIntervals,
    subtitles: allCues,
  };

  const outDataDir = path.join(ROOT, 'src', 'data');
  fs.mkdirSync(outDataDir, { recursive: true });
  const outPath = path.join(outDataDir, 'timeline.json');
  fs.writeFileSync(outPath, JSON.stringify(timeline, null, 2), 'utf-8');

  console.log(`Built ${outPath}`);
  console.log(
    `Mode: live-dom | Scenes: ${timeline.scenes.length} | VO files: ${timeline.voCount} | Subtitles: ${timeline.subtitles.length} cues | Total: ${timeline.totalDurationSec}s (${timeline.totalDurationFrames} frames @ ${FPS}fps)`
  );
  console.log(
    `BGM: ${timeline.bgmSrc || 'NONE'} | SFX: ${sfxFiles.length} | Dashboard files mirrored: ${dashboardCount}`
  );
}

main();
