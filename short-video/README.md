# Short Video Workspace (`short-video/`)

Folder khusus untuk produksi **video pendek vertikal (`9:16`, 30 detik)** Trolley Tracking Dashboard.

## Struktur Folder

- `short-video/short-video-product.md` — Naskah lengkap 5 beat, panduan ElevenLabs, variasi hook A/B, tabel SFX, dan metadata YouTube Shorts.
- `short-video/vo/` — Tempat menyimpan file audio voiceover `.mp3` dari ElevenLabs.
- `short-video/sfx/` — Tempat menyimpan aset efek suara (SFX) khusus video short (opsional).
- `short-video/out/` — Folder output hasil render (otomatis diabaikan oleh `.gitignore`).

## File Audio VO yang Perlu Disimpan ke `short-video/vo/`

Pilih salah satu opsi sesuai cara generate di ElevenLabs:

### Opsi A — Per-Beat (`5 file`, untuk sinkronisasi & editing presisi)
1. `short-01-hook.mp3`
2. `short-02-reveal.mp3`
3. `short-03-search.mp3`
4. `short-04-trace.mp3`
5. `short-05-closing.mp3`

### Opsi B — 1-Take Gabungan (`1 file`, untuk ritme intonasi paling natural)
- `short-full-30s.mp3`

