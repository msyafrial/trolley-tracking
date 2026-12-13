# Short Video Product Script (30 Detik) — Trolley Tracking Dashboard

Dokumen ini berisi naskah produksi **video pendek vertikal (`9:16`) berdurasi 30 detik** untuk **YouTube Shorts, Instagram Reels, dan TikTok**. Naskah dirancang dengan **hook clickbait berbasis masalah nyata di lantai pabrik**, transisi cepat (*fast-cut*), sorotan fitur unggulan **Smart Search 1 Detik**, bukti pelacakan terpadu (*Alert Radar, Missing Audit, Order Process Flow*), serta **closing CTA** yang mengarahkan penonton menonton video demo lengkap (`06:25`) di channel YouTube.

Narasi disusun **bebas angka skala pabrik tetap (*enterprise-scalable*)** sehingga relevan untuk pabrik kecil hingga multi-lini skala besar, menggunakan **bahasa Indonesia teknis yang ringkas dan mudah dipahami** baik oleh engineer maupun manajemen operasional.

---

## Ringkasan Konsep & Spesifikasi Produksi (`9:16`)

| Parameter | Spesifikasi Video Short |
| --- | --- |
| **Platform Target** | YouTube Shorts (Utama), Instagram Reels, TikTok |
| **Durasi Total** | **00:31.33** (`30.43s` VO aktual `short-full-30s.mp3` + tail hold CTA = `940 frames @ 30fps`) |
| **Target Audiens** | Plant Manager, Floor Supervisor, Junior/Senior Engineer, IoT & MES Integrator |
| **Resolusi & Rasio** | `1080×1920` Vertikal (`9:16`) @ `30fps` (atau `60fps` untuk motion ekstra mulus) |
| **YouTube Shorts Safe Zone** | Margin atas `160px`, margin bawah `420px` (area judul & link Related Video), margin kanan `160px` (area tombol Like/Comment/Share) — seluruh *headline*, crop zoom dashboard, dan subtitle ditempatkan di **zona aman tengah** |
| **Gaya Visual** | Dark Industrial Blueprint Telemetry — Sky (`#38bdf8`), Emerald (`#10b981`), Amber (`#f59e0b`), Red (`#ef4444`), Purple (`#e879f9`); *fast-cut* 1–2 detik/shot + subtitle dinamis ukuran besar |

```mermaid
flowchart LR
    B1["Beat 1 (00:00-00:05) - Clickbait Hook: Troli Hilang dan Mesin Overtime"] --> B2["Beat 2 (00:05-00:11) - Reveal: Real-Time BLE Live Floor"]
    B2 --> B3["Beat 3 (00:11-00:18) - Hero: Smart Search 1 Detik Lintas Tab"]
    B3 --> B4["Beat 4 (00:18-00:24) - Proof: Alert Radar, Missing dan Order Flow"]
    B4 --> B5["Beat 5 (00:24-00:30) - Closing CTA: Tonton Full Demo di YouTube"]
```

---

## Panduan Generate & Save Audio ElevenLabs (Cara 2)

1. Buka ElevenLabs → masuk ke **Text to Speech**.
2. **Model Rekomendasi**: Pilih **`Eleven v3`** (atau **`Eleven v4`**) agar tag inline `[...]` dibaca sebagai arahan emosi/tone/jeda dan **tidak dilafalkan sebagai kata**. *(Jika memakai model lama `Multilingual v2` / `Flash v2.5`, hapus tag `[...]` atau ganti jeda dengan `<break time="0.35s" />`.)*
3. **Daftar Tag Profesional yang Dipakai**: `[dramatic tone]`, `[excited]`, `[cheerfully]`, `[calm]`, `[curious]`, dan `[pause]` *(tanpa tag tarikan napas)*.
4. **Pilih Salah Satu Opsi Simpan Audio** (simpan ke `short-video/vo/`):
   - **Opsi A — Per-Beat (`5 file` untuk kontrol timing & editing Remotion presisi)**:
     1. `short-01-hook.mp3`
     2. `short-02-reveal.mp3`
     3. `short-03-search.mp3`
     4. `short-04-trace.mp3`
     5. `short-05-closing.mp3`
   - **Opsi B — 1-Take Gabungan (`1 file` untuk ritme intonasi paling natural)**:
     - `short-full-30s.mp3` *(teks tersedia di bagian khusus di bawah)*.
5. **Ekstraksi Subtitle**: Hapus seluruh tag `[...]` saat generate caption layar (`text.replace(/\[[^\]]+\]\s*/g, '')`) agar subtitle tampil bersih dan sinkron.

---

## Naskah Detail Per Beat (`00:00 – 00:31.3` | Opsi B Aktif)

