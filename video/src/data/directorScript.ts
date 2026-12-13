import type { SpotlightTone } from '../components/CameraSpotlightVFX';
import type { LegendBadge, SceneTransitionKind } from './sceneNarrative';

export type BeatSfx =
  | 'curious-riser'
  | 'zoom-in'
  | 'whoosh-soft'
  | 'click-ui'
  | 'hover-tick'
  | 'alert-ping'
  | 'modal-open'
  | 'keycap-tap'
  | 'success-chime';

export type DashboardAction =
  | { type: 'resetFloor'; scrollTop?: number }
  | { type: 'setTab'; tab: 'produksi' | 'storage' | 'missing'; scrollTop?: number; filter?: string }
  | { type: 'typeSuggest'; text: string; typingFrames: number; tab?: 'produksi' | 'storage' | 'missing' }
  | { type: 'execSearch'; query: string }
  | { type: 'closeModals'; clearSearch?: boolean }
  | { type: 'showSensorTooltip'; machineId: string; slot: 'in' | 'out' }
  | { type: 'showTrolleyTooltip'; selector: string }
  | { type: 'openQueueModal'; machineId: string; highlightTrolleyId?: string; hoverRowSelector?: string }
  | { type: 'openAlertPopover' }
  | { type: 'openAllErrorsModal' }
  | { type: 'setAlertNormal' }
  | { type: 'openKpiModal'; modal: 'order' | 'trolley' | 'machine' | 'sensor' | 'battery' }
  | {
      type: 'openStackedHistory';
      parentModal: 'trolley' | 'machine' | 'sensor';
      targetId: string;
      slotType?: 'in' | 'out';
    }
  | { type: 'jumpLowBattBay'; bayCode: string }
  | { type: 'openOrderJourney'; orderId: string; scrollBodyTop?: number }
  | { type: 'scrollStorageCarousel'; areaId: string; deltaPx: number; bayTooltipCode?: string }
  | { type: 'openMissingAudit'; trolleyId: string }
  | { type: 'locateMissingBay'; bayCode: string }
  | { type: 'resolveMissing'; trolleyId: string };

export interface CameraTarget {
  scale: number;
  targetSelector?: string;
  unionSelectors?: string[];
  easeFrames?: number;
}

export interface SpotlightTarget {
  selector?: string;
  unionSelectors?: string[];
  tone: SpotlightTone;
  label?: string;
  dimOpacity?: number;
}

export interface CursorTarget {
  selector?: string;
  clickRipple?: boolean;
  offsetX?: number;
  offsetY?: number;
}

export interface KeycapCue {
  keys: string[];
  caption?: string;
  durationFrames?: number;
}

export interface DirectorBeat {
  id: string;
  atFrame: number;
  headerBadge?: string;
  headerTitle: string;
  headerSubtitle: string;
  legendTitle?: string;
  legendItems?: LegendBadge[];
  camera: CameraTarget;
  spotlight?: SpotlightTarget;
  cursor?: CursorTarget;
  keycap?: KeycapCue;
  sfx?: BeatSfx;
  sfxVolume?: number;
  action: DashboardAction;
}

export interface SceneDirectorPlan {
  sceneNumber: number;
  isSpotlightScene?: boolean;
  transitionAfter: SceneTransitionKind;
  beats: DirectorBeat[];
}

/**
 * Master Director Beat Script (Frame-Locked 1:1 to timeline.json VO Cues).
 * Every header title, legend, zoom, spotlight, and UI action aligns with the exact
 * local frame range where the narrator speaks that topic.
 */
