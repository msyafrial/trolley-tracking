# Video Product Script — Trolley Tracking Dashboard

Dokumen ini berisi naskah produksi video (*scene-by-scene storyboard & technical voiceover script*) untuk mendemonstrasikan **seluruh fitur** pada **Trolley Tracking Dashboard**, dengan **hook pembuka di setiap scene**, **penonjolan fitur Smart Search dashboard utama**, cakupan penuh **17 popup/modal/overlay**, serta narasi **bebas angka skala tetap (*enterprise-scalable*)**.

Setiap segmen VO sudah dilengkapi **nama file `.mp3` deterministik** (untuk proses simpan manual Cara 2 dari ElevenLabs) serta **ElevenLabs Audio Tags** profesional (`[emotion]`, `[tone]`, `[pause]`) tanpa tag hembusan napas.

---

## Panduan Generate & Save Audio ElevenLabs (Cara 2)

1. Buka [elevenlabs.io](https://elevenlabs.io) → masuk ke **Text to Speech**.
2. **Model Rekomendasi**: Pilih **`Eleven v3`** (atau **`Eleven v4`**) agar seluruh tag inline `[...]` dibaca sebagai arahan emosi/tone/jeda dan **tidak dilafalkan sebagai kata**. *(Catatan: Jika memakai model lama `Multilingual v2` / `Flash v2.5`, hapus tag `[...]` atau ganti jeda dengan `<break time="0.5s" />`.)*
3. **Copy Teks dari Blok Kode**: Salin teks di dalam kotak setiap segmen **`File Audio: ...`** tanpa tambahan tanda kutip.
4. **Simpan Sesuai Nama File**: Klik **Download MP3** dan simpan ke satu folder audio (mis. `audio/`) memakai nama persis pada label masing-masing (**23 file**: `scene-01-hook.mp3` s.d. `scene-11-main.mp3` + `scene-12-closing.mp3`).
5. **Daftar Tag ElevenLabs yang Dipakai di Naskah**:
   - **Emosi & Tone**: `[curious]`, `[calm]`, `[excited]`, `[cheerfully]`, `[dramatic tone]`
   - **Jeda & Ritme**: `[pause]`, `[long pause]`, `[continues after a beat]`, `—`, `...`
6. **Sinkronisasi Subtitle**: Seluruh blok teks di bawah sudah diselaraskan kata per kata dengan isi rekaman `.mp3` di `video/vo/` (dan kode pada Scene 3 sudah memakai ejaan visual subtitle seperti `TR-1`, `ORD-08`, `TR-113`). Saat mengekstrak subtitle di Remotion, cukup hapus tag `[...]` inline (`text.replace(/\[[^\]]+\]\s*/g, '')`).

---

## Spesifikasi Produksi Video

| Parameter | Spesifikasi Demo |
| --- | --- |
| **Target Audiens** | Junior Engineer, IoT/BLE System Integrator, MES Developer, Floor Supervisor, Plant Manager |
| **Estimasi Durasi Total** | ± 06:00 – 06:25 menit (**12 Scene terstruktur**, **23 segmen VO**) |
| **Resolusi Rekaman** | Desktop `1400×860` (`@1080p` crisp scaling) |
| **Dataset Demo Layar** | `window.TROLLEY_INITIAL_DATA` (simulasi multi-lini; narasi *scale-agnostic* untuk pabrik kecil hingga skala besar) |
| **Fokus Unggulan** | **Visual + Verbal Hook**, **Smart Search Engine** (Scene 3 — Extended Spotlight), & **Multi-Layer Popup Telemetry** |
| **Gaya Visual** | Dark Industrial Blueprint Telemetry — callout Sky (`#38bdf8`), Emerald (`#10b981`), Amber (`#f59e0b`), Red (`#ef4444`), Purple (`#e879f9`) |

```mermaid
flowchart LR
    S1["Scene 1 🎬<br/>Hook & Floor Overview"] --> S2["Scene 2<br/>Unified KPI Bar"]
    S2 --> S3["Scene 3 ⭐<br/>Smart Search Spotlight"]
    S3 --> S4["Scene 4<br/>4 Machine States"]
    S4 --> S5["Scene 5<br/>Sensor Slot & Color Rules"]
    S5 --> S6["Scene 6<br/>Queue & Hover Tooltips"]
    S6 --> S7["Scene 7<br/>Alert Ticker & All Alerts"]
    S7 --> S8["Scene 8<br/>KPI Modals & Paginated History"]
    S8 --> S9["Scene 9<br/>Order Journey Flow"]
    S9 --> S10["Scene 10<br/>Trolley Storage View"]
    S10 --> S11["Scene 11<br/>Missing Audit"]
    S11 --> S12["Scene 12 🏁<br/>Closing & Recap"]
```

---

## Inventaris Lengkap Fitur Popup & Overlay (17 Komponen)

| # | Nama Popup / Overlay | Pemicu Interaksi | Tampil di Scene |
| --- | --- | --- | --- |
| 1 | **Search Autocomplete Dropdown** (Top 5 / `Not found`) | Mengetik pada kotak pencarian utama | **Scene 3** |
| 2 | **Trolley IN Queue Modal** (`TROLLEY IN QUEUE`) | Klik pill `QUE: N` atau auto-open saat search troli antrian (`TR-113`) | **Scene 3 & Scene 6** |
| 3 | **Trolley Telemetry Tooltip** (iBeacon & `Order ID`) | Hover ikon/pill troli (Floor, Queue Modal, Storage Bay, Missing Card) | **Scene 6 & Scene 10** |
| 4 | **Sensor Reader Tooltip** (`AR27`, `ETHERNET/WIFI`, IP) | Hover area bingkai slot `TROLLEY IN` / `TROLLEY OUT` (`READY` / `OFFLINE`) | **Scene 6** |
| 5 | **Alert Ticker Hover Popover** (`ACTIVE ALERTS` Top 5 / `SYSTEM STATUS`) | Hover pada Alert Ticker Banner di tengah toolbar | **Scene 7** |
| 6 | **Active System Alerts Modal** (`Active System Alerts (N)`) | Klik Alert Ticker Banner atau link `View All Alerts (N) →` | **Scene 7** |
| 7 | **Trolley Inventory Modal** (`All Trolleys (N)`) | Klik kartu KPI `TROLLEY` | **Scene 8** |
| 8 | **Stacked Trolley History Modal** (`TROLLEY HISTORY`, paginasi) | Klik baris troli di dalam `All Trolleys` (`#secondary-modal`) | **Scene 8** |
| 9 | **Production Machines Modal** (`All Machines (N)`) | Klik kartu KPI `MACHINE` | **Scene 8** |
| 10 | **Stacked Machine History Modal** (`MACHINE HISTORY`, paginasi) | Klik baris mesin di dalam `All Machines` (`#secondary-modal`) | **Scene 8** |
| 11 | **Sensor Readers Modal** (`All Sensors (N)`) | Klik kartu KPI `SENSOR` | **Scene 8** |
| 12 | **Stacked Sensor History Modal** (`SENSOR HISTORY`, `ONLINE/OFFLINE`) | Klik baris sensor di dalam `All Sensors` (`#secondary-modal`) | **Scene 8** |
| 13 | **Low Battery Nodes Modal** (`Low Battery (N)`) | Klik kartu KPI `LOW BATT` (klik baris langsung jump ke floor) | **Scene 8** |
| 14 | **Today Order Modal** (`Today Order (N)`) | Klik kartu KPI `TODAY ORDER` | **Scene 9** |
| 15 | **Stacked Order Process Flow Modal** (`ORDER PROCESS FLOW` + `PROCESS HISTORY`) | Klik baris order di dalam `Today Order` (`#secondary-modal`, termasuk node `STORAGE TRANSIT`) | **Scene 9** |
| 16 | **Missing Audit Log Modal** (`AUDIT LOG & INSPECTION`) | Klik tombol `View Audit Log` pada kartu Missing Trolley (`TR-108`) | **Scene 11** |
| 17 | **Toast Notification Banner** | Klik tombol `Mark Found & Reactivate / Clear Bay / Reset` | **Scene 11** |

---

## Scene 1 — Opening Hook & Arsitektur Lantai Produksi (`LIVE FLOOR`)
- **Perkiraan Waktu**: `00:00 – 00:35` (35 detik)
- **Hook Pembuka (`00:00 – 00:12`)**:
  - **Visual Hook**: *Fast 3-Shot Montage* (1 detik per cut): mesin `FIN-01` berkedip merah overtime → slot `TR-104` merah salah penempatan → badge merah tab `Missing Trolley` → *Zoom Out Smooth* membuka pandangan penuh lantai produksi (**`LIVE FLOOR`**).
  - **Verbal Hook — File Audio: `scene-01-hook.mp3`**:
    ```text
    [dramatic tone] Di sebuah pabrik dengan banyak lini, mesin paralel, dan ribuan pergerakan troli setiap hari — satu troli yang salah masuk slot, atau satu mesin yang diam-diam overtime... bisa menghambat satu batch produksi. [pause] [curious] Bagaimana tim Anda mendeteksinya secara real-time, sebelum terlambat?
    ```
- **Framing & Zoom Lanjutan (`00:12 – 00:35`)**:
  - *Slow Pan Vertikal* menyusuri lini produksi, lalu *Zoom In 145%* ke kolom tengah **Stage 2 (`DYEING MACHINES`)** pada `LINE 01` (`DYE-01A` & `DYE-01B`) dan `LINE 04` (`DYE-04A` s.d. `DYE-04E`).
  - *Zoom Out* kembali ke full view dengan highlight di 3 pill header stage.
- **Highlight Point**:
  1. Pill identitas zona kiri atas: `LIVE FLOOR / Production` (menampilkan total lini dan total mesin secara dinamis).
  2. Tiga pill kolom stage: `STAGE 1 : KNITTING MACHINES` (biru), `STAGE 2 : DYEING MACHINES` (ungu), `STAGE 3 : FINISHING MACHINES` (amber).
  3. Garis pemisah horizontal putus-putus pada `.stage-column--multi` yang menumpuk banyak mesin paralel dalam satu stage secara otomatis sesuai kebutuhan tiap lini pabrik.
- **Narasi Lanjutan — File Audio: `scene-01-main.mp3`**:
  ```text
  [calm] Ini adalah Trolley Tracking Dashboard — sistem monitoring berbasis BLE beacon yang memvisualisasikan seluruh aliran produksi secara horizontal, dari Stage 1 Knitting, Stage 2 Dyeing, hingga Stage 3 Finishing. [pause] [excited] Arsitekturnya fleksibel mengikuti skala pabrik Anda... mau satu mesin per stage, atau banyak mesin paralel yang berjalan bersamaan dalam satu lini — [cheerfully] semuanya tersusun rapi otomatis.
  ```

---

## Scene 2 — Unified Top KPI Bar (`Single Source of Truth`)
- **Perkiraan Waktu**: `00:35 – 01:00` (25 detik)
- **Hook (`00:35 – 00:42`)**:
  - **Visual Hook**: Transisi *split flash* cepat perpindahan 3 tab (`Production` | `Trolley Storage` | `Missing Trolley`) sambil mengunci highlight kotak hijau di strip KPI atas agar penonton melihat angkanya tidak goyah satu digit pun.
  - **Verbal Hook — File Audio: `scene-02-hook.mp3`**:
    ```text
    [curious] Pernah mengalami angka laporan di layar lantai produksi... tidak cocok dengan data di gudang?
    ```
- **Framing & Zoom**:
  - **00:35–00:50**: *Zoom In 160%* ke strip header atas yang memuat 5 kartu KPI (`TODAY ORDER`, `TROLLEY`, `MACHINE`, `SENSOR`, `LOW BATT`).
  - **00:50–01:00**: *Quick Tab Switch* (`Production` → `Trolley Storage` → `Missing Trolley` → kembali ke `Production`), menunjukkan seluruh angka KPI tetap identik lintas halaman.
- **Highlight Point**:
  1. `TODAY ORDER`: persentase & perbandingan `In Progress` vs `Done`.
  2. `TROLLEY`: perhitungan otomatis global `Used` (memiliki `Order ID`) vs `Unused` (tanpa `Order ID`).
  3. `MACHINE`: perbandingan `Active` vs `Inactive` di seluruh lini.
  4. `SENSOR`: total reader IN/OUT seluruh mesin (`Online` vs `Offline`).
  5. `LOW BATT`: total node troli dengan baterai kritis (`<= 20%`).
- **Narasi Lanjutan — File Audio: `scene-02-main.mp3`**:
  ```text
  [calm] Di dashboard ini, kelima kartu KPI utama dihitung otomatis dari satu sumber data global yang sinkron di semua tab. [pause] Saat Anda berpindah dari Production ke Trolley Storage maupun Missing Trolley... [cheerfully] seluruh angka selalu konsisten — dan setiap kartu dapat diklik langsung untuk membuka tabel audit detailnya.
  ```

---

## Scene 3 — ⭐ FEATURE SPOTLIGHT: Smart Search Dashboard Utama
- **Perkiraan Waktu**: `01:00 – 01:55` (55 detik — *Sorotan Fitur Utama*)
- **Hook Pembuka (`01:00 – 01:10`)**:
  - **Visual Hook**: Tampilan layar multi-lini yang sibuk → flash grafis **`Trolley • Machine • Order → Lacak dalam 1 Detik`** → *Zoom In 190%* ke `.search-box` di sisi kanan toolbar dengan overlay tombol **`Ctrl + K`**.
  - **Verbal Hook — File Audio: `scene-03-hook.mp3`**:
    ```text
    [dramatic tone] Bayangkan harus melacak satu troli yang terselip di antrian mesin... atau sudah berpindah ke gudang di antara puluhan hingga ribuan aset di lantai pabrik. [pause] [excited] Jangan scroll manual satu per satu — cukup tekan Control K!
    ```
- **Framing & Zoom Lanjutan**:
  - **01:10–01:22**: *Close-Up Live Typing #1 (Autocomplete, Subsequence & Typo Match — Trolley, Machine, Order)*:
    - Ketik **`TR-1`** → dropdown `.search-suggest-dropdown` terbuka mulus menampilkan 5 rekomendasi troli teratas (`TR-101`, `TR-104`, `TR-105`, `TR-106`, `TR-109` dengan badge `Trolley`).
    - Hapus lalu ketik **`DYE`** → muncul 5 rekomendasi mesin (`DYE-01A` s.d. `DYE-04A` dengan badge `Machine`); lalu ketik **`ORD-08`** → muncul 5 rekomendasi order (`ORD-080` s.d. `ORD-084` dengan badge `Order`).
    - Uji singkatan/fuzzy **`tr14`** (`TR-104`) atau **`d01`** (`DYE-01A/B`) untuk menyorot highlight karakter cocok (`.search-suggest-mark`), lalu ketik **`xyz999`** → tampil tepat **`Not found`** (`.search-suggest-empty`).
  - **01:22–01:32**: *Zoom Out Smooth + Focus Lock (Machine & Order Search)*:
    - Ketik **`FIN-01`** atau **`ORD-080`** lalu tekan **`Enter`** (atau klik tombol **`Search`**). Lantai produksi otomatis **scroll ke posisi tengah layar**, menyalakan animasi highlight pulse pada mesin/order tujuan, dan meredupkan kartu lain (`.is-search-dimmed`).
  - **01:32–01:44**: *Trolley Slot & Queue Auto-Popup Flow*:
    - Ketik **`TR-113`** → tekan `Enter`. Kamera mengikuti auto-scroll ke **`DYE-01A`**, lalu **popup `TROLLEY IN QUEUE • LINE 01` otomatis terbuka** dengan baris **`#1 TR-113` tersorot**.
    - Tekan **`Esc` #1** (popup antrian menutup), lalu tekan **`Esc` #2** (query search dibersihkan & seluruh lantai kembali terang normal).
  - **01:44–01:55**: *Cross-Tab Trolley Search (`Production` → `Storage` & `Missing`)*:
    - Dari tab **`Production`**, ketik **`TR-501`** → klik item di dropdown rekomendasi (atau tekan `Enter`). Dashboard **otomatis berpindah ke tab `Trolley Storage`**, menggulir ke posisi troli, dan menyalakan highlight pulse. Uji singkat **`TR-108`** yang langsung melompat ke tab **`Missing Trolley`**.
- **Highlight Point**:
  1. Konsistensi UI penuh di semua tab: posisi dan ukuran search bar tetap seragam.
  2. **5 Rekomendasi Terdekat + Fuzzy Match (Fokus: Trolley, Machine, Order)**: mendukung exact match, prefix (`TR-1`, `DYE`, `ORD-08`), substring, singkatan rapat (`tr14` → `TR-104`, `d01` → `DYE-01A/B`), typo 1-huruf, keyword kategori (`trolley`, `machine`, `order`), dan fallback **`Not found`**.
  3. **Eksekusi Terkendali**: layar tidak bergeser acak setiap ketikan — pencarian baru mengunci saat klik rekomendasi, tombol **`Search`**, atau tombol **`Enter`**.
  4. **Isolasi Visual & Cross-Tab**: `.is-search-dimmed` meredupkan noise sekitar, auto-switch tab (`Production` ↔ `Trolley Storage` ↔ `Missing Trolley`), auto-scroll ke target, dan auto-buka **Queue Modal** saat mencari troli antrian (`TR-113`).
  5. **Navigasi Keyboard Cepat**: `ArrowUp` / `ArrowDown` pilih item dropdown, `Ctrl+K` fokus cepat, dan **2-step `Esc`** (`Esc` #1 tutup popup/dropdown → `Esc` #2 reset search).
- **Narasi Lanjutan — File Audio: `scene-03-main.mp3`**:
  ```text
  [cheerfully] Smart Search utama ini selalu siap di posisi yang sama di semua tab. [pause] Begitu Anda mengetik kode troli seperti TR-1, mesin seperti DYE, atau order seperti ORD-08... dropdown langsung menyajikan maksimal lima rekomendasi terdekat dengan highlight karakter cocok — bahkan tetap akurat saat ada typo satu huruf atau singkatan kode seperti TR14. [continues after a beat] Jika tidak ada data cocok, tampil label Not found. [calm] Pencarian juga tidak akan melompat acak saat mengetik; pencarian baru berjalan saat Anda klik saran, tekan tombol Search, atau Enter — lalu otomatis menyorot target dan meredupkan kartu lainnya. [excited] Menariknya lagi... jika troli sedang mengantri seperti TR-113, sistem langsung menuju mesin terkait dan membuka popup antriannya! [pause] Dan jika troli berada di gudang atau daftar missing, dashboard otomatis berpindah tab ke lokasi target. Cukup tekan Escape pertama untuk tutup popup, [calm] dan Escape kedua untuk reset pencarian.
  ```

---

## Scene 4 — 4 Status Visual Kartu Mesin & Metrik Order
- **Perkiraan Waktu**: `01:55 – 02:25` (30 detik)
- **Hook (`01:55 – 02:02`)**:
  - **Visual Hook**: *4-Grid Split Zoom* memperlihatkan 4 kartu mesin berdampingan (`KNT-01` hijau, `DYE-02` kedip kuning, `DYE-03` abu-abu, `FIN-01` kedip merah) dengan badge label kecil di sudut masing-masing.
  - **Verbal Hook — File Audio: `scene-04-hook.mp3`**:
    ```text
    [curious] Tanpa perlu membuka halaman detail satu per satu, bagaimana cara langsung membedakan mesin yang sedang standby, nonaktif, dan yang diam-diam sudah overtime?
    ```
- **Framing & Zoom**:
  - **02:02–02:08**: *Zoom In 185%* ke `KNT-01` (`Running Normal`).
  - **02:08–02:13**: *Focus Shift* ke `DYE-02` (`Standby / Loading`).
  - **02:13–02:18**: *Scroll & Zoom* ke `DYE-03` (`Inactive`).
  - **02:18–02:25**: *Zoom In 185%* ke `FIN-01` (`Overtime / Error`).
- **Highlight Point**:
  1. **`Running Normal`**: Outline hijau solid tanpa kedip + LED hijau; metrik `ORDER ID`, `TARGET`, dan `TIMER`.
  2. **`Standby / Loading`**: Outline berkedip kuning + LED amber **tanpa mengubah warna tema stage** (`IDLE 00:14`).
  3. **`Inactive`**: Seluruh kartu berwarna abu-abu nonaktif (`Off / Idle`, `ORDER ID: -`, LED abu-abu).
  4. **`Overtime / Error`**: Outline berkedip merah, timer melewati target, progress bar merah penuh (`100%`), dan troli `TROLLEY OUT` otomatis berwarna kuning.
- **Narasi Lanjutan — File Audio: `scene-04-main.mp3`**:
  ```text
  [calm] Setiap kartu mesin memakai empat kode visual yang langsung terbaca dari jauh. [pause] Running memakai outline hijau solid; Standby berkedip kuning tanpa menghilangkan warna stage-nya; Inactive tampil abu-abu seluruhnya; [dramatic tone] dan begitu timer melampaui target, outline mesin langsung berkedip merah, progress bar berubah merah, serta troli di slot OUT otomatis berwarna kuning agar segera diambil.
  ```

---

## Scene 5 — Status Sensor Slot, Ikon `EMPTY` vs Terisi & Aturan Warna Troli
- **Perkiraan Waktu**: `02:25 – 02:55` (30 detik)
- **Hook (`02:25 – 02:32`)**:
  - **Visual Hook**: *Side-by-Side Macro Zoom 220%* menyorot teks `READY` hijau, `OFFLINE` merah, dan ikon arsiran `EMPTY` pada `TR-105` dalam satu bingkai.
  - **Verbal Hook — File Audio: `scene-05-hook.mp3`**:
    ```text
    [curious] Kadang operator bingung — slot terlihat kosong karena tidak ada troli, sensor reader-nya mati, atau trolinya memang kosong tanpa muatan?
    ```
- **Framing & Zoom**:
  - **02:32–02:40**: *Close-Up Zoom 220%* perbandingan `FIN-01 IN` (`READY` hijau) vs `DYE-02 OUT` (`OFFLINE` merah).
  - **02:40–02:48**: *Zoom Pan* ke `DYE-01A OUT` (`TR-105` ikon `EMPTY`) vs `KNT-01 IN` (`TR-101` bermuatan).
  - **02:48–02:55**: *Zoom Out* menunjukkan kontras 3 warna troli (`TR-101` hijau, `TR-109` kuning, `TR-104` merah).
- **Highlight Point**:
  1. Slot **Sensor Online Kosong** (`READY`): outline hijau + ikon garis putus-putus.
  2. Slot **Sensor Offline** (`OFFLINE`): outline merah + tint merah gelap.
  3. **Troli Kosong vs Bermuatan**: troli tanpa muatan (`TR-105`) tetap memakai outline slot online hijau, namun simbolnya berganti ke ikon arsiran bertanda `EMPTY`.
  4. **Aturan Warna**: Hijau = normal, Kuning = hanya saat transit menuju mesin (`En route`) atau `TROLLEY OUT` mesin overtime, Merah = salah slot/antrian atau kondisi kritis.
- **Narasi Lanjutan — File Audio: `scene-05-main.mp3`**:
  ```text
  [calm] Dashboard ini memisahkannya secara tegas. Sensor online tanpa troli bertuliskan READY berbingkai hijau, sedangkan reader terputus menyala merah bertuliskan OFFLINE. [pause] Saat troli kosong masuk slot, simbolnya memakai ikon arsiran EMPTY — jadi status sensornya tetap terbaca. [continues after a beat] Pewarnaan troli pun konsisten: hijau berarti normal, kuning khusus di penyimpanan untuk transit menuju mesin atau berada di slot OUT mesin overtime, sedangkan merah menandakan error atau kondisi kritis.
  ```

---

## Scene 6 — Antrian Mesin (`QUE: N`) & Dual Hover Telemetry Tooltips
- **Perkiraan Waktu**: `02:55 – 03:30` (35 detik)
- **Hook (`02:55 – 03:02`)**:
  - **Visual Hook**: *Close-Up Cursor Snap* pada `TR-104` yang berkedip ring merah, memunculkan pop-over tooltip lengkap hanya dalam 1 gerakan hover tanpa satu klik pun.
  - **Verbal Hook — File Audio: `scene-06-hook.mp3`**:
    ```text
    [curious] Butuh mengecek IP address sensor reader atau alasan kenapa sebuah troli berstatus merah, tanpa berpindah dari tampilan dashboard utama?
    ```
- **Framing & Zoom**:
  - **03:02–03:11**: *Zoom In 200%* pada slot `TROLLEY IN` mesin `DYE-01A`. Kursor diarahkan ke **area luar bingkai slot** memunculkan **Sensor Tooltip**.
  - **03:11–03:20**: Kursor berpindah ke **ikon / pill `TR-104`** memunculkan **Trolley Tooltip**.
  - **03:20–03:30**: Kursor mengklik badge pill **`QUE: 3`** membuka popup **`TROLLEY IN QUEUE • LINE 01`**, lalu **hover ke baris troli di dalam popup antrian** (`TR-113`) menunjukkan tooltip tetap aktif di dalam modal.
- **Highlight Point**:
  1. **Sensor Reader Tooltip**: `Sensor ID` 8-digit hex, `Model` (`AR27`), `Connection` (`ETHERNET` / `WIFI`), `IP`, `Firmware`, dan `Last Connected`.
  2. **Trolley Telemetry Tooltip**: `Major / Minor`, `Remaining Battery`, `Status` error utuh tanpa terpotong, `Order ID`, `Load`, dan `Last Detect`.
  3. **Queue Modal (`openQueueModal`)**: ringkasan `TOTAL QUEUED`, `SENSOR IN`, `OPERATOR`, daftar troli berurutan lengkap `Order ID` + waktu tunggu, hover tooltip per item, serta pengecualian otomatis troli yang sudah berada di dalam slot.
- **Narasi Lanjutan — File Audio: `scene-06-main.mp3`**:
  ```text
  [cheerfully] Cukup arahkan kursor. Hover di bingkai luar slot langsung memunculkan spesifikasi hardware sensor AR27 — dari Sensor ID delapan digit hex, koneksi Ethernet atau Wi-Fi, IP address, sampai versi firmware. [pause] Geser sedikit ke ikon troli untuk membaca data BLE beacon seperti Major Minor, baterai, alasan error lengkap tanpa terpotong, Order ID, muatan, hingga Last Detect. [excited] Klik badge antrian QUE untuk membuka daftar seluruh troli yang menunggu beserta tooltip di tiap barisnya.
  ```

---

## Scene 7 — Alert Ticker Banner, Hover Top-5 Popover & Active System Alerts
- **Perkiraan Waktu**: `03:30 – 04:00` (30 detik)
- **Hook (`03:30 – 03:37`)**:
  - **Visual Hook**: *Zoom Snap* ke pita merah Alert Ticker Banner yang terus bergerak mulus di tengah layar sementara kursor melintas memunculkan daftar popover prioritas.
  - **Verbal Hook — File Audio: `scene-07-hook.mp3`**:
    ```text
    [dramatic tone] Saat banyak lini berjalan bersamaan, risiko terbesar bukan kekurangan data... [pause] melainkan telat sadar ketika ada satu titik mengalami gangguan.
    ```
- **Framing & Zoom**:
  - **03:37–03:43**: *Zoom In 175%* ke **Alert Ticker Banner** merah di tengah toolbar.
  - **03:43–03:49**: **Hover** di atas banner → running text tetap berjalan mulus tanpa berhenti sambil memunculkan popover **`ACTIVE ALERTS`** (Top 5 prioritas). Klik satu item alert → layar melompat & pulse ke target.
  - **03:49–03:55**: Klik link **`View All Alerts →`** (atau klik langsung banner) membuka modal **`Active System Alerts`**, uji filter kategori & paginasi.
  - **03:55–04:00**: Demo state sehat (`setAlertBannerOverride([])`) → banner berubah hijau **`All systems normal`** (popover `SYSTEM STATUS • 0 Alerts`).
- **Highlight Point**:
  1. *Running text* konstan tanpa jeda saat di-hover.
  2. Popover **`ACTIVE ALERTS`** (Top 5) + tombol footer **`View All Alerts (N) →`**.
  3. Modal **`Active System Alerts`**: 6 filter (`All`, `Over Target`, `Wrong Slot`, `Sensor Offline`, `Missing`, `Low Batt`), search internal, dan paginasi `10 / 20 / 50`.
  4. State normal hijau **`All systems normal`**.
- **Narasi Lanjutan — File Audio: `scene-07-main.mp3`**:
  ```text
  [calm] Alert Ticker Banner di tengah toolbar berperan sebagai radar alarm real-time. Ketika ada gangguan, ticker merah memutar seluruh alert secara kontinu — dan tetap berjalan mulus saat di-hover sambil menampilkan lima alert prioritas teratas. [excited] Klik satu alert di popover untuk melompat langsung ke sumber masalah, atau klik View All Alerts untuk audit semua gangguan yang terjadi. [pause] [cheerfully] Sebaliknya saat seluruh lini sehat, banner otomatis berubah hijau bertuliskan All systems normal.
  ```

---

## Scene 8 — Seluruh Popup KPI (`TROLLEY`, `MACHINE`, `SENSOR`, `LOW BATT`) & Stacked History Modals
- **Perkiraan Waktu**: `04:00 – 04:40` (40 detik)
- **Hook (`04:00 – 04:07`)**:
  - **Visual Hook**: Animasi *layer depth* memperlihatkan `#secondary-modal` meluncur mulus di depan `#detail-modal` yang tetap tampak utuh di belakang lapisan blur.
  - **Verbal Hook — File Audio: `scene-08-hook.mp3`**:
    ```text
    [calm] Saat menganalisis banyak aset, menutup-buka popup utama berulang kali hanya membuang waktu. [cheerfully] Di sini tidak — setiap popup riwayat terbuka bertumpuk tanpa memutus konteks tabel induknya.
    ```
- **Framing & Zoom**:
  - **04:07–04:17**: Klik KPI **`TROLLEY`** → modal terpusat **`All Trolleys`** (filter `All / Used / Unused`). Klik baris **`TR-101`** → **`#secondary-modal`** **`TROLLEY HISTORY`** muncul **di atas modal induk**.
  - **04:17–04:25**: Klik KPI **`MACHINE`** → **`All Machines`** (kolom chip `IN / OUT / QUE`). Klik **`FIN-01`** → **`MACHINE HISTORY`** (filter & paginasi).
  - **04:25–04:33**: Klik KPI **`SENSOR`** → **`All Sensors`**. Klik **`4C80F219`** → **`SENSOR HISTORY`** (log riwayat transisi `ONLINE` & `OFFLINE` lengkap durasi & IP).
  - **04:33–04:40**: Klik KPI **`LOW BATT`** → **`Low Battery`** (filter `<= 10%` / `11-20%`), klik baris **`TR-602`** untuk menunjukkan aksi **langsung melompat ke bay/posisi troli di lantai (`BAY C-02`)**.
- **Highlight Point**:
  1. Modal terpusat dengan animasi masuk/keluar halus (`.is-open` / `.is-closing`).
  2. **Arsitektur Stacked Modal (`#detail-modal` + `#secondary-modal`)**: menutup popup riwayat (`Close` / `Esc`) langsung kembali ke tabel daftar KPI tanpa kehilangan filter.
  3. **Paginasi DOM ketat** (`10 / 20 / 50 / page`) menjaga performa tetap ringan meskipun riwayat aset sangat panjang, plus tombol **`Locate on Floor`**.
  4. Perilaku khusus popup **`LOW BATT`**: klik baris langsung mengarahkan teknisi ke lokasi fisik troli untuk penggantian baterai cepat.
- **Narasi Lanjutan — File Audio: `scene-08-main.mp3`**:
  ```text
  [calm] Dari header KPI, Anda bisa membuka empat tabel audit terpusat. TROLLEY mengklasifikasikan armada Used dan Unused; MACHINE memantau status mesin beserta slot dan antriannya; dan SENSOR mengecek status seluruh reader AR27. [pause] Klik baris mana pun — mulai dari jejak troli, siklus mesin, hingga riwayat ONLINE OFFLINE sensor — maka popup riwayat muncul bertumpuk di atas tabel induk tanpa menutupnya, lengkap dengan paginasi sepuluh hingga lima puluh baris agar tetap ringan di pabrik skala besar. [continues after a beat] Sedangkan di daftar LOW BATT, klik satu baris langsung melompat ke lokasi fisik troli agar teknisi segera mengganti baterainya.
  ```

---

## Scene 9 — Popup `TODAY ORDER`, Stacked `ORDER PROCESS FLOW` & `PROCESS HISTORY`
- **Perkiraan Waktu**: `04:40 – 05:15` (35 detik)
- **Hook (`04:40 – 04:47`)**:
  - **Visual Hook**: Satu klik pada baris `ORD-083` langsung membentangkan 5 kartu proses horizontal (`ORDER IN` → `KNITTING` → `DYEING` → `FINISHING` → `OUTPUT`) dengan highlight merah menyala di tahap over-target.
  - **Verbal Hook — File Audio: `scene-09-hook.mp3`**:
    ```text
    [dramatic tone] Jika suatu saat muncul komplain kualitas pada satu batch produksi, [curious] berapa lama tim Anda menelusuri mesin mana saja yang dilaluinya dan troli mana yang membawanya dari hulu ke hilir?
    ```
- **Framing & Zoom**:
  - **04:47–04:54**: Klik KPI **`TODAY ORDER`** → tabel **`Today Order`** (filter `All / In Progress / Done`, kolom `Material` + **`Color` swatch**).
  - **04:54–05:06**: Klik baris **`ORD-083`** → modal bertumpuk **`ORDER PROCESS FLOW`** (`ORD-083 • Cotton 30s`). *Pan Horizontal* melintasi diagram node: `ORDER IN` → `STAGE 1 • KNITTING (KNT-01)` → `STAGE 2 • DYEING (DYE-01A • Teal #06)` → `STAGE 3 • FINISHING (FIN-01 • OVER TARGET)` → `OUTPUT`.
  - **05:06–05:15**: *Scroll Down* ke panel **`PROCESS HISTORY`**, lalu *Quick Cut* menampilkan **`ORD-113`** (menyisipkan node perantara **`STORAGE TRANSIT`**) dan order selesai **`ORD-079`** (`DONE`) dengan troli masuk-keluar yang sinkron dengan log.
- **Highlight Point**:
  1. Summary strip: `ORDER ID`, `STATUS`, `LINE`, `MATERIAL`, `COLOR`, `STARTED`, `TOTAL PROGRESS`.
  2. Grid timing presisi (`IN`, `OUT`, `DURATION` hijau/merah), progress bar tersinkron langsung dengan mesin, chip troli 2 baris rapi (`SLOT IN` di baris atas, `SLOT OUT` di baris bawah), dan node **`STORAGE TRANSIT`** saat order sedang antri di buffer gudang.
  3. Panel **`PROCESS HISTORY`** dengan event terbaru di paling atas yang disorot warna sesuai tingkat keparahan, tombol **`Locate on Floor`**, dan **`Close`**.
- **Narasi Lanjutan — File Audio: `scene-09-main.mp3`**:
  ```text
  [cheerfully] Cukup satu klik lewat Today Order. Setiap order punya swatch warna kain, dan saat diklik langsung membuka diagram Order Process Flow dari Order IN sampai Output. [pause] Tiap stage mencatat tanggal dan jam masuk keluar, durasi hijau jika sesuai target atau merah jika overtime, serta daftar troli di slot IN dan OUT yang tetap tersimpan meski tahapannya sudah lewat — termasuk saat antri di Storage Transit gudang. [calm] Di bagian bawah, Process History mengurutkan seluruh riwayat aktivitas dengan kejadian terbaru disorot di baris teratas.
  ```

---

## Scene 10 — Trolley Storage View (`Zones, Capacity Sidebar, Filters & Bay Carousel`)
- **Perkiraan Waktu**: `05:15 – 05:35` (20 detik)
- **Hook (`05:15 – 05:20`)**:
  - **Visual Hook**: Sorotan bergantian pada badge oranye `HIGH LOAD` di `STORAGE B` dan badge merah `LOW BATT` di `STORAGE C` (`TR-602`).
  - **Verbal Hook — File Audio: `scene-10-hook.mp3`**:
    ```text
    [curious] Bagaimana memastikan area penyangga gudang tidak penuh sesak... dan troli dengan baterai kritis tidak lolos ke jalur produksi?
    ```
- **Framing & Zoom**:
  - **05:20–05:28**: Klik tab **`Trolley Storage`** → *Wide Shot* zona gudang (`STORAGE A`, `STORAGE B`, `STORAGE C`), lalu *Zoom In 160%* ke sidebar kapasitas dan filter pill di subbar.
  - **05:28–05:35**: Klik panah carousel kanan pada **`STORAGE B`**, lalu hover ke bay transit **`TR-501`** dan bay low battery **`TR-602`** menampilkan tooltip troli.
- **Highlight Point**:
  1. Subbar filter status: `All`, `Ready`, `Transit`, `Empty Bay`, `Low Batt`.
  2. Sidebar kapasitas zona: status `NORMAL`, `HIGH LOAD`, hingga peringatan `LOW BATT` per area.
  3. Empat status bay card: hijau kosong `EMPTY` (`Ready`), kuning transit bermuatan, bay kosong (`AVAILABLE`), dan merah baterai kritis (`Replace Battery`).
- **Narasi Lanjutan — File Audio: `scene-10-main.mp3`**:
  ```text
  [calm] Tab Trolley Storage memantau tingkat keterisian tiap zona gudang secara real-time, lengkap dengan peringatan kepadatan tinggi dan jumlah troli low battery. [pause] Dengan filter cepat serta carousel horizontal untuk puluhan bay per area, operator langsung bisa membedakan troli kosong siap pakai, troli bermuatan yang bersiap transit, bay kosong tersedia, maupun unit yang wajib ganti baterai.
  ```

---

## Scene 11 — Missing Trolley & Forensic Audit Popup
- **Perkiraan Waktu**: `05:35 – 06:03` (28 detik)
- **Hook (`05:35 – 05:43`)**:
  - **Visual Hook**: Fokus pada pill ungu berkilau `OVERDUE • 3D 4H` (`TR-108`) dan indikator baterai merah `4% (2.12 V • Depleted)` (`TR-205`).
  - **Verbal Hook — File Audio: `scene-11-hook.mp3`**:
    ```text
    [dramatic tone] Satu troli tiba-tiba hilang sinyal di tengah shift. [curious] Sejak kapan hilangnya, di gateway mana terakhir terbaca, dan apakah hanya habis baterai atau keluar dari area pabrik?
    ```
- **Framing & Zoom**:
  - **05:43–05:50**: Klik tab **`Missing Trolley`** → *Zoom In 150%* ke kartu **`TR-108`** dan teks `Overdue Escalation: > 24 Hours (Suspended from Active Pool)`.
  - **05:50–05:56**: Klik tombol **`View Audit Log`** pada `TR-108` membuka **Popup `AUDIT LOG & INSPECTION`**, lalu klik **`Close`**.
  - **05:56–06:03**: Tunjukkan **`TR-404`** (ikon `EMPTY`, `LOST • 24M`) → klik **`Locate Bay A-04 in Storage`**; lalu kembali dan klik **`Mark Found & Reactivate`** pada **`TR-108`** memicu **Toast Notification Banner** (`TR-108 marked as found and restored to active pool.`) dan melihat badge merah tab berkurang menjadi `2`.
- **Highlight Point**:
  1. Filter eskalasi: `All`, `> 24 Hours`, `Loaded`, `Empty Load`, `From Storage`.
  2. Kartu 4-panel forensik (`LAST POSITION` + RSSI, `LAST DETECTED`, `LAST BATTERY / BEACON BATTERY`, dan `LOAD & ACTIONS`).
  3. Popup **`AUDIT LOG & INSPECTION`** + **Toast Notification** saat pemulihan ke active pool.
- **Narasi Lanjutan — File Audio: `scene-11-main.mp3`**:
  ```text
  [calm] Begitu sinyal terputus, troli otomatis dipisahkan ke tab Missing Trolley dengan badge penghitung merah. Tiap kasus menyajikan empat panel forensik: gateway dan RSSI terakhir, stempel waktu hilang beserta eskalasi ungu otomatis bila melewati dua puluh empat jam, kondisi baterai terakhir, hingga popup Audit Log untuk investigasi fisik. Teknisi bisa melacak bay terakhir di Storage atau menekan Mark Found agar unit dipulihkan kembali ke pool aktif.
  ```

---

## Scene 12 — Closing, Recap Nilai Produk & End Screen
- **Perkiraan Waktu**: `06:03 – 06:25` (22 detik)
- **Framing & Zoom**:
  - **06:03–06:12**: *Fast 4-Pillar Recap Montage* (2 detik per cut dengan overlay pill judul singkat):
    1. **`LIVE FLOOR` Multi-Lini** & 4 Status Mesin (`Running`, `Standby`, `Inactive`, `Overtime`)
    2. **Smart Search (`Ctrl+K`)** melompat lintas tab & membuka antrian otomatis
    3. **Alert Ticker & `ORDER PROCESS FLOW`** (`ORDER IN → OUTPUT` + `PROCESS HISTORY`)
    4. **`Trolley Storage` & `Missing Trolley`** (kapasitas bay & audit forensik)
  - **06:12–06:19**: *Zoom Out Smooth* memperlihatkan keseluruhan **`LIVE FLOOR` Production**, lalu transisi fade halus ke latar grid blueprint gelap.
  - **06:19–06:25**: **End Screen / Title Card Penutup**: Tampilkan logo & nama **`Trolley Tracking Dashboard`**, tagline *"Real-Time Floor Visibility, Smart Search & Asset Telemetry"*, serta slot **Call-to-Action / Kontak Demo Klien**. *(Catatan: Jika hasil video uji coba memakai ElevenLabs Free Tier dan dibagikan non-komersial, sertakan atribusi `elevenlabs.io` pada footer End Screen/deskripsi.)*
- **Highlight Point**:
  1. Rekap visual terstruktur merangkum keseluruhan ekosistem fitur dashboard tanpa batasan angka skala pabrik.
  2. Penutup bersih dengan Title Card bermerek & CTA untuk presentasi ke calon klien atau onboarding engineer.
- **Narasi Closing — File Audio: `scene-12-closing.mp3`**:
  ```text
  [calm] Mulai dari visibilitas produksi secara real-time, pelacakan instan lewat Smart Search, radar alarm terpusat, hingga riwayat bertumpuk per order, mesin, sensor, dan troli — [pause] semuanya terintegrasi di satu dashboard yang fleksibel mengikuti skala pabrik Anda. [cheerfully] Dengan Trolley Tracking Dashboard, setiap pergerakan aset tercatat presisi dan tim operasional bisa mengambil keputusan jauh lebih cepat. [pause] Tertarik menerapkannya di lini produksi Anda? Hubungi tim kami untuk sesi demo langsung.
  ```

---

## Checklist Aset & Urutan Pengambilan Gambar (Shot List Summary)

| No | Target State / Aksi Perekaman | File Audio Terkait | Scene |
| --- | --- | --- | --- |
| 1 | Montage flash (`FIN-01` → `TR-104` → `Missing Trolley`) → `TrolleyDashboard.reset()` (`1400×860`) + switch ke `Storage` & `Missing` | `scene-01-hook.mp3`, `scene-01-main.mp3`, `scene-02-hook.mp3`, `scene-02-main.mp3` | Scene 1 – 2 |
| 2 | Tekan `Ctrl+K`, ketik `TR-1` → `DYE` → `ORD-08` → `tr14` → `xyz999` (`Not found`) → search `FIN-01` / `ORD-080` → search `TR-113` (`Enter`, auto-open Queue) → `Esc` 2× → search `TR-501` & `TR-108` (cross-tab) | `scene-03-hook.mp3`, `scene-03-main.mp3` | **Scene 3 ⭐** |
| 3 | Zoom `KNT-01`, `DYE-02`, `DYE-03`, `FIN-01`, slot `FIN-01 IN` (`READY`), `DYE-02 OUT` (`OFFLINE`), dan `DYE-01A OUT` (`TR-105 EMPTY`) | `scene-04-hook.mp3`, `scene-04-main.mp3`, `scene-05-hook.mp3`, `scene-05-main.mp3` | Scene 4 – 5 |
| 4 | Hover bingkai `L1-M2 IN` (`4C80F219`), hover `TR-104`, klik pill `QUE: 3`, hover baris `TR-113` di popup | `scene-06-hook.mp3`, `scene-06-main.mp3` | Scene 6 |
| 5 | Hover `alert-ticker-card`, klik item alert, klik `View All Alerts`, lalu uji `setAlertBannerOverride([])` → `null` | `scene-07-hook.mp3`, `scene-07-main.mp3` | Scene 7 |
| 6 | Klik `#kpi-card-trolley` → `TR-101`; `#kpi-card-machine` → `FIN-01`; `#kpi-card-sensor` → `4C80F219`; `#kpi-card-battery` → klik baris `TR-602` | `scene-08-hook.mp3`, `scene-08-main.mp3` | Scene 8 |
| 7 | Klik `#kpi-card-order` → klik `ORD-083` (`PROCESS HISTORY`), lalu intip `ORD-113` (`STORAGE TRANSIT`) & `ORD-079` (`DONE`) | `scene-09-hook.mp3`, `scene-09-main.mp3` | Scene 9 |
| 8 | Tab `Trolley Storage`: filter subbar, geser carousel kanan `STORAGE B`, hover `TR-501` & `TR-602` | `scene-10-hook.mp3`, `scene-10-main.mp3` | Scene 10 |
| 9 | Tab `Missing Trolley`: klik `View Audit Log` (`TR-108`), klik `Locate Bay A-04 in Storage` (`TR-404`), klik `Mark Found & Reactivate` (toast) | `scene-11-hook.mp3`, `scene-11-main.mp3` | Scene 11 |
| 10 | 4-pillar recap montage → Zoom out `LIVE FLOOR` → End Screen / Title Card & CTA | `scene-12-closing.mp3` | Scene 12 |