### Beat 1 — Clickbait Problem Hook (`00:00 – 00:05.9` | `f000–f176` | 12 Kata)
- **Tujuan**: Menghentikan scroll dalam 2 detik pertama lewat kontras masalah klasik di lantai produksi ("pabrik modern, tapi cari posisi troli masih jalan kaki").
- **On-Screen Hook Text** *(Font tebal high-contrast di zona aman atas-tengah)*:
  - `00:00 – 00:01.7`: **`PABRIK SUDAH MODERN...`**
  - `00:01.7 – 00:05.9`: **`CARI TROLI MASIH JALAN KAKI?!`** *(highlight aksen merah/amber)*
- **Visual, Framing & Zoom**:
  - **Ilustrasi Motion 3-Fase** di atas latar `LIVE FLOOR` yang diblur halus (`blur(8px)`):
    1. (`00:00–00:01.7`): Diagram pabrik modern dengan node stage bercahaya (`KNITTING`, `DYEING`, `FINISHING`) + garis aliran neon.
    2. (`00:01.7–00:03.6`): Radar pencarian menyapu grid lantai sementara kartu **`TR-???`** berkedip mencari posisi.
    3. (`00:03.6–00:05.9`): Jalur putus-putus berliku melintasi area produksi & gudang lengkap dengan animasi jejak pencarian (`WAKTU TERBUANG`).
- **SFX**: *Intro stinger* (`f000`) + *alert radar ping* (`f052`).
- **VO (`00:00 – 00:05.6`) — Segmen 1 di `short-full-30s.mp3`**:
  ```text
  [curious] Pabrik sudah modern... tapi cari posisi troli masih jalan kaki keliling lantai produksi?!
  ```

---

### Beat 2 — The Reveal: Real-Time BLE Live Floor (`00:05.9 – 00:11.9` | `f176–f358` | 14 Kata)
- **Tujuan**: Memperkenalkan solusi **Trolley Tracking Dashboard** berbasis BLE beacon dan langsung memperlihatkan kejelasan 4 status mesin dalam satu pandangan.
- **On-Screen Text**:
  - Headline: **`TROLLEY TRACKING DASHBOARD`**
  - Sub-pill: **`BLE BEACON • REAL-TIME`**
- **Visual, Framing & Zoom**:
  - Transisi *unblur* membuka tampilan **`LIVE FLOOR`** secara penuh (`Knitting → Dyeing → Finishing`).
  - *Fast Pan* menyorot kartu mesin dengan status warna (`Overtime` merah kedip pada `FIN-01`, `Standby` kuning kedip pada `DYE-02`) tanpa menyebut jumlah lini maupun mesin tetap.
- **SFX**: *Curious riser* (`f176`) + *zoom-in* (`f274`) + *hover tick* (`f318`).
- **VO (`00:06.1 – 00:11.6`) — Segmen 2 di `short-full-30s.mp3`**:
  ```text
  [excited] Pakai Trolley Tracking Dashboard berbasis BLE beacon — semua lini dan status mesin terpantau real-time!
  ```

---

### Beat 3 — Hero Feature: Smart Search 1 Detik Lintas Tab (`00:11.9 – 00:19.3` | `f358–f578` | 17 Kata)
- **Tujuan**: Menunjukkan fitur paling cepat yang langsung menjawab masalah Beat 1 — melacak aset apa pun tanpa jalan kaki atau scroll manual.
- **On-Screen Text**:
  - Headline: **`SMART SEARCH • LACAK 1 DETIK`**
  - Pill kategori: **`Trolley • Machine • Order`**
- **Visual, Framing & Zoom**:
  1. *Close-Up Zoom* ke `.search-box` (`Ctrl + K`) mengetik `TR-1` → dropdown rekomendasi muncul instan, lanjut ketik `FIN-01`.
  2. Eksekusi pencarian `FIN-01` → mesin target tersorot & kartu lain meredup.
  3. Cari `TR-113` → auto-scroll ke `DYE-01A` + popup **`TROLLEY IN QUEUE`** terbuka otomatis menyorot `#1 TR-113`.
  4. Cari `TR-501` → dashboard **otomatis berpindah tab** ke **`Trolley Storage`** (`BAY B-01`).
- **SFX**: *Keycap tap* + *hover tick* + *UI click* + *modal open* + *whoosh tab switch*.
- **VO (`00:12.1 – 00:19.0`) — Segmen 3 di `short-full-30s.mp3`**:
  ```text
  [cheerfully] Cari troli, mesin, atau order? Ketik di Smart Search — lokasi langsung tersorot, antrian terbuka, otomatis lintas tab!
  ```

---

### Beat 4 — Proof: Alert Radar, Missing Audit & Order Flow (`00:19.3 – 00:25.1` | `f578–f752` | 14 Kata)
- **Tujuan**: Memberi bukti cepat bahwa dashboard ini bukan sekadar peta posisi, tetapi sistem telemetry lengkap hingga audit riwayat order dan eskalasi barang hilang.
- **On-Screen Text**:
  - Pill berjalan sesuai cut: **`ALERT RADAR`** → **`MISSING AUDIT`** → **`ORDER PROCESS FLOW`**.
