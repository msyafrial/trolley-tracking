/**
 * Builds video/src/data/shortTimeline.json from:
 *  - short-video/vo/short-full-30s.mp3 (probed exact duration via Remotion's ffprobe)
 *  - video/sfx/* (+ optional short-video/sfx/* overrides)
 *  - video/bgm/* (unless --no-bgm)
 *  - Dashboard source files (index.html, css/styles.css, js/data.js, js/dashboard.js)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const VIDEO_ROOT = path.resolve(__dirname, '..');
const APP_ROOT = path.resolve(VIDEO_ROOT, '..');
const SHORT_ROOT = path.join(APP_ROOT, 'short-video');

const FPS = 30;
const SHORT_W = 1080;
const SHORT_H = 1920;
const TAIL_HOLD_FRAMES = 27;

/**
 * Word-locked subtitle cues aligned 1:1 with faster-whisper word timestamps
 * extracted from short-video/vo/short-full-30s.mp3 (30.433s / 913 frames @ 30fps).
 */
const WORD_LOCKED_CUES = [
  {
    startFrame: 0,
    endFrame: 36,
    words: [
      { text: 'Pabrik', startFrame: 0, endFrame: 11 },
      { text: 'sudah', startFrame: 11, endFrame: 19 },
      { text: 'modern,', startFrame: 19, endFrame: 33 },
    ],
  },
  {
    startFrame: 50,
    endFrame: 107,
    words: [
      { text: 'tapi', startFrame: 50, endFrame: 66 },
      { text: 'cari', startFrame: 66, endFrame: 83 },
      { text: 'posisi', startFrame: 83, endFrame: 92 },
      { text: 'troli', startFrame: 92, endFrame: 107 },
    ],
  },
  {
    startFrame: 107,
    endFrame: 170,
    words: [
      { text: 'masih', startFrame: 107, endFrame: 112 },
      { text: 'jalan', startFrame: 112, endFrame: 119 },
      { text: 'kaki', startFrame: 119, endFrame: 133 },
      { text: 'keliling', startFrame: 133, endFrame: 142 },
      { text: 'lantai', startFrame: 142, endFrame: 150 },
      { text: 'produksi?!', startFrame: 150, endFrame: 168 },
    ],
  },
  {
    startFrame: 182,
    endFrame: 264,
    words: [
      { text: 'Pakai', startFrame: 182, endFrame: 193 },
      { text: 'Trolley', startFrame: 193, endFrame: 204 },
      { text: 'Tracking', startFrame: 204, endFrame: 211 },
      { text: 'Dashboard', startFrame: 211, endFrame: 221 },
      { text: 'berbasis', startFrame: 221, endFrame: 236 },
      { text: 'BLE', startFrame: 236, endFrame: 254 },
      { text: 'beacon,', startFrame: 254, endFrame: 262 },
    ],
  },
  {
    startFrame: 275,
    endFrame: 351,
    words: [
      { text: 'semua', startFrame: 275, endFrame: 286 },
      { text: 'lini', startFrame: 286, endFrame: 294 },
      { text: 'dan', startFrame: 294, endFrame: 298 },
      { text: 'status', startFrame: 298, endFrame: 307 },
      { text: 'mesin', startFrame: 307, endFrame: 317 },
      { text: 'terpantau', startFrame: 317, endFrame: 333 },
      { text: 'real-time!', startFrame: 333, endFrame: 349 },
    ],
  },
  {
    startFrame: 364,
    endFrame: 420,
    words: [
      { text: 'Cari', startFrame: 364, endFrame: 371 },
      { text: 'troli,', startFrame: 371, endFrame: 384 },
      { text: 'mesin,', startFrame: 393, endFrame: 401 },
      { text: 'atau', startFrame: 401, endFrame: 409 },
      { text: 'order?', startFrame: 409, endFrame: 418 },
    ],
  },
  {
    startFrame: 433,
    endFrame: 496,
    words: [
      { text: 'Ketik', startFrame: 433, endFrame: 438 },
      { text: 'di', startFrame: 438, endFrame: 443 },
      { text: 'Smart', startFrame: 443, endFrame: 448 },
      { text: 'Search', startFrame: 448, endFrame: 459 },
      { text: '— lokasi', startFrame: 467, endFrame: 476 },
      { text: 'langsung', startFrame: 476, endFrame: 483 },
      { text: 'tersorot,', startFrame: 483, endFrame: 494 },
    ],
  },
  {
    startFrame: 506,
    endFrame: 571,
    words: [
      { text: 'antrian', startFrame: 506, endFrame: 514 },
      { text: 'terbuka,', startFrame: 514, endFrame: 529 },
      { text: 'otomatis', startFrame: 538, endFrame: 552 },
      { text: 'lintas', startFrame: 552, endFrame: 561 },
      { text: 'tab!', startFrame: 561, endFrame: 569 },
    ],
  },
  {
    startFrame: 584,
    endFrame: 663,
    words: [
      { text: 'Lengkap', startFrame: 584, endFrame: 592 },
      { text: 'dengan', startFrame: 592, endFrame: 599 },
      { text: 'radar', startFrame: 599, endFrame: 607 },
      { text: 'alarm,', startFrame: 607, endFrame: 619 },
      { text: 'deteksi', startFrame: 632, endFrame: 641 },
      { text: 'troli', startFrame: 641, endFrame: 650 },
      { text: 'hilang,', startFrame: 650, endFrame: 661 },
    ],
  },
  {
    startFrame: 671,
    endFrame: 747,
    words: [
      { text: 'sampai', startFrame: 671, endFrame: 679 },
      { text: 'alur', startFrame: 679, endFrame: 689 },
      { text: 'proses', startFrame: 689, endFrame: 698 },
      { text: 'order...', startFrame: 698, endFrame: 707 },
      { text: 'cukup', startFrame: 721, endFrame: 728 },
      { text: 'satu', startFrame: 728, endFrame: 734 },
      { text: 'klik.', startFrame: 734, endFrame: 745 },
    ],
  },
  {
    startFrame: 757,
    endFrame: 817,
    words: [
      { text: 'Penasaran', startFrame: 757, endFrame: 772 },
      { text: 'lihat', startFrame: 772, endFrame: 780 },
      { text: 'seluruh', startFrame: 780, endFrame: 790 },
      { text: 'fiturnya', startFrame: 790, endFrame: 800 },
      { text: 'secara', startFrame: 800, endFrame: 808 },
      { text: 'detail?', startFrame: 808, endFrame: 817 },
    ],
  },
  {
    startFrame: 817,
    endFrame: 906,
    words: [
      { text: 'Tonton', startFrame: 817, endFrame: 836 },
      { text: 'video', startFrame: 836, endFrame: 845 },
      { text: 'lengkapnya', startFrame: 845, endFrame: 857 },
      { text: 'sekarang', startFrame: 857, endFrame: 868 },
      { text: 'di', startFrame: 868, endFrame: 875 },
      { text: 'channel', startFrame: 875, endFrame: 884 },
      { text: 'YouTube', startFrame: 884, endFrame: 892 },
      { text: 'kami!', startFrame: 892, endFrame: 902 },
    ],
  },
];

