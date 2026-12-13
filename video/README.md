# Trolley Tracking Dashboard — Video Production Pipeline

Pipeline otomatis berbasis **Playwright + Remotion + ElevenLabs VO** yang sudah siap dijalankan.

## Struktur Folder

- `vo/` — 23 file audio VO final dari ElevenLabs (`scene-01-hook.mp3` s.d. `scene-12-closing.mp3`)
- `sfx/` — 8 efek suara sinematik & UI (`intro-stinger.mp3`, `curious-riser.mp3`, `whoosh-soft.mp3`, `click-ui.mp3`, `hover-tick.mp3`, `alert-ping.mp3`, `modal-open.mp3`, `success-chime.mp3`)
- `bgm/` — Backsound ambient default (`industrial-tech-bed.mp3`, loop 32 detik). *Opsional: letakkan file `.mp3`/`.wav` lain di folder ini bila ingin mengganti backsound utama, lalu jalankan `npm run prepare:manifest`.*
- `recordings/` — Output rekaman browser Playwright (`scene-01.mp4` s.d. `scene-12.mp4`)
- `public/` — Cermin aset statis untuk Remotion `staticFile()` (dikelola otomatis oleh `build-manifest.mjs`)
- `src/` — Kode komposisi Remotion (`TrolleyProductDemo`, subtitle sinkron, audio auto-ducking, & end card)
- `scripts/` — Otomasi audio (`generate-audio.py`), manifest & subtitle (`build-manifest.mjs`), dan rekam browser (`record-scenes.mjs`)

## Perintah Siap Pakai (Saat Siap Eksekusi Video)

```bash
# 1. Regenerasi SFX/BGM atau ukur ulang durasi VO + subtitle setelah mengedit BGM/VO
npm run prepare:all

# 2. Rekam seluruh 12 scene dashboard dengan Playwright (atau --scene=3 untuk uji 1 scene)
npm run capture

# 3. Sinkronkan ulang rekaman MP4 & timeline ke Remotion
npm run prepare:manifest

# 4. Buka Remotion Studio untuk preview interaktif di browser
npm run studio

# 5. Render video final 1080p MP4 secara lokal
npm run render
```

## Render Paralel di GitHub Actions

Workflow siap pakai tersedia di `../.github/workflows/render-video.yml`:
1. Push repositori ini ke GitHub (branch `main`).
2. Buka tab **Actions** → pilih **Render Trolley Product Video** → klik **Run workflow**.
3. Pilih `audio_mode` (`sfx-only` atau `with-bgm`), jumlah `chunks` paralel (mis. `10`), dan kualitas `crf`.
4. Setelah selesai (~12–20 menit), unduh file final `trolley-tracking-demo-sfx-only.mp4` dari bagian **Artifacts**.