- **Visual, Framing & Zoom**:
  1. **Cut 1 (`f578–f628`)**: **Alert Ticker Banner** merah berjalan mulus sambil menampilkan popover Top-5 **`ACTIVE ALERTS`**.
  2. **Cut 2 (`f628–f668`)**: Kartu forensik **`Missing Trolley`** (`TR-108` + badge ungu **`OVERDUE`**).
  3. **Cut 3 (`f668–f752`)**: Satu klik pada baris **`ORD-083`** membuka modal **`ORDER PROCESS FLOW`** (`ORDER IN → KNITTING → DYEING → FINISHING`) + fokus ke node durasi hijau/merah.
- **SFX**: *Alert ping* + *whoosh* + *click-ui* + *modal open*.
- **VO (`00:19.5 – 00:24.8`) — Segmen 4 di `short-full-30s.mp3`**:
  ```text
  [calm] Lengkap dengan radar alarm, deteksi troli hilang, sampai alur proses order... cukup satu klik.
  ```

---

### Beat 5 — Closing CTA ke Video Lengkap di YouTube (`00:25.1 – 00:31.3` | `f752–f940` | 14 Kata)
- **Tujuan**: Menarik penonton yang ingin melihat detail fitur (KPI audit, sensor reader tooltip, storage zone, hingga `Mark Found`) agar langsung menekan video lengkap di channel YouTube.
- **On-Screen Text / End Card** *(Berada di atas margin bawah `420px`, tidak menabrak UI YouTube Shorts)*:
  - Kartu preview mockup thumbnail video utama bertuliskan **`FULL DEMO • ALL FEATURES (6 MENIT)`** dengan ikon tombol **Play YouTube** merah.
  - Headline CTA: **`TONTON VIDEO LENGKAPNYA DI CHANNEL YOUTUBE KAMI`**
  - Sub-teks + animasi panah lembut mengarah ke area tombol **Related Video** di bagian bawah layar Shorts: **`Subscribe & klik link video lengkap di bawah`**.
- **Visual, Framing & Zoom**:
  - *Recap LIVE FLOOR* (`f752–f812`) dengan 4 pill fitur → *fade transition* ke **End Card** (`f812–f940`) berlatar dark industrial blueprint dengan preview kartu video utama + animasi panah CTA.
  - *(Tidak ada teks atribusi pihak ketiga di layar End Card.)*
- **SFX**: *Whoosh* (`f752`) + *success chime* (`f818`).
- **VO (`00:25.2 – 00:30.1`) — Segmen 5 di `short-full-30s.mp3`**:
  ```text
  [excited] Penasaran lihat seluruh fiturnya secara detail? [cheerfully] Tonton video lengkapnya sekarang di channel YouTube kami!
  ```

---

## Blok VO Gabungan 1-Take (`short-full-30s.mp3` — Rekaman Aktif Opsi B)

Teks di bawah ini sudah disinkronkan persis dengan rekaman `short-video/vo/short-full-30s.mp3` (`30.43 detik`, **913 frames @ 30fps**):

```text
[curious] Pabrik sudah modern... tapi cari posisi troli masih jalan kaki keliling lantai produksi?! [pause] [excited] Pakai Trolley Tracking Dashboard berbasis BLE beacon — semua lini dan status mesin terpantau real-time! [pause] [cheerfully] Cari troli, mesin, atau order? Ketik di Smart Search — lokasi langsung tersorot, antrian terbuka, otomatis lintas tab! [pause] [calm] Lengkap dengan radar alarm, deteksi troli hilang, sampai alur proses order... cukup satu klik. [pause] [excited] Penasaran lihat seluruh fiturnya secara detail? [cheerfully] Tonton video lengkapnya sekarang di channel YouTube kami!
```

---

## 3 Alternatif Hook Clickbait (Untuk A/B Testing 3 Detik Pertama)

Jika ingin menguji hook berbeda untuk meningkatkan *retention* di 3 detik pertama, ganti **Beat 1 (`short-01-hook.mp3`)** dan teks headline pembukanya dengan salah satu variasi berikut:

