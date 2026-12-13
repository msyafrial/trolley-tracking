# Trolley Tracking Dashboard — Design System

Dokumen ini menjadi acuan token visual, struktur komponen, responsivitas, serta API kontrol JavaScript (`window.TrolleyDashboard`) yang diturunkan langsung dari SVG referensi `produksi.svg`, `storage.svg`, dan `missing.svg`.

---

## 1. Color Tokens (`:root` di `css/styles.css`)

| Kategori | Token | Nilai | Penggunaan |
| --- | --- | --- | --- |
| Surface | `--bg-canvas` | `#0b1120` | Latar belakang utama, slot troli, card mesin, subcard missing |
| Surface | `--bg-surface` | `#0f172a` | Header atas (`106px`), toolbar navigasi, tombol panah carousel |
| Surface | `--bg-card` | `#131c31` | Kartu KPI, sidebar line/storage, kotak metrik, tombol sekunder |
| Surface | `--bg-card-translucent` | `rgba(19, 28, 49, 0.7)` | Kontainer line produksi & area storage |
| Surface | `--bg-low-batt` | `#1c131d` | Kartu KPI `LOW BATT` |
| Border | `--border-primary` | `#1e293b` | Garis pemisah header, border kartu default, grid lantai `25px × 25px` |
| Border | `--border-secondary` | `#334155` | Search box, border slot kosong, tombol sekunder |
| Border | `--border-dashed` | `#475569` | Pola garis miring (`empty-hatch`) dan kotak `EMPTY` |
| Text | `--text-primary` | `#f8fafc` | Angka KPI, judul zona, nama line/storage/mesin |
| Text | `--text-secondary` | `#e2e8f0` | Nilai target waktu, metadata sekunder |
| Text | `--text-tertiary` | `#cbd5e1` | Label filter, subjudul batch |
| Text | `--text-muted` | `#94a3b8` | Label KPI, heading slot, placeholder pencarian |
| Text | `--text-dim` | `#64748b` | Unit `Total`, label tersedia, catatan eskalasi |
| Emerald | `--emerald-main` / `--emerald-bright` | `#10b981` / `#34d399` | Status Normal/Aktif, Siap Pakai, Baterai Sehat, Online |
| Sky | `--sky-main` / `--sky-border` | `#38bdf8` / `#0284c7` | Tab aktif, Knitting Stage 1, panah aliran, tombol navigasi carousel |
| Purple | `--purple-main` / `--purple-neon` | `#9333ea` / `#e879f9` | Dyeing Stage 2, eskalasi Overdue `> 24 Jam` |
| Amber | `--amber-main` / `--amber-bright` | `#f59e0b` / `#fbbf24` | Finishing Stage 3, Standby/Loading, Transit, Lost `< 24 Jam` |
| Red | `--red-main` / `--red-bright` | `#ef4444` / `#f87171` | Low Battery, Offline, Missing Critical, badge peringatan |

---

## 2. Typography

- **Primary UI Font**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- **Monospace Font**: `'Consolas', ui-monospace, SFMono-Regular, Menlo, Monaco, monospace` (digunakan pada `TARGET`, `TIMER`/`IDLE`, jam terakhir terlihat, dan alamat `MAC` beacon).
- **Scale**:
  - KPI Angka Utama: `32px` (`26px` di mobile), `font-weight: 800`, `letter-spacing: -1px`, `font-variant-numeric: tabular-nums`.
  - Judul Zona Header: `20px`, `font-weight: 800`, `letter-spacing: -0.4px`.
  - Judul Storage / Missing Time: `18px`, `font-weight: 800`.
  - Nama Line & ID Troli Missing: `15px–15.5px`, `font-weight: 800`.
  - Judul Mesin / ID Bay Troli: `12.5px–14px`, `font-weight: 700–800`.
  - Label Section / Filter / Tab: `10px–11.5px`, `font-weight: 600–700`.

---

## 3. Surface Geometry & SVG Assets

- **Floor Grid Pattern**: `25px × 25px` garis `#1e293b` (opacity `0.78`) di atas `#0b1120`.
- **Concentric Radii**:
  - Kontainer utama floor / line / area / missing card: `12px`
  - Kartu KPI / Mesin / Bay / Subpanel Missing: `10px`
  - Toolbar / Slot Box / Terisi Box: `8px`
  - Input / Filter Pill / Metric Box / Tombol Aksi: `6px`
  - Status Pill: `10px–12px` (pill penuh)
