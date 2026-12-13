# Trolley Tracking Dashboard — Live Vector Video Pipeline (Option 1)

Pipeline otomatis berbasis **Remotion Live DOM (`<iframe>` HTML/CSS/JS/SVG) + ElevenLabs VO + Cinema SFX** yang dirender paralel di **GitHub Actions** (tanpa perlu merekam layar lewat Playwright di laptop).

## Keunggulan Arsitektur Live Vector

- **Tajam Sempurna Saat Zoom 215%**: elemen dashboard HTML/CSS/SVG dirender langsung frame-by-frame oleh Chromium Remotion tanpa video perantara.
- **Sinkron 1:1 dengan VO (`src/data/directorScript.ts`)**: kamera zoom-in, pan, SVG spotlight mask, kursor virtual, keycap shortcut, serta judul header atas berganti tepat mengikuti kalimat narator.
- **Ringan di Git**: tidak menyimpan folder `video/recordings/` (~82 MB); hanya aset audio + source dashboard & Remotion.

## Struktur Folder

- `vo/` — 23 file audio VO final dari ElevenLabs (`scene-01-hook.mp3` s.d. `scene-12-closing.mp3`)
- `sfx/` — 10 efek suara sinematik & UI (`intro-stinger.mp3`, `curious-riser.mp3`, `zoom-in.mp3`, `keycap-tap.mp3`, `whoosh-soft.mp3`, `click-ui.mp3`, `hover-tick.mp3`, `alert-ping.mp3`, `modal-open.mp3`, `success-chime.mp3`)
- `bgm/` — Backsound ambient opsional (`Half Mystery - Kevin MacLeod.mp3` dan `industrial-tech-bed.mp3`)
- `public/` — Cermin `dashboard/`, `vo/`, `sfx/` (dan `bgm/` jika mode `with-bgm`), dibuat otomatis oleh `scripts/build-manifest.mjs`
- `src/data/directorScript.ts` — Naskah koreografi kamera, spotlight VFX, aksi dashboard, SFX, dan judul header sinkron VO untuk seluruh 12 scene

## Render di GitHub Actions

1. Push perubahan ke branch `main`.
2. Di GitHub buka tab **Actions** → **Render Trolley Product Video** → **Run workflow**.
3. Pilih:
   - `audio_mode`: `sfx-only` *(VO + SFX tanpa BGM)* atau `with-bgm`
   - `chunks`: `10` *(worker paralel)*
   - `crf`: `18`
4. Unduh video final `trolley-tracking-demo-<audio_mode>.mp4` dari bagian **Artifacts**.