| Variasi | Fokus Masalah | Teks On-Screen Hook (`00:00–00:05.9`) | Teks VO ElevenLabs |
| --- | --- | --- | --- |
| **Variasi B (Aktif di Opsi B)** | Cara manual vs automasi modern | **`PABRIK SUDAH MODERN, CARI TROLI MASIH JALAN KAKI?!`** | `[curious] Pabrik sudah modern... tapi cari posisi troli masih jalan kaki keliling lantai produksi?!` |
| **Variasi A (Draft Lama)** | Troli hilang & mesin overtime | **`KELILING PABRIK CARI 1 TROLI?! MESIN OVERTIME!`** | `[dramatic tone] Masih sering keliling pabrik cari troli hilang... sementara mesin sudah diam-diam overtime?!` |
| **Variasi C** | Rugi waktu & *downtime* tersembunyi | **`1 TROLI SALAH SLOT = 1 BATCH MANDET?!`** | `[dramatic tone] Satu troli salah masuk mesin... bikin satu batch produksi mandet tanpa ada yang sadar?!` |
| **Variasi D** | Komplain kualitas & lambatnya audit | **`KOMPLAIN BATCH! BERAPA JAM LACAK RIWAYATNYA?!`** | `[dramatic tone] Ada komplain batch produksi — butuh berapa jam buat lacak mesin dan troli yang membawanya?!` |

---

## Ringkasan Shot List, Timing & SFX Table (`short-full-30s.mp3`)

| Beat | Waktu | Frame (`@30fps`) | State Dashboard / Target Layar | Desain SFX | Sumber Audio |
| --- | --- | --- | --- | --- | --- |
| **1 — Hook** | `00:00 – 00:05.9` | `f000 – f176` | Ilustrasi 3-fase (Pabrik Modern → Radar Troli → Pencarian Jalan Kaki) di atas latar blur `LIVE FLOOR` | Intro stinger + alert radar ping | `short-full-30s.mp3` (Seg 1) |
| **2 — Reveal** | `00:05.9 – 00:11.9` | `f176 – f358` | Unblur `LIVE FLOOR` penuh (`Knitting → Dyeing → Finishing`) + pan status mesin (`FIN-01` Overtime, `DYE-02` Standby) | Curious riser + zoom-in + hover tick | `short-full-30s.mp3` (Seg 2) |
| **3 — Hero** | `00:11.9 – 00:19.3` | `f358 – f578` | Ketik `TR-1` & `FIN-01` di `.search-box` → sorot `FIN-01` → `TR-113` auto-open Queue → `TR-501` auto-switch ke `Trolley Storage` | Keycap tap + click UI + modal open + tab whoosh | `short-full-30s.mp3` (Seg 3) |
| **4 — Proof** | `00:19.3 – 00:25.1` | `f578 – f752` | Alert Ticker + popover `ACTIVE ALERTS` → kartu `TR-108` di `Missing Trolley` → modal `ORDER PROCESS FLOW` (`ORD-083`) + fokus node overtime | Alert ping + whoosh + click UI + modal open | `short-full-30s.mp3` (Seg 4) |
| **5 — Closing** | `00:25.1 – 00:31.3` | `f752 – f940` | Zoom out `LIVE FLOOR` + 4 pill recap → End Card mockup video lengkap + panah ke tombol Related Video YouTube | Whoosh + success chime | `short-full-30s.mp3` (Seg 5) |

---

## Paket Metadata Upload YouTube Shorts

- **3 Opsi Judul (< 70 Karakter)**:
  1. `Masih Keliling Pabrik Cari Troli? Lacak 1 Detik Pakai BLE Ini!` *(63 karakter)*
  2. `1 Detik Lacak Troli & Mesin Overtime di Pabrik Tanpa Jalan Kaki!` *(64 karakter)*
  3. `Dashboard Tracking Troli Pabrik Real-Time — Cari Aset Cuma 1 Detik!` *(66 karakter)*

- **Deskripsi Video (Siap Copy-Paste)**:
  ```text
  Masih keliling lantai produksi cuma buat cari posisi troli, atau baru sadar mesin sudah overtime?

  Tonton demo lengkap semua fitur Trolley Tracking Dashboard (Smart Search, Alert Radar, Order Process Flow, hingga Missing Audit) di video utama kami:
  ▶ Full Demo Video: [LINK_VIDEO_LENGKAP]

  Jangan lupa Subscribe [NAMA_CHANNEL] untuk update sistem IoT manufaktur & dashboard telemetry real-time lainnya!

  #SmartFactory #BLETracking #IoTManufacturing #ProductionDashboard #Shorts
  ```

- **Optimasi Fitur Related Video (Wajib di YouTube Studio)**:
  - Saat mengunggah ke YouTube Studio, isi kolom **Related Video** dengan **video demo lengkap (`06:25`)**. Tautan ini otomatis muncul di bagian bawah layar pemutar Shorts tepat di arah panah animasi pada **Beat 5 (`00:24–00:30`)**.

- **Contoh Pinned Comment**:
  ```text
  Mau lihat cara kerja Smart Search, popup riwayat bertumpuk, sampai audit forensik troli hilang secara lengkap? Klik link video panjang di layar atau di deskripsi! 👇
  ```

- **Tag / Hashtag**:
  `#SmartFactory #BLETracking #IoTManufacturing #ProductionDashboard #Shorts`