- **Floor Toolbar (`.floor-toolbar` / `.floor-tabs` / `.toolbar-alert-wrap` / `.search-box`)**:
  - Tab navigasi (`.floor-tab`: `Production`, `Trolley Storage`, `Missing Trolley`) tampil bersih tanpa titik indikator (`floor-tab-dot` dihapus), dengan badge hitungan pada `Missing Trolley`.
  - Di tengah toolbar terdapat **Alert Ticker Banner Card** tipis (`30px`, `.toolbar-alert-wrap` / `.alert-ticker-card`) yang mengisi ruang antara `.floor-tabs` dan `.search-box`: saat terdapat alert aktif tampil ber-aksen merah (`.alert-ticker-card--error`) dengan count badge + *running text* berkecepatan tenang (~40 px/s, terus berjalan saat hover tanpa jeda), memunculkan **hover popover** (`.alert-popover`) berjudul `ACTIVE ALERTS` berisi **Top 5 alert belum tertangani** lengkap dengan tautan **`View All Alerts (N) →`** di footer, dan mengklik running text card maupun tautan tersebut langsung membuka modal **`Active System Alerts (N)`** berpaginasi; saat 0 alert tampil ber-aksen hijau (`.alert-ticker-card--ok`) bertuliskan `All systems normal`.
  - Kotak pencarian `.search-box` bersifat seragam di seluruh ke-3 tab (placeholder `Search Trolley, Order, Bay, or Machine...`, tombol `Search`, tanpa shortcut chip `⌘K` maupun teks ringkasan per-tab) dan dilengkapi **dropdown rekomendasi langsung** (`.search-suggest-dropdown`) yang muncul saat pengguna mengetik: menampilkan maksimal **5 rekomendasi terdekat** (`.search-suggest-item` lengkap dengan highlight karakter cocok `.search-suggest-mark`, keterangan lokasi/stage, dan pill kategori `.search-suggest-badge--trolley/machine/order/bay/missing/queue` bertuliskan `Trolley`/`Machine`/`Order`/`Bay`/`Missing`/`Queue`), langsung menjalankan pencarian saat diklik atau dipilih dengan tombol panah + `Enter`, serta menampilkan tepat **`Not found`** (`.search-suggest-empty`) bila tidak ada kandidat yang cocok.
- **Trolley Vector Sprite (`index.html`)**:
  - **Troli Bermuatan**: `#trolley-green`, `#trolley-yellow`, `#trolley-red` (`viewBox="-5 -1 54 50"`, 4 roda samping utuh, 2 balok muatan di dalam keranjang).
  - **Troli Kosong (`load: 'Empty'`)**: `#trolley-green-empty`, `#trolley-yellow-empty`, `#trolley-red-empty` (tetap menampilkan 4 roda, rangka berwarna sesuai status, dan handle troli, dengan interior berpola arsiran kosong + label `EMPTY`).
  - **Slot / Bay Tidak Terisi**: `#trolley-ready` (slot mesin kosong online `READY`), `#trolley-offline` (`OFFLINE`), `#trolley-empty` (bay storage kosong `EMPTY`), `#trolley-empty-missing` (troli missing tanpa muatan).
- **Sensor Slot Mesin (`TROLLEY IN` / `TROLLEY OUT`)**:
  - `.slot-box--sensor-online`: outline hijau (`#10b981`) dan menggunakan `#trolley-ready` (`READY`) saat kosong.
  - `.slot-box--sensor-offline`: outline merah (`#ef4444`) dengan tint merah gelap dan `#trolley-offline` (`OFFLINE`).
  - Di tab **Trolley Storage**, bay kosong tetap memakai `#trolley-empty` (`EMPTY`).
- **4 Status Visual Card Mesin (`.machine-card`)**:
  - **`inactive` (`.machine-card--inactive`)**: Seluruh card mesin berwarna abu-abu (`#161d29` surface, `#475569` border, header abu-abu gelap, ikon grayscale, kotak metrik & progress bar abu-abu, LED `.machine-led--gray`, tanpa kedip) dan ditampilkan di tabel KPI **MACHINE** sebagai `.kpi-status-pill--muted`.
  - **`standby` (`.machine-card--standby`)**: Outline card berkedip kuning (`#facc15` via `@keyframes machineStandbyPulse`) + LED amber, **tanpa mengubah warna card stage** (header, subjudul, ikon, border metrik, timer, dan progress tetap mempertahankan tema stage: sky untuk Knitting, purple untuk Dyeing, amber untuk Finishing).
  - **`running` (`.machine-card--running`)**: Outline solid hijau (`var(--emerald-main)` / `#10b981`) **tanpa animasi kedip**, tetap mempertahankan warna tema stage.
  - **`overtime/error` (`.machine-card--overtarget`, `.machine-card--error`)**: Outline card berkedip merah (`@keyframes machineOverTargetPulse`) + LED merah; saat `timerValue > targetTime` pada mesin aktif, kotak timer memakai `.metric-box--overtarget` & `.metric-time--overtarget` (`#f87171`), progress bar berubah merah lewat `.machine-progress-fill--overtarget` (`#ef4444`, lebar `100%`), dan troli di `TROLLEY OUT` otomatis berwarna kuning (`#trolley-yellow` / `.trolley-id-pill--yellow`, kecuali status merah/error), dengan fallback outline statis pada `@media (prefers-reduced-motion: reduce)` untuk `standby` maupun `overtarget/error`.
  - **Aturan Ketat Warna Troli**: Troli **hanya** berwarna **kuning** (`#trolley-yellow` / `.bay-card--transit`) jika sedang berstatus menuju mesin (`En route to ... Slot IN/OUT`) atau menempati `TROLLEY OUT` pada mesin yang melewati target waktu; warna **merah** (`#trolley-red`) untuk error/anomali/baterai kritis/missing; dan seluruh kondisi normal lainnya berwarna **hijau** (`#trolley-green`).