function findFfprobe() {
  const binName = process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe';
  const remotionCompositorDir = path.join(VIDEO_ROOT, 'node_modules', '@remotion');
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
  const tmpFile = path.join(
    os.tmpdir(),
    `tt-short-probe-${process.pid}-${path.basename(filePath)}`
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

function copyIfChanged(src, dst) {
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
    copyIfChanged(src, dst);
  }
  return filesToMirror.length;
}

function mirrorDir(srcDir, destDir, extensions) {
  if (!fs.existsSync(srcDir)) return [];
  fs.mkdirSync(destDir, { recursive: true });
  const files = fs
    .readdirSync(srcDir)
    .filter((f) => extensions.some((ext) => f.toLowerCase().endsWith(ext)));

  for (const existing of fs.readdirSync(destDir)) {
    if (!files.includes(existing)) {
      fs.unlinkSync(path.join(destDir, existing));
    }
  }

  for (const file of files) {
    copyIfChanged(path.join(srcDir, file), path.join(destDir, file));
  }
  return files;
}

function main() {
  const ffprobeBin = findFfprobe();
  const publicDir = path.join(VIDEO_ROOT, 'public');
  const noBgm = process.argv.includes('--no-bgm') || process.env.NO_BGM === '1';

  const voSrcPath = path.join(SHORT_ROOT, 'vo', 'short-full-30s.mp3');
  if (!fs.existsSync(voSrcPath)) {
    throw new Error(`Missing short VO audio file: ${voSrcPath}`);
  }

  const voDurationSeconds = Number(probeDurationSeconds(ffprobeBin, voSrcPath).toFixed(3));
  const voDurationFrames = Math.ceil(voDurationSeconds * FPS);
  const totalDurationFrames = Math.max(940, voDurationFrames + TAIL_HOLD_FRAMES);

  const shortVoDest = path.join(publicDir, 'short-vo', 'short-full-30s.mp3');
  copyIfChanged(voSrcPath, shortVoDest);

  const sfxFiles = mirrorDir(path.join(VIDEO_ROOT, 'sfx'), path.join(publicDir, 'sfx'), [
    '.mp3',
    '.wav',
  ]);
  // Optional SFX overrides placed under short-video/sfx/
  const shortSfxDir = path.join(SHORT_ROOT, 'sfx');
  if (fs.existsSync(shortSfxDir)) {
    const customSfx = fs
      .readdirSync(shortSfxDir)
      .filter((f) => ['.mp3', '.wav'].some((ext) => f.toLowerCase().endsWith(ext)));
    for (const file of customSfx) {
      copyIfChanged(path.join(shortSfxDir, file), path.join(publicDir, 'sfx', file));
      if (!sfxFiles.includes(file)) {
        sfxFiles.push(file);
      }
    }
  }

  const bgmFiles = noBgm
    ? (() => {
        fs.rmSync(path.join(publicDir, 'bgm'), { recursive: true, force: true });
        return [];
      })()
    : mirrorDir(path.join(VIDEO_ROOT, 'bgm'), path.join(publicDir, 'bgm'), [
        '.mp3',
        '.wav',
        '.m4a',
      ]);
  const preferredBgm = noBgm
    ? null
    : bgmFiles.find((f) => f !== 'industrial-tech-bed.mp3') || bgmFiles[0] || null;

  const dashboardCount = mirrorDashboardApp(APP_ROOT, path.join(publicDir, 'dashboard'));

  const manifest = {
    fps: FPS,
    width: SHORT_W,
    height: SHORT_H,
    voSrc: 'short-vo/short-full-30s.mp3',
    voDurationSeconds,
    voDurationFrames,
    totalDurationFrames,
    totalDurationSec: Number((totalDurationFrames / FPS).toFixed(2)),
    bgmSrc: preferredBgm ? `bgm/${preferredBgm}` : null,
    sfxAvailable: sfxFiles.map((f) => `sfx/${f}`),
    dashboardSrc: 'dashboard/index.html',
    dashboardAssetsCount: dashboardCount,
    subtitles: WORD_LOCKED_CUES.map((c) => ({
      startFrame: c.startFrame,
      endFrame: c.endFrame,
      text: c.words.map((w) => w.text).join(' '),
      words: c.words,
    })),
  };

  const outPath = path.join(VIDEO_ROOT, 'src', 'data', 'shortTimeline.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log(`Built ${outPath}`);
  console.log(
    `Short 9:16 | VO: ${manifest.voDurationSeconds}s (${manifest.voDurationFrames}f) | Total: ${manifest.totalDurationSec}s (${manifest.totalDurationFrames}f @ ${FPS}fps) | Cues: ${manifest.subtitles.length}`
  );
  console.log(
    `BGM: ${manifest.bgmSrc || 'NONE'} | SFX: ${sfxFiles.length} | Dashboard files mirrored: ${dashboardCount}`
  );
}

main();

