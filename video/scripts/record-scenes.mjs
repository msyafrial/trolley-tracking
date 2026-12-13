/**
 * Deterministic Playwright Screen Recorder for Trolley Tracking Dashboard (Scenes 01 - 12).
 *
 * Usage:
 *   node scripts/record-scenes.mjs --check          # Verify Chrome, ffmpeg & dashboard paths (no recording)
 *   node scripts/record-scenes.mjs --scene=3        # Record only Scene 3 (Smart Search)
 *   node scripts/record-scenes.mjs --all            # Record all 12 scenes -> video/recordings/scene-XX.mp4
 */

import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const VIDEO_ROOT = path.resolve(__dirname, '..');
const APP_ROOT = path.resolve(VIDEO_ROOT, '..');
const RECORDINGS_DIR = path.join(VIDEO_ROOT, 'recordings');
const PUBLIC_RECORDINGS_DIR = path.join(VIDEO_ROOT, 'public', 'recordings');

const VIEWPORT = { width: 1400, height: 860 };
const VIDEO_OUT_SIZE = { width: 1400, height: 860 };

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
};

function findChromiumExe() {
  const localApp = process.env.LOCALAPPDATA || '';
  const pwDir = path.join(localApp, 'ms-playwright');
  if (fs.existsSync(pwDir)) {
    const dirs = fs
      .readdirSync(pwDir)
      .filter((d) => d.startsWith('chromium-') && !d.includes('headless'))
      .sort()
      .reverse();
    for (const d of dirs) {
      const exe = path.join(pwDir, d, 'chrome-win64', 'chrome.exe');
      if (fs.existsSync(exe)) return exe;
    }
  }
  return undefined;
}