- **Centered KPI Popup Modal & Enriched Data Table (`.modal-backdrop` / `.modal-card--kpi` / `.kpi-table`)**:
  - Seluruh dialog (`#detail-modal` dan `#secondary-modal`) tampil **terpusat di tengah layar** dengan animasi masuk/keluar yang halus dan interruptible (`.is-open`: backdrop blur & fade `220ms cubic-bezier(0.2, 0, 0, 1)`, card `translateY(12px) scale(0.96)` → `(0, 1)` `240ms`; `.is-closing`: fade & settle `translateY(8px) scale(0.975)` `180ms ease-out`; dinonaktifkan pada `prefers-reduced-motion`).
  - **Popup Bertumpuk (`#secondary-modal` / `.modal-backdrop--nested`)**: Modal kedua (`z-index: 70`, lebar `min(1260px, 100%)`) terbuka di atas modal utama `#detail-modal` (`z-index: 60`) tanpa menutupnya, sehingga menutup popup anak (`Esc` 1x, `Close`, atau klik backdrop) langsung menampilkan kembali tabel induk di belakangnya.
  - **KPI Popups Terpusat (`.modal-card--kpi`)**: Seluruh ke-5 kartu KPI pada header (`TODAY ORDER`, `TROLLEY`, `MACHINE`, `SENSOR`, `LOW BATT`) bersifat interaktif (`kpi-card--interactive`, dapat diklik atau ditekan `Enter`/`Space`) dan membuka modal tabel terpusat berukuran `min(1340px, 100%)` × `min(84vh, 760px)` di desktop (`calc(100vh - 20px)` di mobile `<= 767px`), lengkap dengan **3 kartu filter-ringkasan interaktif** (`.drawer-filter-cards`: `--sky`, `--emerald`, `--red`, `--slate`, `--amber`), input pencarian `.drawer-search-wrap`, **tabel data modern** (`.kpi-table` dengan aksen warna kiri per baris, ikon SVG, chip monospace, pill status/stage/order/slot `.kpi-stage-pill`, `.kpi-status-pill`, `.kpi-slot-pair`, dan mini bar `.drawer-batt-widget`), serta penghitung dinamis pada footer. Popup **Trolley IN Queue** (`openQueueModal`, lengkap dengan `.queue-order-pill`) dan **Audit Log & Inspection** (`openMissingAuditModal`, memuat field `ORDER ID`) menggunakan ukuran kompak `520px`.
- **Metrik Order ID Kartu Mesin**:
  - Blok metrik pertama pada setiap kartu mesin menampilkan `ORDER ID` (`ORD-XXX` dalam font monospace biru langit `.metric-val--order`, menggantikan `SPEED`/`SUHU`/`OVEN`) di samping `TARGET` dan `TIMER`.
- **Multi-Machine Stage Column (Parallel Stacked)**:
  - Mesin pada setiap line dikelompokkan otomatis berdasarkan `stage` (`knitting`, `dyeing`, `finishing`) ke dalam `.stage-column`.
  - Jika sebuah stage memiliki 2+ mesin paralel (mis. 2 mesin pewarnaan pada Stage 2), `.stage-column--multi` menumpuk stasiun secara vertikal dengan pemisah garis putus-putus sambil menjaga ke-3 header stage dan tinggi sidebar/stage lain tetap sejajar di tengah.

---

## 4. Responsive Breakpoints