export const SCENE_DIRECTOR_PLANS: Record<number, SceneDirectorPlan> = {
  // SCENE 1 (dur=1277 | hook 10..516 | main 528..1259)
  1: {
    sceneNumber: 1,
    transitionAfter: 'slide-right',
    beats: [
      {
        id: 's1-overview-hook',
        atFrame: 0,
        headerTitle: 'Tantangan Lantai Produksi Skala Besar',
        headerSubtitle: 'Banyak lini, mesin paralel, dan ribuan pergerakan troli setiap hari',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-wrong-slot',
        atFrame: 175,
        headerTitle: 'Satu Troli Salah Slot Langsung Terdeteksi',
        headerSubtitle: 'Posisi salah masuk slot langsung menyala merah di lantai produksi',
        camera: { scale: 1.95, targetSelector: '[data-slot-trolley="TR-104"] .slot-box', easeFrames: 14 },
        spotlight: {
          selector: '[data-slot-trolley="TR-104"] .slot-box',
          tone: 'red',
          label: 'Salah Slot • TR-104 di DYE-01A IN',
          dimOpacity: 0.50,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-overtime-machine',
        atFrame: 242,
        headerTitle: 'Mesin Diam-Diam Overtime Berkedip Merah',
        headerSubtitle: 'Timer melewati target langsung memicu alarm visual otomatis',
        camera: { scale: 1.85, targetSelector: '[data-machine-id="L1-M3"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M3"]',
          tone: 'red',
          label: 'OVERTIME • FIN-01 (02:34 / 02:20)',
          dimOpacity: 0.50,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-hook-question',
        atFrame: 375,
        headerTitle: 'Bagaimana Mendeteksinya Sebelum Terlambat?',
        headerSubtitle: 'Pemantauan real-time sebelum menghambat satu batch produksi',
        camera: { scale: 1.0, easeFrames: 18 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-main-intro',
        atFrame: 528,
        headerTitle: 'Memperkenalkan Trolley Tracking Dashboard',
        headerSubtitle: 'Visualisasi aliran produksi real-time berbasis BLE beacon',
        legendTitle: '3 Tahap Aliran',
        legendItems: [
          { label: '1. Knitting (Rajut)', tone: 'sky' },
          { label: '2. Dyeing (Celup)', tone: 'purple' },
          { label: '3. Finishing', tone: 'amber' },
        ],
        camera: { scale: 1.0, easeFrames: 16 },
        sfx: 'whoosh-soft',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-stages-horizontal',
        atFrame: 785,
        headerTitle: 'Aliran Produksi Horizontal: Knitting → Dyeing → Finishing',
        headerSubtitle: 'Seluruh tahap proses tersusun sejajar dari kiri ke kanan',
        legendTitle: 'Urutan Stage',
        legendItems: [
          { label: 'Stage 1: Knitting', tone: 'sky' },
          { label: 'Stage 2: Dyeing', tone: 'purple' },
          { label: 'Stage 3: Finishing', tone: 'amber' },
        ],
        camera: { scale: 1.38, targetSelector: '.stage-headers', easeFrames: 16 },
        spotlight: {
          selector: '.stage-headers',
          tone: 'sky',
          label: 'Aliran Horizontal: Stage 1 → Stage 2 → Stage 3',
          dimOpacity: 0.42,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-multi-machine-scale',
        atFrame: 1015,
        headerTitle: 'Arsitektur Fleksibel Mengikuti Skala Pabrik Anda',
        headerSubtitle: 'Satu mesin atau banyak mesin paralel otomatis tersusun rapi',
        legendTitle: 'Skala Dinamis',
        legendItems: [
          { label: '1 Mesin / Stage', tone: 'emerald' },
          { label: 'Banyak Mesin Paralel', tone: 'purple' },
        ],
        camera: { scale: 1.32, targetSelector: '#line-4 [data-stage="dyeing"]', easeFrames: 18 },
        spotlight: {
          selector: '#line-4 [data-stage="dyeing"]',
          tone: 'purple',
          label: 'LINE 04 • 5 Mesin Dyeing Paralel Tersusun Otomatis',
          dimOpacity: 0.45,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 620 },
      },
    ],
  },

  // SCENE 2 (dur=750 | hook 8..171 | main 183..732)
  2: {
    sceneNumber: 2,
    transitionAfter: 'wipe-left',
    beats: [
      {
        id: 's2-hook-mismatch',
        atFrame: 0,
        headerTitle: 'Angka Layar Produksi vs Gudang Tidak Cocok?',
        headerSubtitle: 'Menghilangkan selisih hitungan manual antar divisi pabrik',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's2-kpi-global',
        atFrame: 183,
        headerTitle: '5 Kartu KPI dari Satu Sumber Data Global',
        headerSubtitle: 'Dihitung otomatis real-time dan selalu sinkron di semua halaman',
        legendTitle: 'Ringkasan KPI Atas',
        legendItems: [
          { label: 'Today Order', tone: 'sky' },
          { label: 'Trolley Used/Unused', tone: 'emerald' },
          { label: 'Machine & Sensor', tone: 'amber' },
        ],
        camera: { scale: 1.48, targetSelector: '#kpi-grid', easeFrames: 16 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Single Source of Truth • 5 KPI Global Konsisten',
          dimOpacity: 0.45,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'produksi', scrollTop: 0 },
      },
      {
        id: 's2-tab-storage',
        atFrame: 388,
        headerTitle: 'Pindah ke Trolley Storage — Angka Tetap Identik',
        headerSubtitle: 'Tidak berubah satu digit pun saat beralih ke area gudang',
        camera: { scale: 1.38, targetSelector: '#kpi-grid', easeFrames: 14 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Tab Trolley Storage • Angka KPI Tetap Sama Persis',
          dimOpacity: 0.40,
        },
        cursor: { selector: '#tab-troli-storage', clickRipple: true },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's2-tab-missing',
        atFrame: 495,
        headerTitle: 'Pindah ke Missing Trolley — Data Tetap Konsisten',
        headerSubtitle: 'Seluruh metrik order, troli, mesin & sensor tetap akurat',
        camera: { scale: 1.38, targetSelector: '#kpi-grid', easeFrames: 14 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Tab Missing Trolley • Data Tetap Sinkron 100%',
          dimOpacity: 0.40,
        },
        cursor: { selector: '#tab-missing-troli', clickRipple: true },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's2-kpi-clickable',
        atFrame: 595,
        headerTitle: 'Setiap Kartu KPI Bisa Diklik untuk Audit Detail',
        headerSubtitle: 'Buka tabel lengkap troli, mesin, sensor, low batt & order',
        camera: { scale: 1.44, targetSelector: '#kpi-card-trolley', easeFrames: 14 },
        spotlight: {
          selector: '#kpi-card-trolley',
          tone: 'sky',
          label: 'Klik Kartu KPI → Buka Tabel Audit Detail',
          dimOpacity: 0.42,
        },
        cursor: { selector: '#kpi-card-trolley', clickRipple: true },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'setTab', tab: 'produksi', scrollTop: 0 },
      },
    ],
  },

  // SCENE 3 SPOTLIGHT (dur=2281 | hook 8..425 | main 437..2263)
  3: {
    sceneNumber: 3,
    isSpotlightScene: true,
    transitionAfter: 'slide-right',
    beats: [
      {
        id: 's3-hook-busy-floor',
        atFrame: 0,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Melacak 1 Troli di Tengah Puluhan hingga Ribuan Aset',
        headerSubtitle: 'Troli di antrian mesin maupun yang berpindah ke gudang langsung terlacak',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.30,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's3-ctrl-k',
        atFrame: 370,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Jangan Scroll Manual — Cukup Tekan Ctrl + K!',
        headerSubtitle: 'Shortcut fokus instan langsung menuju kotak Smart Search',
        legendTitle: 'Smart Search',
        legendItems: [
          { label: 'Ctrl + K Fokus', tone: 'amber' },
          { label: 'Troli • Mesin • Order', tone: 'sky' },
        ],
        camera: { scale: 1.88, targetSelector: '#trolley-search-box', easeFrames: 14 },
        spotlight: {
          selector: '#trolley-search-box',
          tone: 'amber',
          label: 'Tekan Ctrl + K → Fokus Pencarian Instan',
          dimOpacity: 0.50,
        },
        keycap: { keys: ['Ctrl', 'K'], caption: 'Fokus Cepat Search Bar', durationFrames: 66 },
        sfx: 'keycap-tap',
        sfxVolume: 0.34,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's3-always-ready',
        atFrame: 445,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Smart Search Utama Selalu Siap di Semua Tab',
        headerSubtitle: 'Posisi seragam di Production, Storage, maupun Missing Trolley',
        camera: { scale: 1.58, targetSelector: '#trolley-search-box', easeFrames: 14 },
        spotlight: {
          selector: '#trolley-search-box',
          tone: 'sky',
          label: 'Konsisten di Semua Tab Dashboard',
          dimOpacity: 0.42,
        },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's3-type-tr1',
        atFrame: 584,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Ketik Kode Troli (TR-1) → 5 Saran Langsung Muncul',
        headerSubtitle: 'Dropdown otomatis menampilkan maksimal 5 rekomendasi terdekat',
        legendTitle: 'Cari Troli / Mesin / Order',
        legendItems: [
          { label: 'Troli: TR-1', tone: 'sky' },
          { label: 'Mesin: DYE', tone: 'emerald' },
          { label: 'Order: ORD-08', tone: 'purple' },
        ],
        camera: { scale: 1.72, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 12 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'sky',
          label: 'Ketik "TR-1" → 5 Rekomendasi Troli Terdekat',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'typeSuggest', text: 'TR-1', typingFrames: 18 },
      },
      {
        id: 's3-type-dye',
        atFrame: 668,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Ketik Kode Mesin (DYE) → Daftar Mesin Langsung Tampil',
        headerSubtitle: 'Menemukan mesin secara instan di lini manapun',
        camera: { scale: 1.72, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'emerald',
          label: 'Ketik "DYE" → Rekomendasi Mesin DYE-01A s.d. DYE-04A',
          dimOpacity: 0.48,
        },
        sfx: 'click-ui',
        sfxVolume: 0.26,
        action: { type: 'typeSuggest', text: 'DYE', typingFrames: 14 },
      },
      {
        id: 's3-type-ord08',
        atFrame: 725,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Ketik Order (ORD-08) → Highlight Karakter Cocok',
        headerSubtitle: 'Karakter yang cocok disorot jelas untuk konfirmasi cepat',
        camera: { scale: 1.72, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'purple',
          label: 'Ketik "ORD-08" → Saran Order + Highlight Cocok',
          dimOpacity: 0.48,
        },
        sfx: 'click-ui',
        sfxVolume: 0.26,
        action: { type: 'typeSuggest', text: 'ORD-08', typingFrames: 18 },
      },
      {
        id: 's3-type-tr14-fuzzy',
        atFrame: 965,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Tetap Akurat Saat Typo atau Singkatan Kode (TR14)',
        headerSubtitle: 'Pencarian fuzzy tetap menemukan TR-104 meski tanpa tanda hubung',
        camera: { scale: 1.75, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'amber',
          label: 'Fuzzy / Singkatan "tr14" → Tetap Temukan TR-104',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'typeSuggest', text: 'tr14', typingFrames: 16 },
      },
      {
        id: 's3-type-notfound',
        atFrame: 1128,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Tidak Ada Data Cocok → Tampil Label "Not found"',
        headerSubtitle: 'Umpan balik tegas agar operator langsung tahu kode tidak ditemukan',
        camera: { scale: 1.75, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'red',
          label: 'Ketik "xyz999" → Label "Not found"',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'typeSuggest', text: 'xyz999', typingFrames: 18 },
      },
      {
        id: 's3-no-random-jump',
        atFrame: 1230,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Layar Tetap Tenang — Tidak Melompat Acak Saat Mengetik',
        headerSubtitle: 'Pencarian hanya dieksekusi saat Anda klik saran, Search, atau Enter',
        camera: { scale: 1.15, easeFrames: 14 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'sky',
          label: 'Mengetik "ORD-080" — Lantai Produksi Belum Bergeser',
          dimOpacity: 0.35,
        },
        action: { type: 'typeSuggest', text: 'ORD-080', typingFrames: 18 },
      },
      {
        id: 's3-exec-ord080',
        atFrame: 1420,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Tekan Enter / Search → Target Disorot & Area Lain Meredup',
        headerSubtitle: 'Layar menggulir fokus ke target sekaligus meredupkan kartu lainnya',
        camera: { scale: 1.48, targetSelector: '[data-machine-id="L1-M1"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M1"]',
          tone: 'sky',
          label: 'Hasil Pencarian ORD-080 • KNT-01 Disorot Terang',
          dimOpacity: 0.46,
        },
        keycap: { keys: ['Enter'], caption: 'Eksekusi Pencarian', durationFrames: 55 },
        cursor: { selector: '#search-submit-btn', clickRipple: true },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'execSearch', query: 'ORD-080' },
      },
      {
        id: 's3-queue-tr113',
        atFrame: 1650,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Troli Mengantri (TR-113) → Otomatis Buka Popup Antrian!',
        headerSubtitle: 'Menuju mesin DYE-01A sekaligus menyorot posisi #1 di popup antrian',
        legendTitle: 'Auto-Action Search',
        legendItems: [
          { label: 'TR-113 → Popup Antrian', tone: 'red' },
          { label: 'TR-501 → Tab Storage', tone: 'amber' },
          { label: 'TR-108 → Tab Missing', tone: 'purple' },
        ],
        camera: { scale: 1.18, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'red',
          label: 'TR-113 di Antrian • Auto-Buka TROLLEY IN QUEUE',
          dimOpacity: 0.40,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'execSearch', query: 'TR-113' },
      },
      {
        id: 's3-crosstab-storage',
        atFrame: 1885,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Troli di Gudang (TR-501) → Otomatis Pindah Tab Storage',
        headerSubtitle: 'Melompat lintas tab langsung menuju BAY B-01 di Trolley Storage',
        camera: { scale: 1.56, targetSelector: '[data-bay-code="B-01"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="B-01"]',
          tone: 'amber',
          label: 'Auto-Pindah ke Tab Trolley Storage • TR-501 (BAY B-01)',
          dimOpacity: 0.45,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.28,
        action: { type: 'execSearch', query: 'TR-501' },
      },
      {
        id: 's3-crosstab-missing',
        atFrame: 1995,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Troli Hilang (TR-108) → Otomatis Pindah Tab Missing',
        headerSubtitle: 'Mengarahkan tepat ke kartu forensik TR-108 di Missing Trolley',
        camera: { scale: 1.28, targetSelector: '[data-missing-id="TR-108"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-missing-id="TR-108"]',
          tone: 'purple',
          label: 'Auto-Pindah ke Tab Missing Trolley • TR-108',
          dimOpacity: 0.45,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.28,
        action: { type: 'execSearch', query: 'TR-108' },
      },
      {
        id: 's3-esc-1',
        atFrame: 2088,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Escape Pertama → Tutup Popup dengan Cepat',
        headerSubtitle: 'Navigasi 2-tahap Escape tanpa perlu menyentuh mouse',
        camera: { scale: 1.15, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        keycap: { keys: ['Esc'], caption: 'Esc #1 • Tutup Popup', durationFrames: 68 },
        sfx: 'keycap-tap',
        sfxVolume: 0.34,
        action: { type: 'execSearch', query: 'TR-113' },
      },
      {
        id: 's3-esc-2',
        atFrame: 2178,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Escape Kedua → Reset Pencarian & Lantai Kembali Terang',
        headerSubtitle: 'Seluruh filter dibersihkan kembali ke tampilan awal',
        camera: { scale: 1.0, easeFrames: 14 },
        keycap: { keys: ['Esc'], caption: 'Esc #2 • Reset Pencarian', durationFrames: 68 },
        sfx: 'keycap-tap',
        sfxVolume: 0.34,
        action: { type: 'closeModals', clearSearch: true },
      },
    ],
  },

  // SCENE 4 (dur=1026 | hook 8..284 | main 296..1008)
  4: {
    sceneNumber: 4,
    transitionAfter: 'fade',
    beats: [
      {
        id: 's4-hook',
        atFrame: 0,
        headerTitle: 'Membedakan Standby, Nonaktif & Overtime dari Jauh',
        headerSubtitle: 'Tanpa perlu membuka halaman detail mesin satu per satu',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's4-4codes-intro',
        atFrame: 296,
        headerTitle: '4 Kode Visual Kartu Mesin yang Langsung Terbaca',
        headerSubtitle: 'Warna outline, LED status & timer memandu supervisor dalam sekejap',
        legendTitle: 'Arti Warna Mesin',
        legendItems: [
          { label: 'Hijau: Running', tone: 'emerald' },
          { label: 'Kuning: Standby', tone: 'amber' },
          { label: 'Abu: Inactive', tone: 'slate' },
          { label: 'Merah: Overtime', tone: 'red' },
        ],
        camera: { scale: 1.0, easeFrames: 14 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's4-running',
        atFrame: 440,
        headerTitle: 'Running — Outline Hijau Solid Tanpa Kedip',
        headerSubtitle: 'Mesin KNT-01 beroperasi normal dalam batas target waktu',
        camera: { scale: 1.90, targetSelector: '[data-machine-id="L1-M1"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M1"]',
          tone: 'emerald',
          label: 'RUNNING • Outline Hijau Solid • Timer 01:24 / 01:45',
          dimOpacity: 0.48,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's4-standby',
        atFrame: 512,
        headerTitle: 'Standby — Berkedip Kuning Tanpa Ubah Warna Stage',
        headerSubtitle: 'Mesin DYE-02 menunggu muatan sambil mempertahankan identitas stage ungu',
        camera: { scale: 1.90, targetSelector: '[data-machine-id="L2-M2"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L2-M2"]',
          tone: 'amber',
          label: 'STANDBY • Berkedip Kuning • Warna Stage Tetap Terjaga',
          dimOpacity: 0.48,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's4-inactive',
        atFrame: 624,
        headerTitle: 'Inactive — Seluruh Kartu Tampil Abu-Abu Nonaktif',
        headerSubtitle: 'Mesin DYE-03 sedang mati / Off Idle tanpa order aktif',
        camera: { scale: 1.90, targetSelector: '[data-machine-id="L3-M2"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L3-M2"]',
          tone: 'slate',
          label: 'INACTIVE • Seluruh Kartu Abu-Abu (Off / Idle)',
          dimOpacity: 0.48,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 340 },
      },
      {
        id: 's4-overtime',
        atFrame: 695,
        headerTitle: 'Overtime — Outline & Bar Merah + Troli OUT Kuning!',
        headerSubtitle: 'Troli di slot OUT otomatis berwarna kuning agar segera dipindahkan',
        camera: { scale: 1.72, targetSelector: '#L1-M3', easeFrames: 14 },
        spotlight: {
          selector: '#L1-M3',
          tone: 'red',
          label: 'OVERTIME FIN-01 • Merah Berkedip + TR-109 OUT Kuning',
          dimOpacity: 0.50,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
    ],
  },

  // SCENE 5 (dur=1231 | hook 8..266 | main 278..1213)
  5: {
    sceneNumber: 5,
    transitionAfter: 'slide-right',
    beats: [
      {
        id: 's5-hook',
        atFrame: 0,
        headerTitle: 'Slot Kosong, Reader Mati, atau Troli Tanpa Muatan?',
        headerSubtitle: 'Memastikan operator tidak salah mengira kondisi di slot mesin',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-ready',
        atFrame: 362,
        headerTitle: 'Sensor Online Kosong → Bertuliskan READY Berbingkai Hijau',
        headerSubtitle: 'Menandakan reader aktif normal dan siap menerima troli masuk',
        legendTitle: 'Status Slot & Troli',
        legendItems: [
          { label: 'READY: Siap Pakai', tone: 'emerald' },
          { label: 'OFFLINE: Reader Putus', tone: 'red' },
          { label: 'EMPTY: Troli Kosong', tone: 'sky' },
        ],
        camera: {
          scale: 2.15,
          targetSelector: '[data-tooltip-sensor-machine="L1-M3"][data-tooltip-sensor-slot="in"] .slot-box',
          easeFrames: 14,
        },
        spotlight: {
          selector: '[data-tooltip-sensor-machine="L1-M3"][data-tooltip-sensor-slot="in"] .slot-box',
          tone: 'emerald',
          label: 'Sensor Online Kosong • Status READY',
          dimOpacity: 0.52,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-offline',
        atFrame: 486,
        headerTitle: 'Reader Terputus → Menyala Merah Bertuliskan OFFLINE',
        headerSubtitle: 'Operator segera tahu sensor mengalami gangguan koneksi',
        camera: {
          scale: 2.15,
          targetSelector: '[data-tooltip-sensor-machine="L2-M2"][data-tooltip-sensor-slot="out"] .slot-box',
          easeFrames: 14,
        },
        spotlight: {
          selector: '[data-tooltip-sensor-machine="L2-M2"][data-tooltip-sensor-slot="out"] .slot-box',
          tone: 'red',
          label: 'Reader Terputus • Status OFFLINE',
          dimOpacity: 0.52,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-empty-trolley',
        atFrame: 615,
        headerTitle: 'Troli Kosong Masuk Slot → Ikon Arsiran EMPTY',
        headerSubtitle: 'Bingkai hijau sensor online tetap terlihat jelas di luar ikon troli',
        camera: { scale: 2.15, targetSelector: '[data-slot-trolley="TR-105"] .slot-box', easeFrames: 14 },
        spotlight: {
          selector: '[data-slot-trolley="TR-105"] .slot-box',
          tone: 'sky',
          label: 'Troli Tanpa Muatan • Ikon Arsiran EMPTY + Bingkai Online',
          dimOpacity: 0.52,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-color-green',
        atFrame: 814,
        headerTitle: 'Aturan Warna Troli: Hijau Berarti Normal',
        headerSubtitle: 'Posisi dan aliran proses troli berjalan sesuai rute',
        legendTitle: 'Aturan 3 Warna Troli',
        legendItems: [
          { label: 'Hijau: Normal', tone: 'emerald' },
          { label: 'Kuning: Transit / OUT Overtime', tone: 'amber' },
          { label: 'Merah: Error / Kritis', tone: 'red' },
        ],
        camera: { scale: 1.98, targetSelector: '[data-slot-trolley="TR-101"] .slot-box', easeFrames: 14 },
        spotlight: {
          selector: '[data-slot-trolley="TR-101"] .slot-box',
          tone: 'emerald',
          label: 'HIJAU • Aliran Proses Normal',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-color-yellow',
        atFrame: 920,
        headerTitle: 'Kuning: Transit di Storage atau Slot OUT Mesin Overtime',
        headerSubtitle: 'Menarik perhatian operator untuk segera memindahkan muatan',
        camera: { scale: 1.98, targetSelector: '[data-slot-trolley="TR-109"] .slot-box', easeFrames: 14 },
        spotlight: {
          selector: '[data-slot-trolley="TR-109"] .slot-box',
          tone: 'amber',
          label: 'KUNING • Slot OUT Mesin Overtime FIN-01',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-color-red',
        atFrame: 1105,
        headerTitle: 'Merah: Menandakan Error Penempatan atau Kondisi Kritis',
        headerSubtitle: 'Contoh TR-104 yang salah masuk ke slot mesin lain',
        camera: { scale: 1.98, targetSelector: '[data-slot-trolley="TR-104"] .slot-box', easeFrames: 14 },
        spotlight: {
          selector: '[data-slot-trolley="TR-104"] .slot-box',
          tone: 'red',
          label: 'MERAH • Error Penempatan / Kondisi Kritis',
          dimOpacity: 0.50,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
    ],
  },

  // SCENE 6 (dur=1226 | hook 8..237 | main 249..1208)
  6: {
    sceneNumber: 6,
    transitionAfter: 'wipe-left',
    beats: [
      {
        id: 's6-hook',
        atFrame: 0,
        headerTitle: 'Cek IP Sensor & Alasan Error Tanpa Pindah Dashboard',
        headerSubtitle: 'Informasi teknis lengkap muncul seketika lewat hover kursor',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's6-sensor-tooltip',
        atFrame: 293,
        headerTitle: 'Hover Bingkai Slot → Spesifikasi Hardware Sensor AR27',
        headerSubtitle: 'Sensor ID 8-digit hex, koneksi Ethernet/Wi-Fi, IP & versi firmware',
        legendTitle: 'Dual Telemetry Hover',
        legendItems: [
          { label: 'Bingkai → Info Sensor AR27', tone: 'sky' },
          { label: 'Ikon Troli → Data BLE & Error', tone: 'red' },
          { label: 'Badge QUE → Daftar Antrian', tone: 'emerald' },
        ],
        camera: {
          scale: 1.65,
          unionSelectors: ['[data-tooltip-sensor-machine="L1-M2"][data-tooltip-sensor-slot="in"] .slot-box', '#trolley-tooltip'],
          easeFrames: 14,
        },
        spotlight: {
          unionSelectors: ['[data-tooltip-sensor-machine="L1-M2"][data-tooltip-sensor-slot="in"] .slot-box', '#trolley-tooltip'],
          tone: 'sky',
          label: 'Sensor AR27 • ID 4C80F219 • ETHERNET • 192.168.10.103',
          dimOpacity: 0.45,
        },
        cursor: {
          selector: '[data-tooltip-sensor-machine="L1-M2"][data-tooltip-sensor-slot="in"] .slot-box',
          offsetX: 0.14,
          offsetY: 0.52,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'showSensorTooltip', machineId: 'L1-M2', slot: 'in' },
      },
      {
        id: 's6-trolley-tooltip',
        atFrame: 659,
        headerTitle: 'Geser ke Ikon Troli → Data BLE Beacon & Alasan Error Utuh',
        headerSubtitle: 'Major/Minor, baterai, alasan error lengkap, Order ID, muatan & Last Detect',
        camera: {
          scale: 1.65,
          unionSelectors: ['[data-slot-trolley="TR-104"] .slot-box', '#trolley-tooltip'],
          easeFrames: 14,
        },
        spotlight: {
          unionSelectors: ['[data-slot-trolley="TR-104"] .slot-box', '#trolley-tooltip'],
          tone: 'red',
          label: 'Troli TR-104 • Alasan Error Utuh + Order ID + Last Detect',
          dimOpacity: 0.48,
        },
        cursor: { selector: '[data-slot-trolley="TR-104"] .trolley-graphic' },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'showTrolleyTooltip', selector: '[data-tooltip-trolley="TR-104"]' },
      },
      {
        id: 's6-queue-modal',
        atFrame: 988,
        headerTitle: 'Klik Badge Antrian QUE → Daftar Seluruh Troli Menunggu',
        headerSubtitle: 'Urutan antrian lengkap beserta tooltip detail di tiap barisnya',
        camera: { scale: 1.18, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'TROLLEY IN QUEUE • Tooltip Tetap Aktif di Setiap Baris',
          dimOpacity: 0.40,
        },
        cursor: { selector: '[data-queue-machine="L1-M2"]', clickRipple: true },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openQueueModal', machineId: 'L1-M2', hoverRowSelector: '[data-queue-trolley-id="TR-113"]' },
      },
    ],
  },

  // SCENE 7 (dur=1158 | hook 8..305 | main 317..1140)
  7: {
    sceneNumber: 7,
    transitionAfter: 'slide-bottom',
    beats: [
      {
        id: 's7-hook',
        atFrame: 0,
        headerTitle: 'Risiko Terbesar: Telat Sadar Saat Ada 1 Titik Bermasalah',
        headerSubtitle: 'Banyak lini berjalan bersamaan membutuhkan radar alarm terpusat',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's7-ticker-red',
        atFrame: 317,
        headerTitle: 'Alert Ticker Banner — Radar Alarm Real-Time di Toolbar',
        headerSubtitle: 'Memutar seluruh gangguan aktif secara kontinu tanpa jeda',
        legendTitle: 'Status Radar Alert',
        legendItems: [
          { label: 'Merah: Gangguan Berjalan', tone: 'red' },
          { label: 'Hover: 5 Prioritas', tone: 'amber' },
          { label: 'Hijau: All Systems Normal', tone: 'emerald' },
        ],
        camera: { scale: 1.72, targetSelector: '#alert-ticker-card', easeFrames: 14 },
        spotlight: {
          selector: '#alert-ticker-card',
          tone: 'red',
          label: 'Radar Alarm Real-Time • Running Text Kontinu',
          dimOpacity: 0.48,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's7-ticker-popover',
        atFrame: 576,
        headerTitle: 'Di-Hover Tetap Berjalan Mulus + Tampilkan 5 Prioritas',
        headerSubtitle: 'Popover merangkum 5 gangguan paling mendesak beserta link View All Alerts',
        camera: { scale: 1.44, unionSelectors: ['#alert-ticker-card', '#alert-ticker-popover'], easeFrames: 14 },
        spotlight: {
          unionSelectors: ['#alert-ticker-card', '#alert-ticker-popover'],
          tone: 'amber',
          label: 'ACTIVE ALERTS • Top 5 Prioritas Teratas',
          dimOpacity: 0.45,
        },
        cursor: { selector: '#alert-ticker-card' },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'openAlertPopover' },
      },
      {
        id: 's7-jump-source',
        atFrame: 730,
        headerTitle: 'Klik 1 Alert → Langsung Melompat ke Sumber Masalah',
        headerSubtitle: 'Mengarahkan layar seketika ke mesin FIN-01 yang mengalami overtime',
        camera: { scale: 1.68, targetSelector: '[data-machine-id="L1-M3"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M3"]',
          tone: 'red',
          label: 'Sumber Masalah • FIN-01 Overtime',
          dimOpacity: 0.48,
        },
        cursor: { selector: '[data-machine-id="L1-M3"]', clickRipple: true },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's7-all-alerts',
        atFrame: 853,
        headerTitle: 'Klik View All Alerts — Audit Seluruh Gangguan Terkumpul',
        headerSubtitle: 'Lengkap dengan filter kategori, pencarian & paginasi',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'Active System Alerts • Daftar Audit Gangguan',
          dimOpacity: 0.38,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openAllErrorsModal' },
      },
      {
        id: 's7-all-normal',
        atFrame: 970,
        headerTitle: 'Saat Seluruh Lini Sehat — Banner Otomatis Hijau',
        headerSubtitle: 'Menampilkan status "All systems normal" yang menenangkan operator',
        camera: { scale: 1.75, targetSelector: '#alert-ticker-card', easeFrames: 14 },
        spotlight: {
          selector: '#alert-ticker-card',
          tone: 'emerald',
          label: 'All systems normal • 0 Alerts',
          dimOpacity: 0.46,
        },
        sfx: 'success-chime',
        sfxVolume: 0.32,
        action: { type: 'setAlertNormal' },
      },
    ],
  },

  // SCENE 8 (dur=1590 | hook 8..365 | main 377..1572)
  8: {
    sceneNumber: 8,
    transitionAfter: 'slide-bottom',
    beats: [
      {
        id: 's8-hook',
        atFrame: 0,
        headerTitle: 'Tutup-Buka Popup Utama Hanya Membuang Waktu',
        headerSubtitle: 'Di sini setiap popup riwayat terbuka bertumpuk menjaga konteks tabel',
        camera: { scale: 1.05, targetSelector: '#secondary-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'sky',
          label: 'Arsitektur Stacked Popup • Tabel Induk Tetap Utuh di Belakang',
          dimOpacity: 0.35,
        },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'openStackedHistory', parentModal: 'trolley', targetId: 'TR-101' },
      },
      {
        id: 's8-kpi-audit-tables',
        atFrame: 377,
        headerTitle: '4 Tabel Audit Terpusat Langsung dari Header KPI',
        headerSubtitle: 'Akses cepat Trolley, Machine, Sensor & Low Battery dalam 1 klik',
        legendTitle: 'Audit 1-Klik KPI',
        legendItems: [
          { label: 'Trolley: Used/Unused', tone: 'emerald' },
          { label: 'Machine & Sensor', tone: 'sky' },
          { label: 'Low Batt → Lompat Fisik', tone: 'red' },
        ],
        camera: { scale: 1.48, targetSelector: '#kpi-grid', easeFrames: 14 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'sky',
          label: 'Header KPI • 4 Tabel Audit Terpusat + Low Batt',
          dimOpacity: 0.42,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'closeModals', clearSearch: true },
      },
      {
        id: 's8-trolley-table',
        atFrame: 496,
        headerTitle: 'TROLLEY — Klasifikasi Armada Used dan Unused',
        headerSubtitle: 'Memisahkan troli yang sedang membawa Order ID vs yang bebas tugas',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'All Trolleys • Used vs Unused',
          dimOpacity: 0.36,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'trolley' },
      },
      {
        id: 's8-machine-table',
        atFrame: 598,
        headerTitle: 'MACHINE — Status Mesin Beserta Slot IN/OUT & Antrian',
        headerSubtitle: 'Pantau kapasitas tiap mesin, operator, timer & badge antrian',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 10 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'All Machines • Ringkasan Slot & Antrian',
          dimOpacity: 0.36,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'machine' },
      },
      {
        id: 's8-sensor-table',
        atFrame: 714,
        headerTitle: 'SENSOR — Mengecek Status Seluruh Reader AR27',
        headerSubtitle: 'Daftar lengkap Sensor ID, IP address, koneksi Ethernet/Wi-Fi & posisi',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 10 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'All Sensors • Reader AR27 Online & Offline',
          dimOpacity: 0.36,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'sensor' },
      },
      {
        id: 's8-stacked-trolley-hist',
        atFrame: 815,
        headerTitle: 'Klik Baris → Popup Riwayat Muncul Bertumpuk di Atas Tabel',
        headerSubtitle: 'Jejak pergerakan TR-101 & paginasi 10–50 baris tetap ringan',
        camera: { scale: 1.12, targetSelector: '#secondary-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'sky',
          label: 'TROLLEY HISTORY • Bertumpuk & Terpaginasi 10-50 Baris',
          dimOpacity: 0.36,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openStackedHistory', parentModal: 'trolley', targetId: 'TR-101' },
      },
      {
        id: 's8-stacked-sensor-hist',
        atFrame: 925,
        headerTitle: 'Riwayat ONLINE / OFFLINE Sensor & Siklus Mesin Lengkap',
        headerSubtitle: 'Menutup riwayat langsung kembali ke daftar tabel tanpa ulang filter',
        camera: { scale: 1.12, targetSelector: '#secondary-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'purple',
          label: 'SENSOR HISTORY • Log Transisi Online/Offline & Durasi',
          dimOpacity: 0.36,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'openStackedHistory', parentModal: 'sensor', targetId: 'L1-M2', slotType: 'in' },
      },
      {
        id: 's8-lowbatt-list',
        atFrame: 1322,
        headerTitle: 'Daftar LOW BATT — Identifikasi Troli Baterai Kritis',
        headerSubtitle: 'Klik 1 baris untuk mengarahkan teknisi langsung ke lokasi fisik troli',
        camera: { scale: 1.10, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'red',
          label: 'LOW BATTERY • Klik TR-602 → Lompat ke Lokasi Fisik',
          dimOpacity: 0.38,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'openKpiModal', modal: 'battery' },
      },
      {
        id: 's8-lowbatt-jump',
        atFrame: 1425,
        headerTitle: 'Langsung Melompat ke Lokasi Fisik Troli (BAY C-02)',
        headerSubtitle: 'Mempercepat penggantian baterai sebelum sinyal terputus',
        camera: { scale: 1.72, targetSelector: '[data-bay-code="C-02"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="C-02"]',
          tone: 'red',
          label: 'TR-602 (12%) • Replace Battery di BAY C-02',
          dimOpacity: 0.48,
        },
        cursor: { selector: '[data-bay-code="C-02"]', clickRipple: true },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'jumpLowBattBay', bayCode: 'C-02' },
      },
    ],
  },

  // SCENE 9 (dur=1333 | hook 8..322 | main 334..1315)
  9: {
    sceneNumber: 9,
    transitionAfter: 'slide-right',
    beats: [
      {
        id: 's9-hook',
        atFrame: 0,
        headerTitle: 'Ada Komplain Kualitas pada 1 Batch Produksi?',
        headerSubtitle: 'Telusuri mesin & troli pembawa dari hulu ke hilir dalam hitungan detik',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's9-today-order',
        atFrame: 334,
        headerTitle: '1 Klik Lewat Today Order dengan Swatch Warna Kain',
        headerSubtitle: 'Setiap batch order menampilkan warna kain aktual untuk verifikasi cepat',
        legendTitle: 'Pelacakan Order',
        legendItems: [
          { label: 'Swatch Warna Kain', tone: 'sky' },
          { label: 'Order IN → Output', tone: 'emerald' },
          { label: 'Storage Transit', tone: 'amber' },
        ],
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'Today Order • Swatch Warna + Material + Progress',
          dimOpacity: 0.36,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'order' },
      },
      {
        id: 's9-order-flow',
        atFrame: 467,
        headerTitle: 'Diagram Order Process Flow dari Order IN sampai Output',
        headerSubtitle: 'Visualisasi lengkap setiap tahapan mesin yang dilalui batch ORD-083',
        camera: { scale: 1.08, targetSelector: '#secondary-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'sky',
          label: 'ORDER PROCESS FLOW • ORD-083 (Cotton 30s • Teal #06)',
          dimOpacity: 0.36,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-timing-trolleys',
        atFrame: 720,
        headerTitle: 'Tanggal, Jam IN/OUT, Durasi Hijau/Merah & Troli Tersimpan',
        headerSubtitle: 'Durasi merah menandakan overtime dan troli slot IN/OUT tetap tercatat',
        camera: { scale: 1.48, targetSelector: '#secondary-modal .order-node--danger', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .order-node--danger',
          tone: 'red',
          label: 'FIN-01 OVER TARGET • IN/OUT + Durasi Merah + TR-109',
          dimOpacity: 0.45,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-storage-transit',
        atFrame: 997,
        headerTitle: 'Termasuk Saat Antri di Storage Transit Gudang (ORD-113)',
        headerSubtitle: 'Menampilkan node perantara saat batch transit di area penyangga',
        camera: { scale: 1.38, targetSelector: '#secondary-modal .order-node--intermediate', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .order-node--intermediate',
          tone: 'amber',
          label: 'Node STORAGE TRANSIT • Troli Antri di Gudang B-01',
          dimOpacity: 0.44,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-113', scrollBodyTop: 0 },
      },
      {
        id: 's9-process-history',
        atFrame: 1110,
        headerTitle: 'Process History — Kejadian Terbaru Disorot Teratas',
        headerSubtitle: 'Urutan lengkap waktu dan status pergerakan order dari awal hingga akhir',
        camera: { scale: 1.24, targetSelector: '#secondary-modal .order-history-panel', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .order-history-panel',
          tone: 'sky',
          label: 'PROCESS HISTORY • Kejadian Terbaru Disorot di Baris Atas',
          dimOpacity: 0.42,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 420 },
      },
    ],
  },

  // SCENE 10 (dur=938 | hook 8..223 | main 235..920)
  10: {
    sceneNumber: 10,
    transitionAfter: 'slide-right',
    beats: [
      {
        id: 's10-hook',
        atFrame: 0,
        headerTitle: 'Cegah Gudang Penuh Sesak & Troli Baterai Kritis Lolos',
        headerSubtitle: 'Kontrol kapasitas penyangga gudang sebelum menghambat jalur produksi',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's10-storage-overview',
        atFrame: 235,
        headerTitle: 'Tab Trolley Storage — Tingkat Keterisian Zona Real-Time',
        headerSubtitle: 'Pantau STORAGE A, STORAGE B, dan STORAGE C dalam satu pandangan',
        legendTitle: 'Status Bay Gudang',
        legendItems: [
          { label: 'Hijau: Siap Pakai', tone: 'emerald' },
          { label: 'Kuning: Transit', tone: 'amber' },
          { label: 'Merah: Ganti Baterai', tone: 'red' },
        ],
        camera: { scale: 1.0, easeFrames: 14 },
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's10-high-load-warning',
        atFrame: 382,
        headerTitle: 'Peringatan Kepadatan Tinggi & Jumlah Troli Low Battery',
        headerSubtitle: 'Sidebar kapasitas menyorot zona HIGH LOAD maupun peringatan LOW BATT',
        camera: { scale: 1.56, targetSelector: '#storage-area-2 .storage-sidebar', easeFrames: 14 },
        spotlight: {
          selector: '#storage-area-2 .storage-sidebar',
          tone: 'amber',
          label: 'STORAGE B • HIGH LOAD 75% (6/8 Bays)',
          dimOpacity: 0.46,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'storage', scrollTop: 120 },
      },
      {
        id: 's10-filter-carousel',
        atFrame: 515,
        headerTitle: 'Filter Cepat & Carousel Horizontal untuk Puluhan Bay',
        headerSubtitle: 'Saring status Ready, Transit, Empty Bay & Low Batt secara instan',
        camera: { scale: 1.48, targetSelector: '#floor-subbar', easeFrames: 14 },
        spotlight: {
          selector: '#floor-subbar',
          tone: 'sky',
          label: 'Filter Cepat Status Bay Storage',
          dimOpacity: 0.42,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'scrollStorageCarousel', areaId: 'storage-area-2', deltaPx: 220 },
      },
      {
        id: 's10-transit-vs-lowbatt',
        atFrame: 650,
        headerTitle: 'Bedakan Troli Siap Pakai, Transit & Wajib Ganti Baterai',
        headerSubtitle: 'Unit baterai kritis langsung terdeteksi agar tidak lolos ke produksi',
        camera: { scale: 1.62, targetSelector: '[data-bay-code="C-02"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="C-02"]',
          tone: 'red',
          label: 'BAY C-02 • TR-602 (12% • Wajib Ganti Baterai)',
          dimOpacity: 0.48,
        },
        cursor: { selector: '[data-bay-code="C-02"]' },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'scrollStorageCarousel', areaId: 'storage-area-3', deltaPx: 0, bayTooltipCode: 'C-02' },
      },
    ],
  },

  // SCENE 11 (dur=1143 | hook 8..286 | main 298..1125)
  11: {
    sceneNumber: 11,
    transitionAfter: 'fade',
    beats: [
      {
        id: 's11-hook',
        atFrame: 0,
        headerTitle: 'Troli Tiba-Tiba Hilang Sinyal di Tengah Shift?',
        headerSubtitle: 'Kapan hilangnya, di gateway mana terakhir terbaca, atau habis baterai?',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's11-badge-counter',
        atFrame: 335,
        headerTitle: 'Otomatis Dipisahkan ke Tab Missing dengan Badge Merah',
        headerSubtitle: 'Begitu sinyal BLE terputus, aset bermasalah langsung terisolasi',
        legendTitle: 'Audit Forensik',
        legendItems: [
          { label: 'Gateway & RSSI Terakhir', tone: 'sky' },
          { label: '>24 Jam → Eskalasi Ungu', tone: 'purple' },
          { label: 'Mark Found → Pulih', tone: 'emerald' },
        ],
        camera: { scale: 1.62, targetSelector: '#tab-missing-troli', easeFrames: 14 },
        spotlight: {
          selector: '#tab-missing-troli',
          tone: 'red',
          label: 'Tab Missing Trolley • Badge Penghitung Merah',
          dimOpacity: 0.48,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's11-forensic-4panels',
        atFrame: 492,
        headerTitle: '4 Panel Forensik + Eskalasi Ungu Otomatis > 24 Jam',
        headerSubtitle: 'Gateway, RSSI terakhir, stempel waktu hilang & kondisi baterai terakhir',
        camera: { scale: 1.32, targetSelector: '[data-missing-id="TR-108"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-missing-id="TR-108"]',
          tone: 'purple',
          label: 'TR-108 OVERDUE • 3D 4H • 4 Panel Forensik Lengkap',
          dimOpacity: 0.44,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's11-audit-log',
        atFrame: 830,
        headerTitle: 'Popup Audit Log untuk Investigasi Fisik di Lapangan',
        headerSubtitle: 'Menampilkan kronologi pergerakan terakhir sebelum sinyal terputus',
        camera: { scale: 1.14, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'AUDIT LOG & INSPECTION • TR-108',
          dimOpacity: 0.40,
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openMissingAudit', trolleyId: 'TR-108' },
      },
      {
        id: 's11-locate-storage',
        atFrame: 925,
        headerTitle: 'Lacak Bay Terakhir di Storage dengan 1 Klik',
        headerSubtitle: 'Mengarahkan teknisi langsung menuju posisi bay terakhir di gudang',
        camera: { scale: 1.62, targetSelector: '[data-bay-code="A-04"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="A-04"]',
          tone: 'sky',
          label: 'TR-404 • Lacak Bay Terakhir (BAY A-04)',
          dimOpacity: 0.46,
        },
        sfx: 'click-ui',
        sfxVolume: 0.28,
        action: { type: 'locateMissingBay', bayCode: 'A-04' },
      },
      {
        id: 's11-mark-found',
        atFrame: 1030,
        headerTitle: 'Tekan Mark Found → Unit Dipulihkan Kembali ke Pool Aktif',
        headerSubtitle: 'Badge tab berkurang otomatis disertai konfirmasi toast',
        camera: { scale: 1.08, targetSelector: '#toast-region', easeFrames: 12 },
        spotlight: {
          selector: '#toast-region',
          tone: 'emerald',
          label: 'TR-108 Restored to Active Pool',
          dimOpacity: 0.35,
        },
        sfx: 'success-chime',
        sfxVolume: 0.32,
        action: { type: 'resolveMissing', trolleyId: 'TR-108' },
      },
    ],
  },

  // SCENE 12 CLOSING (dur=1018 | closing VO 8..898 | tail hold to 1018)
  12: {
    sceneNumber: 12,
    transitionAfter: 'fade',
    beats: [
      {
        id: 's12-recap-floor',
        atFrame: 0,
        headerTitle: 'Visibilitas Produksi Secara Real-Time',
        headerSubtitle: 'Pantau seluruh lini, mesin paralel & status troli dalam satu layar',
        camera: { scale: 1.0 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's12-recap-search',
        atFrame: 105,
        headerTitle: 'Pelacakan Instan Lewat Smart Search & Radar Alarm',
        headerSubtitle: 'Temukan troli, mesin & order lintas tab dalam 1 detik',
        camera: { scale: 1.45, targetSelector: '#trolley-search-box', easeFrames: 14 },
        spotlight: {
          selector: '#trolley-search-box',
          tone: 'sky',
          label: 'Smart Search + Alert Ticker Terpusat',
          dimOpacity: 0.40,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.24,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's12-recap-journey',
        atFrame: 215,
        headerTitle: 'Riwayat Bertumpuk per Order, Mesin, Sensor & Troli',
        headerSubtitle: 'Audit komplain kualitas & histori aset dengan cepat dan lengkap',
        camera: { scale: 1.08, targetSelector: '#secondary-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'amber',
          label: 'Order Process Flow & Riwayat Terpadu',
          dimOpacity: 0.35,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.24,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's12-recap-zoomout',
        atFrame: 330,
        headerTitle: 'Semua Terintegrasi Mengikuti Skala Pabrik Anda',
        headerSubtitle: 'Fleksibel dari pabrik kecil hingga puluhan lini produksi',
        camera: { scale: 1.0, easeFrames: 14 },
        sfx: 'whoosh-soft',
        sfxVolume: 0.24,
        action: { type: 'closeModals', clearSearch: true },
      },
    ],
  },
};