function findFfmpeg() {
  const remotionDir = path.join(VIDEO_ROOT, 'node_modules', '@remotion');
  if (fs.existsSync(remotionDir)) {
    const pkgs = fs.readdirSync(remotionDir).filter((d) => d.startsWith('compositor-'));
    for (const p of pkgs) {
      const exe = path.join(remotionDir, p, 'ffmpeg.exe');
      if (fs.existsSync(exe)) return exe;
    }
  }
  return 'ffmpeg';
}

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safeRel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(rootDir, safeRel);
      if (!fullPath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fullPath, (err, buf) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/index.html` });
    });
  });
}

function loadTimelineTargets() {
  const timelinePath = path.join(VIDEO_ROOT, 'src', 'data', 'timeline.json');
  if (!fs.existsSync(timelinePath)) return {};
  const data = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
  const map = {};
  for (const s of data.scenes || []) {
    map[s.sceneNumber] = s.durationFrames / (data.fps || 30);
  }
  return map;
}

async function installDemoCursor(page) {
  await page.evaluate(() => {
    if (document.getElementById('__demo_cursor')) return;
    const style = document.createElement('style');
    style.textContent = `
      #__demo_cursor {
        position: fixed;
        width: 22px;
        height: 22px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.25);
        border: 2.5px solid #38bdf8;
        box-shadow: 0 0 18px rgba(56, 189, 248, 0.75);
        pointer-events: none;
        z-index: 999999;
        transform: translate(-50%, -50%) scale(1);
        transition: transform 140ms ease-out, opacity 180ms ease;
        left: -100px;
        top: -100px;
      }
      #__demo_cursor.is-clicking {
        transform: translate(-50%, -50%) scale(0.72);
        background: rgba(56, 189, 248, 0.65);
        box-shadow: 0 0 28px rgba(56, 189, 248, 1);
      }
    `;
    document.head.appendChild(style);
    const dot = document.createElement('div');
    dot.id = '__demo_cursor';
    document.body.appendChild(dot);
    window.addEventListener(
      'mousemove',
      (e) => {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;
      },
      { passive: true }
    );
    window.addEventListener(
      'mousedown',
      () => {
        dot.classList.add('is-clicking');
        setTimeout(() => dot.classList.remove('is-clicking'), 180);
      },
      { passive: true }
    );
  });
}

async function smoothHover(page, selector, offset = null, steps = 20) {
  const loc = page.locator(selector).first();
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  if (!box) return null;
  const x = offset?.x ?? box.x + box.width * 0.5;
  const y = offset?.y ?? box.y + box.height * 0.5;
  await page.mouse.move(x, y, { steps });
  return { x, y, box };
}

async function smoothClick(page, selector, offset = null, pauseMs = 260) {
  const pos = await smoothHover(page, selector, offset);
  if (!pos) return;
  await page.waitForTimeout(160);
  await page.mouse.click(pos.x, pos.y);
  await page.waitForTimeout(pauseMs);
}

async function typeSlowly(page, selector, text, delayMs = 85) {
  const loc = page.locator(selector).first();
  await loc.click();
  await loc.fill('');
  await loc.pressSequentially(text, { delay: delayMs });
}

async function holdRemaining(page, startMs, minDurationSec) {
  const targetMs = Math.max(0, Math.ceil((minDurationSec + 2.5) * 1000) - (Date.now() - startMs));
  if (targetMs > 0) {
    await page.waitForTimeout(targetMs);
  }
}

/**
 * Scene Choreography Map (Scene 1 - Scene 12)
 * Matches video-product.md Shot List Summary & verified DOM selectors.
 */
const SCENE_RECIPES = {
  1: {
    name: 'Scene 1 — Hook & Floor Overview',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      // Hook montage flash: over-target FIN-01 -> missing tab -> clean LIVE FLOOR
      await smoothHover(page, '[data-machine-id="L1-M3"]');
      await page.waitForTimeout(2600);
      await smoothClick(page, '#tab-missing-troli', null, 1800);
      await smoothClick(page, '#tab-produksi', null, 800);
      await page.evaluate(() => window.TrolleyDashboard.reset());
      await page.waitForTimeout(2400);
      // Smooth scroll across lines 1..4
      await page.evaluate(() => {
        const vp = document.getElementById('floor-scroll-viewport');
        if (vp) vp.scrollTo({ top: 340, behavior: 'smooth' });
      });
      await page.waitForTimeout(3200);
      await page.evaluate(() => {
        const vp = document.getElementById('floor-scroll-viewport');
        if (vp) vp.scrollTo({ top: 0, behavior: 'smooth' });
      });
      await holdRemaining(page, t0, targetSec);
    },
  },
  2: {
    name: 'Scene 2 — Unified KPI Bar',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothHover(page, '#kpi-card-trolley');
      await page.waitForTimeout(1600);
      await smoothHover(page, '#kpi-card-sensor');
      await page.waitForTimeout(1600);
      await smoothClick(page, '#tab-troli-storage', null, 2800);
      await smoothClick(page, '#tab-missing-troli', null, 2600);
      await smoothClick(page, '#tab-produksi', null, 1200);
      await holdRemaining(page, t0, targetSec);
    },
  },
  3: {
    name: 'Scene 3 — Smart Search Engine Spotlight',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await page.waitForTimeout(1200);
      await page.keyboard.press('Control+k');
      await page.waitForTimeout(1500);
      await typeSlowly(page, '#trolley-search-input', 'TR-1', 90);
      await page.waitForTimeout(1500);
      await typeSlowly(page, '#trolley-search-input', 'DYE', 90);
      await page.waitForTimeout(1400);
      await typeSlowly(page, '#trolley-search-input', 'ORD-08', 90);
      await page.waitForTimeout(1500);
      await typeSlowly(page, '#trolley-search-input', 'tr14', 90);
      await page.waitForTimeout(1500);
      await typeSlowly(page, '#trolley-search-input', 'xyz999', 90);
      await page.waitForTimeout(1600);
      await typeSlowly(page, '#trolley-search-input', 'ORD-080', 85);
      await page.waitForTimeout(800);
      await smoothClick(page, '#search-submit-btn', null, 2200);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(600);
      await typeSlowly(page, '#trolley-search-input', 'TR-113', 90);
      await page.waitForTimeout(700);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(3200);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1100);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(900);
      await typeSlowly(page, '#trolley-search-input', 'TR-501', 90);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2800);
      await typeSlowly(page, '#trolley-search-input', 'TR-108', 90);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2600);
      await page.keyboard.press('Escape');
      await holdRemaining(page, t0, targetSec);
    },
  },
  4: {
    name: 'Scene 4 — Machine States & Overtime Alert',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothHover(page, '[data-machine-id="L1-M1"]');
      await page.waitForTimeout(2800);
      await smoothHover(page, '[data-machine-id="L2-M2"]');
      await page.waitForTimeout(2800);
      await smoothHover(page, '[data-machine-id="L3-M2"]');
      await page.waitForTimeout(2800);
      await smoothHover(page, '[data-machine-id="L1-M3"]');
      await page.waitForTimeout(3000);
      await holdRemaining(page, t0, targetSec);
    },
  },
  5: {
    name: 'Scene 5 — Sensor Slot, EMPTY & Color Rules',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothHover(page, '[data-tooltip-sensor-machine="L1-M3"][data-tooltip-sensor-slot="in"] .slot-box');
      await page.waitForTimeout(3000);
      await smoothHover(page, '[data-tooltip-sensor-machine="L2-M2"][data-tooltip-sensor-slot="out"] .slot-box');
      await page.waitForTimeout(3000);
      await smoothHover(page, '[data-slot-trolley="TR-105"]');
      await page.waitForTimeout(3000);
      await smoothHover(page, '[data-slot-trolley="TR-104"]');
      await page.waitForTimeout(2800);
      await holdRemaining(page, t0, targetSec);
    },
  },
  6: {
    name: 'Scene 6 — Machine Queue & Dual Tooltips',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      // Hover outer left padding inside IN slot (outside queue pill & trolley graphic) for Sensor Tooltip
      const sensorBox = page.locator('[data-tooltip-sensor-machine="L1-M2"][data-tooltip-sensor-slot="in"] .slot-box').first();
      await sensorBox.scrollIntoViewIfNeeded();
      const sRect = await sensorBox.boundingBox();
      if (sRect) {
        await page.mouse.move(sRect.x + 10, sRect.y + sRect.height * 0.55, { steps: 22 });
      }
      await page.waitForTimeout(4500);
      // Hover TR-104 graphic inside L1-M2 IN (trolley tooltip)
      await smoothHover(page, '[data-slot-trolley="TR-104"] .trolley-graphic');
      await page.waitForTimeout(5000);
      // Click QUE: 3 pill & hover TR-113 row
      await smoothClick(page, '[data-queue-machine="L1-M2"]', null, 1800);
      await smoothHover(page, '[data-queue-trolley-id="TR-113"]');
      await page.waitForTimeout(3600);
      await holdRemaining(page, t0, targetSec);
    },
  },
  7: {
    name: 'Scene 7 — Alert Ticker & Active Alerts',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothHover(page, '#alert-ticker-card');
      await page.waitForTimeout(4200);
      await smoothClick(page, '.alert-popover-item[data-alert-idx="0"]', null, 2400);
      await smoothHover(page, '#alert-ticker-card');
      await page.waitForTimeout(1000);
      await smoothClick(page, '#alert-popover-open-all', null, 3400);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(900);
      await page.evaluate(() => window.TrolleyDashboard.setAlertBannerOverride([]));
      await smoothHover(page, '#alert-ticker-card');
      await page.waitForTimeout(3000);
      await page.evaluate(() => window.TrolleyDashboard.setAlertBannerOverride(null));
      await holdRemaining(page, t0, targetSec);
    },
  },
  8: {
    name: 'Scene 8 — KPI Modals & Stacked History',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      // Trolley KPI -> TR-101 history
      await smoothClick(page, '#kpi-card-trolley', null, 1600);
      await smoothClick(page, '[data-trolley-jump-id="TR-101"]', null, 2800);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      // Machine KPI -> FIN-01 (id L1-M3) history
      await smoothClick(page, '#kpi-card-machine', null, 1500);
      await smoothClick(page, '[data-machine-jump-id="L1-M3"]', null, 2800);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      // Sensor KPI -> 4C80F219 (L1-M2 in)
      await smoothClick(page, '#kpi-card-sensor', null, 1500);
      await smoothClick(page, '[data-sensor-jump-machine="L1-M2"][data-sensor-jump-slot="in"]', null, 2800);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(700);
      // Low Battery KPI -> click TR-602 jump to Bay C-02
      await smoothClick(page, '#kpi-card-battery', null, 1800);
      await smoothClick(page, '[data-trolley-jump-id="TR-602"]', null, 2600);
      await holdRemaining(page, t0, targetSec);
    },
  },
  9: {
    name: 'Scene 9 — Today Order & Process Flow',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothClick(page, '#kpi-card-order', null, 2000);
      await smoothClick(page, '[data-order-journey-id="ORD-083"]', null, 3400);
      await page.evaluate(() => {
        const body = document.getElementById('secondary-modal-body');
        if (body) body.scrollTo({ top: 360, behavior: 'smooth' });
      });
      await page.waitForTimeout(3200);
      await smoothClick(page, '#secondary-modal-close-btn', null, 800);
      await smoothClick(page, '[data-order-journey-id="ORD-113"]', null, 2800);
      await smoothClick(page, '#secondary-modal-close-btn', null, 700);
      await smoothClick(page, '[data-order-journey-id="ORD-079"]', null, 2800);
      await holdRemaining(page, t0, targetSec);
    },
  },
  10: {
    name: 'Scene 10 — Trolley Storage View',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothClick(page, '#tab-troli-storage', null, 2400);
      await smoothClick(page, '[data-carousel-area="storage-area-2"][data-carousel-dir="1"]', null, 1600);
      await smoothHover(page, '[data-bay-code="B-01"]');
      await page.waitForTimeout(2600);
      await smoothHover(page, '[data-bay-code="C-02"]');
      await page.waitForTimeout(2600);
      await holdRemaining(page, t0, targetSec);
    },
  },
  11: {
    name: 'Scene 11 — Missing Trolley & Forensic Audit',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      await smoothClick(page, '#tab-missing-troli', null, 2600);
      await smoothClick(page, '[data-missing-action="audit"][data-trolley-id="TR-108"]', null, 3000);
      await smoothClick(page, '#modal-close-btn', null, 1100);
      await smoothClick(page, '[data-missing-action="locateBay"][data-trolley-id="TR-404"]', null, 2400);
      await smoothClick(page, '#tab-missing-troli', null, 1400);
      await smoothClick(page, '[data-missing-action="resolve"][data-trolley-id="TR-108"]', null, 3000);
      await holdRemaining(page, t0, targetSec);
    },
  },
  12: {
    name: 'Scene 12 — Recap & Closing',
    run: async (page, targetSec) => {
      const t0 = Date.now();
      // Calm clean floor hero overview fading out into Remotion End Card
      await smoothHover(page, '[data-machine-id="L1-M1"]');
      await page.waitForTimeout(3200);
      await smoothClick(page, '#tab-troli-storage', null, 2200);
      await smoothClick(page, '#tab-missing-troli', null, 2200);
      await smoothClick(page, '#tab-produksi', null, 2400);
      await holdRemaining(page, t0, Math.max(8, targetSec - 4));
    },
  },
};

function transcodeWebmToMp4(ffmpegBin, webmPath, mp4Path) {
  fs.mkdirSync(path.dirname(mp4Path), { recursive: true });
  const tmpMp4 = path.join(os.tmpdir(), `tt-enc-${process.pid}-${path.basename(mp4Path)}`);
  try {
    execFileSync(
      ffmpegBin,
      [
        '-y',
        '-v',
        'error',
        '-i',
        webmPath,
        '-vf',
        'scale=-2:1080',
        '-r',
        '30',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        '16',
        '-pix_fmt',
        'yuv420p',
        '-an',
        tmpMp4,
      ],
      { stdio: 'inherit' }
    );
    fs.copyFileSync(tmpMp4, mp4Path);
  } finally {
    if (fs.existsSync(tmpMp4)) fs.unlinkSync(tmpMp4);
  }
}

async function runCheck() {
  const chromeExe = findChromiumExe();
  const ffmpegBin = findFfmpeg();
  const timelineTargets = loadTimelineTargets();
  console.log('=== Playwright Capture Environment Check ===');
  console.log('App Root   :', APP_ROOT, fs.existsSync(path.join(APP_ROOT, 'index.html')) ? '(OK)' : '(MISSING index.html)');
  console.log('Chrome Bin :', chromeExe || 'Playwright bundled default');
  console.log('FFmpeg Bin :', ffmpegBin, fs.existsSync(ffmpegBin) ? '(OK)' : '(PATH lookup)');
  console.log('Recipes    :', Object.keys(SCENE_RECIPES).length, 'scenes configured');
  console.log('Timeline   :', Object.keys(timelineTargets).length ? `${Object.keys(timelineTargets).length} scenes loaded from timeline.json` : 'timeline.json not built yet');
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--check')) {
    await runCheck();
    return;
  }

  const singleArg = args.find((a) => a.startsWith('--scene='));
  const skipExisting = args.includes('--skip-existing');
  const targetNums = singleArg
    ? [Number(singleArg.split('=')[1])]
    : args.includes('--all')
      ? Object.keys(SCENE_RECIPES).map(Number)
      : null;

  if (!targetNums) {
    console.log('Specify --check, --scene=N, or --all');
    process.exit(1);
  }

  const chromeExe = findChromiumExe();
  const ffmpegBin = findFfmpeg();
  const timelineTargets = loadTimelineTargets();
  const { server, url } = await startStaticServer(APP_ROOT);
  const tmpWebmDir = path.join(os.tmpdir(), 'trolley-demo-webm');
  fs.mkdirSync(tmpWebmDir, { recursive: true });
  fs.mkdirSync(RECORDINGS_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_RECORDINGS_DIR, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    executablePath: chromeExe,
  });

  try {
    for (const num of targetNums) {
      const recipe = SCENE_RECIPES[num];
      if (!recipe) {
        console.warn(`Unknown scene ${num}, skipping.`);
        continue;
      }
      const padded = String(num).padStart(2, '0');
      const outMp4 = path.join(RECORDINGS_DIR, `scene-${padded}.mp4`);
      if (skipExisting && fs.existsSync(outMp4)) {
        fs.copyFileSync(outMp4, path.join(PUBLIC_RECORDINGS_DIR, `scene-${padded}.mp4`));
        console.log(`Skipping existing scene-${padded}.mp4`);
        continue;
      }
      const targetSec = timelineTargets[num] || 20;
      console.log(`Recording ${recipe.name} (target >= ${targetSec.toFixed(1)}s)...`);

      const context = await browser.newContext({
        viewport: VIEWPORT,
        recordVideo: { dir: tmpWebmDir, size: VIDEO_OUT_SIZE },
      });
      const page = await context.newPage();
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        if (window.TrolleyDashboard) window.TrolleyDashboard.reset();
      });
      await installDemoCursor(page);
      await page.waitForTimeout(350);

      await recipe.run(page, targetSec);

      const videoObj = page.video();
      await context.close();
      if (videoObj) {
        const rawWebm = await videoObj.path();
        const outMp4 = path.join(RECORDINGS_DIR, `scene-${padded}.mp4`);
        transcodeWebmToMp4(ffmpegBin, rawWebm, outMp4);
        fs.copyFileSync(outMp4, path.join(PUBLIC_RECORDINGS_DIR, `scene-${padded}.mp4`));
        fs.unlinkSync(rawWebm);
        console.log(`Saved ${outMp4}`);
      }
    }
  } finally {
    await browser.close();
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
    server.close();
    fs.rmSync(tmpWebmDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