| Rentang Lebar | Perilaku Layout |
| --- | --- |
| `>= 1360px` | Proporsi identik dengan SVG `1400×860`: Header 1 baris (`140px` + 5 KPI), 3 kolom mesin per line dengan panah horizontal, sidebar area storage di kiri carousel horizontal, missing card 5 kolom (`188px` + 4 panel). |
| `1121px – 1359px` | Zone Identity di atas 5 kartu KPI sejajar; panel missing card menjadi grid `2 × 2`. |
| `768px – 1120px` (Tablet) | KPI menjadi `3 kolom`; stage header disembunyikan; sidebar line/storage/missing berpindah menjadi header horizontal di atas konten; panah aliran antar mesin berubah vertikal. |
| `<= 767px` (Mobile, diuji `390px`) | KPI menjadi `2 kolom` (`LOW BATT` full-width); toolbar menumpuk tab scrollable (`flex-nowrap; overflow-x: auto`) di atas search input full-width; setiap stasiun mesin menempatkan `machine-card` di atas dan `TROLLEY IN` + `TROLLEY OUT` berdampingan (`2 kolom`) di bawahnya. |

---

## 5. Alur Status Troli

```mermaid
flowchart TD
    StartIn(["New Task to Slot IN"]) --> ToIn["En route to XXXX Slot IN"]
    ToIn --> NearIn{"Detected near machine & queue active?"}
    NearIn -- "Yes" --> QueueIn["Queued at XXXX"]
    NearIn -- "No (Queue empty)" --> InSlot["In Slot IN of XXXX"]
    QueueIn --> QueueFree{"Queue empty / next in turn?"}
    QueueFree -- "Yes" --> InSlot
    InSlot --> ExitIn["Exited XXXX Slot IN"]
    ExitIn --> HasTaskAfterIn{"Next task queued?"}
    HasTaskAfterIn -- "No" --> Ready1["Ready for use"]
    HasTaskAfterIn -- "Yes" --> ToInNext["En route to YYYY Slot IN"]

    StartOut(["Pickup Task at Slot OUT"]) --> ToOut["En route to XXXX Slot OUT"]
    ToOut --> OutSlot["In Slot OUT of XXXX"]
    OutSlot --> ExitOut["Exited XXXX Slot OUT"]
    ExitOut --> HasTaskAfterOut{"Next task queued?"}
    HasTaskAfterOut -- "No" --> Ready2["Ready for use"]
    HasTaskAfterOut -- "Yes" --> NextToIn["En route to YYYY Slot IN"]
    NextToIn --> NextNear{"Detected near machine & queue active?"}
    NextNear -- "Yes" --> NextQueue["Queued at YYYY"]
    NextNear -- "No (Queue empty)" --> NextInSlot["In Slot IN of YYYY"]
    NextQueue --> NextInSlot
    NextInSlot --> NextExitIn["Exited YYYY Slot IN"]
    NextExitIn --> FinalTask{"More tasks remaining?"}
    FinalTask -- "No" --> Ready2
    FinalTask -- "Yes" --> NextToIn
```

---

## 6. JavaScript Control API (`window.TrolleyDashboard`)

Controller otomatis diinisialisasi sebagai `window.TrolleyDashboard` dari `js/dashboard.js`.

### Navigasi & Pencarian
- `TrolleyDashboard.setTab('produksi' | 'storage' | 'missing')`
- `TrolleyDashboard.setSearch(query)` — dijalankan saat pengguna menekan **Enter**, mengklik tombol **Search**, atau mengklik rekomendasi dari dropdown. Mencari di tab aktif lebih dulu lalu otomatis berpindah tab (`produksi` / `storage` / `missing`) jika target ada di tab lain, melakukan scroll & highlight ke tujuan, dan otomatis membuka popup antrian + menyorot troli terkait bila troli berada di dalam antrian mesin.
- `TrolleyDashboard.getSearchRecommendations(query, limit)` — mengembalikan hingga `limit` (default `5`) kandidat rekomendasi terdekat lintas Trolley (Production/Queue/Storage/Missing), Machine, Order ID, dan Storage Bay berdasarkan kecocokan persis, awalan, substring, *subsequence* rapat, *typo* 1-huruf, kata kunci kategori (`Bay`, `Machine`, `Trolley`, `Order`, `Queue`, `Missing` plus alias legacy), serta label lokasi yang terlihat di dropdown (tanpa mencocokkan field operator/material tersembunyi).
- `TrolleyDashboard.setStorageFilter('all' | 'ready' | 'transit' | 'empty' | 'alert')`
- `TrolleyDashboard.setMissingFilter('all' | 'overdue' | 'loaded' | 'empty' | 'storage')`
- `TrolleyDashboard.focusTrolley(trolleyId)` — mencari di Produksi/Storage/Missing, pindah tab otomatis, scroll ke target, dan memicu highlight pulse.
- `TrolleyDashboard.focusStorageBay(bayCode)` — pindah ke tab `storage`, scroll ke bay (mis. `'A-04'`), dan highlight.
- `TrolleyDashboard.scrollStorageArea(areaId, deltaPx)` — menggeser track carousel secara halus.

### Update Data & Telemetri Real-Time
- **Kalkulasi KPI Otomatis**: Seluruh 5 kartu KPI (`TODAY ORDER`, `TROLLEY`, `MACHINE`, `SENSOR`, `LOW BATT`) memakai **satu sumber kebenaran global** yang konsisten sama persis di semua tab (`Production`, `Trolley Storage`, dan `Missing Trolley`): `TODAY ORDER` (`In Progress` = `Order ID` unik aktif pada mesin, antrian, storage transit, dan missing + `Done` = `completedOrders`), `TROLLEY` (`Used` = semua troli unik di seluruh sistem yang memiliki `Order ID`, `Unused` = semua troli unik tanpa `Order ID` / `'-'`, `Total = Used + Unused`), `MACHINE` (`Active` vs `Inactive` dari status mesin pada seluruh line), `SENSOR` (`jumlah mesin × 2` slot IN/OUT online vs offline), dan `LOW BATT` (`battery <= 20%` pada seluruh troli unik di Produksi, Storage, dan Missing) otomatis tersinkronisasi setiap kali ada perubahan data. Troli yang sedang terpasang di slot `TROLLEY IN` (`trolleyIn.id`) tidak dimasukkan ke daftar antrian `queueItems`.
- `TrolleyDashboard.recalculateKPIs()` — memaksa sinkronisasi ulang seluruh KPI turunan dan render ulang header.
- `TrolleyDashboard.getUnhandledAlerts()` / `TrolleyDashboard.openAllErrorsModal(options)` / `TrolleyDashboard.setAlertBannerOverride(alertsOrNull)` — membaca daftar alert aktif yang belum tertangani di seluruh floor (Over Target, Wrong Slot/Queue, Sensor Offline, Missing, Low Batt), membuka popup tabel keseluruhan alert berpaginasi (`Active System Alerts` dengan `.kpi-pagination-bar`, filter `All / Over Target / Wrong Slot / Sensor Offline / Missing / Low Batt`, pencarian, dan `10 / 20 / 50` baris/halaman), atau mengatur override status alert ticker (mis. `[]` untuk menguji kondisi normal `All systems normal`, atau `null` untuk kembali ke telemetri live) serta memicu event `'alerts:update'` / `'alerts:list'`.
- `TrolleyDashboard.updateKPI(kpiPatch)` — update manual parsial `{ orders, trolleys, machines, sensors, lowBattery }`.
- `TrolleyDashboard.updateLine(lineId, patch)` — update status/nama line (mis. `'line-1'`).
- `TrolleyDashboard.updateMachine(machineId, patch)` — update order ID (`orderId` otomatis menyinkronkan `metricLabel: 'ORDER ID'` & `metricValue`), status, metrik, timer, progress, operator (mis. `'L1-M1'`), sekaligus menyinkronkan KPI & Alert Banner.
- `TrolleyDashboard.setMachineStatus(machineId, 'inactive' | 'standby' | 'running' | 'overtime' | 'error', patch)` — mengubah status visual card mesin (`inactive` full abu-abu, `standby` outline kedip kuning tanpa mengubah warna stage, `running` outline solid hijau tanpa kedip, `overtime`/`error` outline kedip merah) dan memicu event `'machine:status'`.
- `TrolleyDashboard.updateMachineTrolley(machineId, 'in' | 'out', { id, color, queue, sensorOnline, queueItems })` — update slot troli IN/OUT mesin.
- `TrolleyDashboard.setMachineQueue(machineId, queueItems)` — memperbarui daftar troli antrian (`queueItems`, otomatis menyaring keluar ID troli yang sedang terpasang di slot `TROLLEY IN`) dan jumlah `QUE` sekaligus menyinkronkan KPI troli.
- `TrolleyDashboard.openQueueModal(machineId, { highlightTrolleyId })` — membuka popup detail daftar troli yang sedang antri di mesin tersebut lengkap dengan pill `Order ID` (opsional menyorot baris troli tertentu; juga terpicu saat badge `QUE: N` diklik atau saat search menemukan troli di dalam antrian).
- `TrolleyDashboard.setSlotSensorStatus(machineId, 'in' | 'out', isOnline)` — mengubah status sensor slot (`true` = outline hijau/`READY`, `false` = outline merah/`OFFLINE`) dan memicu event `'sensor:change'`.
- `TrolleyDashboard.setTrolleyInfo(trolleyId, { orderId, major, minor, battery, status, tone, load, lastDetect })` — memperbarui `Order ID` (`ORD-XXX`), metadata iBeacon (`Major / Minor`), `Remaining Battery` (%), `Status` operasional (dengan `tone: 'ok' | 'warn' | 'danger'` selaras warna troli: `NORMAL` hijau, `WARNING` kuning/amber untuk transit atau menunggu, `ERROR` merah untuk anomali/salah penempatan mesin atau baterai kritis, ditampilkan multi-baris utuh tanpa pemotongan), `Load`, dan `Last Detect` pada **floating hover tooltip** `.trolley-tooltip` (urutan baris: `Major / Minor`, `Remaining Battery`, `Status`, `Order ID`, `Load`, `Last Detect`; aktif saat hover ikon/ID troli di Produksi IN/OUT, Modal Antrian, Storage Bay terisi, dan Missing Trolley; menempel tepat di ikon `.trolley-graphic` dengan `gap: 8px`, auto-flip `top`/`bottom`, caret dinamis `--tooltip-arrow-x`, dan clamp viewport `10px`) serta memicu event `'trolley:info'`.
- `TrolleyDashboard.setTrolleyFlowStatus(trolleyId, 'to-in' | 'queue-in' | 'in-slot' | 'exit-in' | 'to-out' | 'out-slot' | 'exit-out' | 'ready' | 'error', { machineCode, machineId, hasNextTask, nextMachineCode, expectedMachineCode, slot, message, orderId, load, battery, tone, lastDetect })` — memperbarui status siklus hidup troli sesuai alur pergerakan (`En route to XXXX Slot IN/OUT` → `Queued at XXXX` → `In Slot IN/OUT of XXXX` → `Exited XXXX Slot IN/OUT` → `En route to YYYY Slot IN` bila masih ada task atau `Ready for use` bila selesai) dan memicu event `'trolley:flow'`.
- `TrolleyDashboard.setSensorInfo(machineId, 'in' | 'out', { sensorId, model, connection, ip, firmware, lastConnected, online })` — memperbarui metadata sensor reader slot (`Sensor ID` 8-digit heksadesimal uppercase `[0-9A-F]{8}`, `Model` default `AR27`, `Connection` `WIFI` / `ETHERNET`, `IP`, `Firmware`, `Last Connected`, dan status `ONLINE`/`OFFLINE`) yang tampil saat hover area card slot troli (`.trolley-slot` / `.slot-box` di luar ikon/ID troli, termasuk slot kosong `READY` maupun `OFFLINE`) serta memicu event `'sensor:info'`.
- `TrolleyDashboard.openSensorListModal(options)` / `TrolleyDashboard.getAllSensors()` / `TrolleyDashboard.openSensorHistoryModal(machineIdOrSensorId, slotType, options)` / `TrolleyDashboard.getSensorHistory(machineIdOrSensorId, slotType)` — membuka **modal popup tabel terpusat** (`.modal-card--kpi`, terpicu saat kartu KPI **SENSOR** `#kpi-card-sensor` diklik) dengan animasi masuk/keluar halus, 3 kartu filter-ringkasan interaktif (`All`, `Online`, `Offline`), pencarian real-time, dan tabel visual (`.kpi-table` dengan ikon reader + status dot, `Sensor ID` 8-digit hex, `Position`, pill `ONLINE`/`OFFLINE`, `Model` `AR27`, badge `ETHERNET`/`WIFI`, `IP`, `Firmware`, `Last Connected`); klik baris membuka **popup riwayat sensor bertumpuk `#secondary-modal`** (`.modal-backdrop--nested` di atas tabel induk tanpa menutupnya) berisi strip ringkasan sensor, filter status (`All`, `Online`, `Offline`), pencarian, tabel log transisi **`ONLINE` / `OFFLINE`** terbaru-di-atas (`Timestamp`, `Status`, `Details`, `Duration`, `Connection`, `IP`) dengan **paginasi DOM ketat** (`.kpi-pagination-bar`, opsi `10 / 20 / 50` per halaman), tombol `Locate on Floor` untuk menyorot slot sensor di tab **Production**, dan tombol `Close`, serta memicu event `'sensor:list'` / `'sensor:history'`.
- `TrolleyDashboard.openTrolleyListModal(options)` / `TrolleyDashboard.getAllTrolleys()` / `TrolleyDashboard.openTrolleyHistoryModal(trolleyId, options)` / `TrolleyDashboard.getTrolleyHistory(trolleyId)` — membuka **modal popup tabel terpusat** (`.modal-card--kpi`, terpicu saat kartu KPI **TROLLEY** `#kpi-card-trolley` diklik) yang selaras 1-banding-1 dengan kalkulasi KPI (`Used` = troli yang memiliki `Order ID`, `Unused` = troli tanpa `Order ID`) lengkap dengan animasi masuk/keluar halus, 3 kartu filter-ringkasan interaktif (`All`, `Used`, `Unused`), pencarian real-time (ID troli, Order ID, posisi, status, muatan, Last Detect), dan tabel visual **9-kolom** (`.kpi-table` dengan aksen warna semantik, ikon SVG troli bermuatan/kosong + `Trolley`, `Order ID`, pill `USED`/`UNUSED`, `Position`, `Major / Minor`, mini progress bar baterai + `%`, `Status`, `Load`, dan `Last Detect`); klik baris membuka **popup riwayat troli bertumpuk `#secondary-modal`** (`.modal-backdrop--nested` di atas tabel induk tanpa menutupnya) berisi strip ringkasan status terkini, filter kategori (`All`, `Process`, `Queue / Transit`, `Alert`), pencarian, tabel riwayat terbaru-di-atas dengan **paginasi DOM ketat** (`.kpi-pagination-bar`, default `10` baris per halaman dengan opsi `10 / 20 / 50` per halaman), tombol `Locate on Floor` untuk melompat ke lokasi troli, dan tombol `Close`, serta memicu event `'trolley:list'` / `'trolley:history'`.
- `TrolleyDashboard.openLowBatteryListModal(options)` / `TrolleyDashboard.getLowBatteryTrolleys()` — membuka **modal popup tabel terpusat** (terpicu saat kartu KPI **LOW BATT** `#kpi-card-battery` diklik) untuk seluruh troli dengan baterai `<= 20%` (diurutkan dari baterai terendah), filter (`All`, `<= 10%`, `11-20%`), pencarian, dan 8 kolom (`Trolley`, `Battery`, `Order ID`, `Position`, `Major / Minor`, `Status`, `Load`, `Last Detect`); klik baris untuk melompat ke lokasi troli dan memicu event `'lowbatt:list'`.
- `TrolleyDashboard.openMachineListModal(options)` / `TrolleyDashboard.getAllMachines()` / `TrolleyDashboard.openMachineHistoryModal(machineId, options)` / `TrolleyDashboard.getMachineHistory(machineId)` — membuka **modal popup tabel terpusat** (terpicu saat kartu KPI **MACHINE** `#kpi-card-machine` diklik) dengan filter (`All`, `Active`, `Inactive`), pencarian, dan 9 kolom (`Machine`, `Line`, `Stage`, `Status`, `Order ID`, `Timer / Target`, `Progress`, `Slot IN / OUT`, `Operator`); klik baris membuka **popup riwayat mesin bertumpuk `#secondary-modal`** (`.modal-backdrop--nested` di atas tabel induk tanpa menutupnya) berisi ringkasan mesin, filter kategori (`All`, `Process`, `Queue / Transit`, `Alert`), pencarian, tabel log batch & aktivitas mesin terbaru-di-atas dengan **paginasi DOM ketat** (`.kpi-pagination-bar`, opsi `10 / 20 / 50` baris per halaman), tombol `Locate on Floor` untuk menyorot mesin di tab **Production**, dan tombol `Close`, serta memicu event `'machine:list'` / `'machine:history'`.
- `TrolleyDashboard.openOrderListModal(options)` / `TrolleyDashboard.getAllOrders()` / `TrolleyDashboard.openOrderJourneyModal(orderId)` / `TrolleyDashboard.getOrderJourney(orderId)` / `TrolleyDashboard.closeSecondaryModal(immediate)` / `TrolleyDashboard.addCompletedOrder(orderObj)` — membuka **modal popup tabel terpusat** (terpicu saat kartu KPI **TODAY ORDER** `#kpi-card-order` diklik) untuk seluruh order produksi/transit aktif maupun selesai (tidak menyertakan troli di tab **Missing**) dengan filter (`All`, `In Progress`, `Done`), pencarian, dan **9 kolom** (`Order ID`, `Status`, `Stage`, `Position`, `Material`, `Color` dengan swatch `.kpi-color-swatch`, `Trolley`, `Progress`, `Last Update`); klik baris membuka **popup bertumpuk `#secondary-modal`** (`.modal-backdrop--nested` di atas tabel induk tanpa menutupnya) berisi ilustrasi alur proses ringkas & sejajar (`.order-flow-canvas`), chip warna inline (`.kpi-color-chip--inline`) di `.order-node-machine-top` pada Stage 2 sehingga pita progress, blok `IN`/`OUT`/`DURATION`, dan dock troli sejajar presisi antar stage, baris kunci-nilai `IN` / `OUT` bertanggal penuh (`DD Mon YYYY • HH:MM`) / `DURATION` terhitung presisi (`OUT - IN` atau `NOW - IN`, hijau `.order-dur--ok` saat normal, merah `.order-dur--over` saat melewati target), progress bar per stage & `TOTAL PROGRESS` yang tersinkron langsung dengan `progressPct` mesin dan warna stage (termasuk `.drawer-batt-fill--purple` untuk Dyeing), `.order-trolley-dock` rata atas (`margin-top: 0`) dengan urutan deterministik (`QUEUE` / `SLOT IN` di baris atas, `SLOT OUT` di baris bawah) dalam chip troli 1-baris ringkas (`flex-wrap: nowrap`) untuk `SLOT IN` & `SLOT OUT` (Stage 1 mendukung campuran pola troli berbeda `SLOT IN` ≠ `SLOT OUT` pada order bernomor genap maupun pola troli sama `SLOT IN` = `SLOT OUT` pada order bernomor ganjil dengan urutan `entered Slot IN` → `exited Slot IN` → `entered Slot OUT` → `exited Slot OUT`, keduanya sinkron 1-ke-1 dengan log), serta panel **`PROCESS HISTORY`** (`.order-history-panel`) terurut terbaru di atas dengan highlight baris paling atas (`.order-history-row--latest`, mulai dari `DONE` / event terakhir hingga `Order created`) dan tombol `Locate on Floor` / `Close`, serta memicu event `'order:list'` / `'order:journey'`.
- `TrolleyDashboard.setStorageBay(areaId, bayIdOrCode, patch)` — update status bay storage (mis. `setStorageBay('storage-area-1', 'A-03', { state: 'ready', trolleyId: 'TR-410', battery: 97, footLabel: 'Status', footValue: 'Ready' })`).
- `TrolleyDashboard.addProductionLine(lineObj)` / `TrolleyDashboard.addStorageArea(areaObj)`
- `TrolleyDashboard.addMachineToLine(lineId, machineObj)` / `TrolleyDashboard.removeMachineFromLine(lineId, machineId)` — menambah atau menghapus mesin di dalam line tertentu (otomatis menumpuk rapi di kolom stage terkait).
- `TrolleyDashboard.addMissingTrolley(item)` / `TrolleyDashboard.updateMissingTrolley(trolleyId, patch)` / `TrolleyDashboard.resolveMissingTrolley(trolleyId)`
- `TrolleyDashboard.startClockTick()` / `TrolleyDashboard.stopClockTick()` — menyalakan/mematikan simulasi tick timer 1 detik pada mesin aktif.
- `TrolleyDashboard.getState()` / `TrolleyDashboard.setState(partial)` / `TrolleyDashboard.reset()`

### Event Hooks
```js
TrolleyDashboard.on('tab:change', ({ tab }) => console.log('Tab:', tab));
TrolleyDashboard.on('machine:click', ({ machineId, machine }) => console.log('Mesin:', machineId));
TrolleyDashboard.on('bay:click', ({ areaId, bayId, bay }) => console.log('Bay:', bay));
TrolleyDashboard.on('action:resolve', ({ trolleyId }) => console.log('Resolved:', trolleyId));
TrolleyDashboard.on('queue:click', ({ machineId, queueItems }) => console.log('Antrian:', machineId, queueItems));
TrolleyDashboard.on('queue:update', ({ machineId, queueItems }) => console.log('Queue Updated:', machineId, queueItems));
TrolleyDashboard.on('trolley:info', ({ trolleyId, info }) => console.log('Trolley Info:', trolleyId, info));
TrolleyDashboard.on('sensor:info', ({ machineId, slot, info }) => console.log('Sensor Info:', machineId, slot, info));
TrolleyDashboard.on('sensor:list', ({ total, online, offline }) => console.log('Sensor List:', total, online, offline));
TrolleyDashboard.on('trolley:list', ({ total, used, unused }) => console.log('Trolley List:', total, used, unused));
TrolleyDashboard.on('lowbatt:list', ({ total, critical, low }) => console.log('Low Batt List:', total, critical, low));
TrolleyDashboard.on('machine:list', ({ total, active, inactive }) => console.log('Machine List:', total, active, inactive));
TrolleyDashboard.on('machine:status', ({ machineId, status, machine }) => console.log('Machine Status:', machineId, status));
TrolleyDashboard.on('order:list', ({ total, proses, finish }) => console.log('Order List:', total, proses, finish));
TrolleyDashboard.on('order:journey', ({ orderId, overallPct, status }) => console.log('Order Journey:', orderId, overallPct, status));
TrolleyDashboard.on('trolley:flow', ({ trolleyId, flowEvent, machineCode, status, tone }) => console.log('Trolley Flow:', trolleyId, flowEvent, status));
```

