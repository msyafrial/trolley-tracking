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
  | { type: 'execSearchNoModal'; query: string }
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
  | { type: 'scrollStorageCarousel'; areaId: string; deltaPx: number; bayTooltipCode?: string; scrollTop?: number }
  | { type: 'openMissingAudit'; trolleyId: string }
  | { type: 'locateMissingBay'; bayCode: string }
  | { type: 'resolveMissing'; trolleyId: string };

export interface CameraTarget {
  scale: number;
  targetSelector?: string;
  unionSelectors?: string[];
  easeFrames?: number;
  /** Deterministic slow Ken Burns zoom drift added smoothly across the beat (e.g. 0.05) */
  driftScale?: number;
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

export interface PreClickCue {
  selector: string;
  /** Frames spent gliding pointer and firing animated click + click SFX before activeBeat.action executes */
  delayFrames?: number;
  offsetX?: number;
  offsetY?: number;
  /** Optional setup state to show while gliding & clicking before activeBeat.action runs */
  setupAction?: DashboardAction;
  sfxVolume?: number;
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
  preClick?: PreClickCue;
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
 * Master Director Beat Script (Word-Locked 1:1 to faster-whisper aligned vo-timing-report.txt).
 * Scenes 1..11 open with animated HookMotionOverlay illustrations over a blurred dashboard backdrop,
 * then smoothly unblur right as live DOM choreography begins.
 */
export const SCENE_DIRECTOR_PLANS: Record<number, SceneDirectorPlan> = {
  // SCENE 1 (hook 10..516 | main 528..1259)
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
        camera: { scale: 1.0, driftScale: 0.03, easeFrames: 16 },
        sfx: 'whoosh-soft',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-stage-1-knitting',
        atFrame: 788,
        headerTitle: 'Stage 1 Knitting — Tahap Awal Perajutan',
        headerSubtitle: 'Memantau seluruh mesin rajut dan aliran troli di kolom Stage 1',
        legendTitle: 'Urutan Stage',
        legendItems: [
          { label: 'Stage 1: Knitting', tone: 'sky' },
          { label: 'Stage 2: Dyeing', tone: 'purple' },
          { label: 'Stage 3: Finishing', tone: 'amber' },
        ],
        camera: { scale: 1.36, targetSelector: '#line-1 [data-stage="knitting"]', easeFrames: 12 },
        spotlight: {
          unionSelectors: ['.stage-pill--knitting', '#line-1 [data-stage="knitting"]'],
          tone: 'sky',
          label: 'Stage 1 • Knitting Machines (Rajut)',
          dimOpacity: 0.45,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-stage-2-dyeing',
        atFrame: 834,
        headerTitle: 'Stage 2 Dyeing — Tahap Celup & Pewarnaan',
        headerSubtitle: 'Berlanjut otomatis ke kolom tengah Stage 2 Dyeing Machines',
        camera: { scale: 1.36, targetSelector: '#line-1 [data-stage="dyeing"]', easeFrames: 12 },
        spotlight: {
          unionSelectors: ['.stage-pill--dyeing', '#line-1 [data-stage="dyeing"]'],
          tone: 'purple',
          label: 'Stage 2 • Dyeing Machines (Celup)',
          dimOpacity: 0.45,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-stage-3-finishing',
        atFrame: 872,
        headerTitle: 'Stage 3 Finishing — Penyelesaian Akhir Batch',
        headerSubtitle: 'Berakhir di kolom kanan Stage 3 Finishing sebelum siap output',
        camera: { scale: 1.36, targetSelector: '#line-1 [data-stage="finishing"]', easeFrames: 12 },
        spotlight: {
          unionSelectors: ['.stage-pill--finishing', '#line-1 [data-stage="finishing"]'],
          tone: 'amber',
          label: 'Stage 3 • Finishing Machines (Akhir)',
          dimOpacity: 0.45,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-stages-all-3',
        atFrame: 922,
        headerTitle: 'Ketiga Stage Tersusun Horizontal Kiri ke Kanan',
        headerSubtitle: 'Stage 1 Knitting → Stage 2 Dyeing → Stage 3 Finishing dalam 1 pandangan',
        camera: { scale: 1.0, easeFrames: 14 },
        spotlight: {
          selector: '.stage-headers',
          tone: 'sky',
          label: 'Stage 1 Knitting → Stage 2 Dyeing → Stage 3 Finishing',
          dimOpacity: 0.36,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.24,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-single-machine-stage',
        atFrame: 1022,
        headerTitle: 'Fleksibel: Mulai dari 1 Mesin per Stage',
        headerSubtitle: 'Satu jalur berurutan KNT-02 → DYE-02 → FIN-02 tampil bersih dan linear',
        legendTitle: 'Skala Dinamis',
        legendItems: [
          { label: '1 Mesin / Stage', tone: 'emerald' },
          { label: 'Banyak Mesin Paralel', tone: 'purple' },
        ],
        camera: { scale: 1.22, targetSelector: '#line-2', easeFrames: 12 },
        spotlight: {
          selector: '#line-2',
          tone: 'emerald',
          label: 'LINE 02 • 1 Mesin per Stage (Knitting → Dyeing → Finishing)',
          dimOpacity: 0.45,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's1-multi-machine-scale',
        atFrame: 1074,
        headerTitle: 'Hingga Banyak Mesin Paralel Tersusun Otomatis',
        headerSubtitle: 'Puluhan mesin paralel dalam satu lini otomatis tersusun vertikal rapi',
        camera: { scale: 1.32, targetSelector: '#line-4 [data-stage="dyeing"]', easeFrames: 14 },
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

  // SCENE 2 (hook 8..171 | main 183..732)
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
        camera: { scale: 1.0, easeFrames: 14 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Single Source of Truth • 5 KPI Global Konsisten',
          dimOpacity: 0.44,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'produksi', scrollTop: 0 },
      },
      {
        id: 's2-tab-storage',
        atFrame: 453,
        headerTitle: 'Pindah ke Trolley Storage — Angka Tetap Identik',
        headerSubtitle: 'Tidak berubah satu digit pun saat beralih ke area gudang',
        camera: { scale: 1.0, easeFrames: 12 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Tab Trolley Storage • Angka KPI Tetap Sama Persis',
          dimOpacity: 0.40,
        },
        preClick: { selector: '#tab-troli-storage', delayFrames: 12 },
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's2-tab-missing',
        atFrame: 495,
        headerTitle: 'Pindah ke Missing Trolley — Data Tetap Konsisten',
        headerSubtitle: 'Seluruh metrik order, troli, mesin & sensor tetap akurat',
        camera: { scale: 1.0, easeFrames: 12 },
        spotlight: {
          selector: '#kpi-grid',
          tone: 'emerald',
          label: 'Tab Missing Trolley • Data Tetap Sinkron 100%',
          dimOpacity: 0.40,
        },
        preClick: { selector: '#tab-missing-troli', delayFrames: 12 },
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's2-kpi-clickable',
        atFrame: 630,
        headerTitle: 'Setiap Kartu KPI Bisa Diklik untuk Audit Detail',
        headerSubtitle: 'Buka tabel lengkap troli, mesin, sensor, low batt & order',
        camera: { scale: 1.12, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'Klik Kartu KPI → Langsung Buka Tabel Audit Detail',
          dimOpacity: 0.38,
        },
        preClick: {
          selector: '#kpi-card-trolley',
          delayFrames: 14,
          setupAction: { type: 'setTab', tab: 'produksi', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'trolley' },
      },
    ],
  },

  // SCENE 3 SPOTLIGHT (hook 8..425 | main 437..2263)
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
        headerSubtitle: 'Jangan scroll manual — tekan Control K untuk langsung fokus pencarian',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.30,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's3-always-ready',
        atFrame: 437,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Smart Search Utama Selalu Siap di Semua Tab',
        headerSubtitle: 'Posisi seragam di Production, Storage, maupun Missing Trolley',
        legendTitle: 'Smart Search',
        legendItems: [
          { label: 'Ctrl + K Fokus', tone: 'amber' },
          { label: 'Troli • Mesin • Order', tone: 'sky' },
        ],
        camera: { scale: 1.58, targetSelector: '#trolley-search-box', easeFrames: 14 },
        spotlight: {
          selector: '#trolley-search-box',
          tone: 'sky',
          label: 'Konsisten di Semua Tab Dashboard (Ctrl + K)',
          dimOpacity: 0.42,
        },
        keycap: { keys: ['Ctrl', 'K'], caption: 'Smart Search Siap Pakai', durationFrames: 64 },
        sfx: 'keycap-tap',
        sfxVolume: 0.32,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's3-type-tr1',
        atFrame: 606,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Ketik Kode Troli (TR-1) → Saran Troli Langsung Muncul',
        headerSubtitle: 'Dropdown otomatis memfilter troli terdekat dalam sekejap',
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
          label: 'Ketik "TR-1" → Rekomendasi Troli Terdekat',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'typeSuggest', text: 'TR-1', typingFrames: 20 },
      },
      {
        id: 's3-type-dye',
        atFrame: 694,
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
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'typeSuggest', text: 'DYE', typingFrames: 16 },
      },
      {
        id: 's3-type-ord08',
        atFrame: 764,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Maksimal 5 Rekomendasi Terdekat + Highlight Karakter Cocok',
        headerSubtitle: 'Menampilkan top 5 kecocokan untuk ORD-08 lengkap dengan sorotan karakter',
        camera: { scale: 1.72, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'purple',
          label: 'Ketik "ORD-08" → 5 Rekomendasi Terdekat + Highlight Cocok',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'typeSuggest', text: 'ORD-08', typingFrames: 20 },
      },
      {
        id: 's3-type-tr14-fuzzy',
        atFrame: 1084,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Tetap Akurat Saat Typo atau Singkatan Kode (TR14)',
        headerSubtitle: 'Pencarian fuzzy tetap menemukan TR-104 meski tanpa tanda hubung',
        camera: { scale: 1.75, unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'], easeFrames: 10 },
        spotlight: {
          unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
          tone: 'amber',
          label: 'Typo / Singkatan "tr14" → Tetap Temukan TR-104',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.28,
        action: { type: 'typeSuggest', text: 'tr14', typingFrames: 18 },
      },
      {
        id: 's3-type-notfound',
        atFrame: 1214,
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
        atFrame: 1312,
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
        atFrame: 1452,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Klik Saran / Search / Enter → Target Disorot & Area Lain Meredup',
        headerSubtitle: 'Layar menggulir fokus ke target sekaligus meredupkan kartu lainnya',
        camera: { scale: 1.48, targetSelector: '[data-machine-id="L1-M1"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M1"]',
          tone: 'sky',
          label: 'Hasil Pencarian ORD-080 • KNT-01 Disorot Terang',
          dimOpacity: 0.46,
        },
        preClick: {
          selector: '#search-submit-btn',
          delayFrames: 16,
          setupAction: { type: 'typeSuggest', text: 'ORD-080', typingFrames: 1 },
        },
        keycap: { keys: ['Enter'], caption: 'Eksekusi Pencarian', durationFrames: 55 },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'execSearch', query: 'ORD-080' },
      },
      {
        id: 's3-queue-tr113',
        atFrame: 1732,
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
        atFrame: 1936,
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
        atFrame: 2012,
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
        atFrame: 2096,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Escape Pertama → Tutup Popup dengan Cepat',
        headerSubtitle: 'Menutup popup antrian sambil mempertahankan fokus hasil cari',
        camera: { scale: 1.15, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        keycap: { keys: ['Esc'], caption: 'Esc #1 • Tutup Popup', durationFrames: 42 },
        sfx: 'keycap-tap',
        sfxVolume: 0.34,
        action: { type: 'execSearch', query: 'TR-113' },
      },
      {
        id: 's3-esc-1-closed',
        atFrame: 2138,
        headerBadge: 'FITUR UNGGULAN • 03',
        headerTitle: 'Popup Tertutup — Hasil Cari Masih Disorot di Lantai',
        headerSubtitle: 'DYE-01A tetap disorot sebelum reset pencarian pada Escape kedua',
        camera: { scale: 1.32, targetSelector: '[data-machine-id="L1-M2"]', easeFrames: 12 },
        spotlight: {
          selector: '[data-machine-id="L1-M2"]',
          tone: 'sky',
          label: 'Popup Ditutup • Sorotan Pencarian Masih Aktif',
          dimOpacity: 0.40,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.22,
        action: { type: 'execSearchNoModal', query: 'TR-113' },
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

  // SCENE 4 (hook 8..284 | main 296..1008)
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
        atFrame: 445,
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
        atFrame: 509,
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
        atFrame: 616,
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
        atFrame: 710,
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

  // SCENE 5 (hook 8..266 | main 278..1213)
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
        id: 's5-main-intro',
        atFrame: 278,
        headerTitle: 'Pemisahan Status Sensor Slot & Muatan Secara Tegas',
        headerSubtitle: 'Operator mengenali status slot READY, OFFLINE & EMPTY dalam sekejap',
        camera: { scale: 1.0, easeFrames: 14 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's5-ready',
        atFrame: 364,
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
        atFrame: 484,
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
        atFrame: 618,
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
        atFrame: 858,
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
        atFrame: 940,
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
        atFrame: 1095,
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

  // SCENE 6 (hook 8..237 | main 249..1208)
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
        id: 's6-main-intro',
        atFrame: 249,
        headerTitle: 'Cukup Arahkan Kursor — Tanpa Klik, Tanpa Pindah Halaman',
        headerSubtitle: 'Sorot langsung ke bingkai luar slot atau ikon troli di lantai produksi',
        camera: { scale: 1.35, targetSelector: '[data-slot-trolley="TR-104"]', easeFrames: 12 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's6-sensor-tooltip',
        atFrame: 282,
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
        atFrame: 647,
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
        atFrame: 1002,
        headerTitle: 'Klik Badge Antrian QUE → Daftar Seluruh Troli Menunggu',
        headerSubtitle: 'Urutan antrian lengkap beserta tooltip detail di tiap barisnya',
        camera: { scale: 1.18, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'TROLLEY IN QUEUE • Tooltip Tetap Aktif di Setiap Baris',
          dimOpacity: 0.40,
        },
        preClick: {
          selector: '[data-queue-machine="L1-M2"]',
          delayFrames: 16,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openQueueModal', machineId: 'L1-M2', hoverRowSelector: '[data-queue-trolley-id="TR-113"]' },
      },
    ],
  },

  // SCENE 7 (hook 8..305 | main 317..1140)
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
        atFrame: 605,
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
        atFrame: 724,
        headerTitle: 'Klik 1 Alert → Langsung Melompat ke Sumber Masalah',
        headerSubtitle: 'Mengarahkan layar seketika ke mesin FIN-01 yang mengalami overtime',
        camera: { scale: 1.68, targetSelector: '[data-machine-id="L1-M3"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-machine-id="L1-M3"]',
          tone: 'red',
          label: 'Sumber Masalah • FIN-01 Overtime',
          dimOpacity: 0.48,
        },
        preClick: {
          selector: '.alert-popover-item[data-alert-idx="0"]',
          delayFrames: 14,
          setupAction: { type: 'openAlertPopover' },
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's7-all-alerts',
        atFrame: 842,
        headerTitle: 'Klik View All Alerts — Audit Seluruh Gangguan Terkumpul',
        headerSubtitle: 'Lengkap dengan filter kategori, pencarian & paginasi',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'Active System Alerts • Daftar Audit Gangguan',
          dimOpacity: 0.38,
        },
        preClick: {
          selector: '#alert-popover-open-all',
          delayFrames: 14,
          setupAction: { type: 'openAlertPopover' },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openAllErrorsModal' },
      },
      {
        id: 's7-all-normal',
        atFrame: 965,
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

  // SCENE 8 (hook 8..365 | main 377..1572)
  8: {
    sceneNumber: 8,
    transitionAfter: 'slide-bottom',
    beats: [
      {
        id: 's8-hook',
        atFrame: 0,
        headerTitle: 'Tutup-Buka Popup Utama Hanya Membuang Waktu',
        headerSubtitle: 'Popup riwayat terbuka bertumpuk menjaga konteks tabel induk',
        camera: { scale: 1.0 },
        sfx: 'curious-riser',
        sfxVolume: 0.28,
        action: { type: 'resetFloor', scrollTop: 0 },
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
        camera: { scale: 1.36, targetSelector: '#kpi-grid', easeFrames: 14 },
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
        atFrame: 498,
        headerTitle: 'TROLLEY — Klasifikasi Armada Used dan Unused',
        headerSubtitle: 'Memisahkan troli yang sedang membawa Order ID vs yang bebas tugas',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'All Trolleys • Used vs Unused',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '#kpi-card-trolley',
          delayFrames: 12,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'trolley' },
      },
      {
        id: 's8-machine-table',
        atFrame: 610,
        headerTitle: 'MACHINE — Status Mesin Beserta Slot IN/OUT & Antrian',
        headerSubtitle: 'Pantau kapasitas tiap mesin, operator, timer & badge antrian',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 10 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'All Machines • Ringkasan Slot & Antrian',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '#kpi-card-machine',
          delayFrames: 12,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'machine' },
      },
      {
        id: 's8-sensor-table',
        atFrame: 728,
        headerTitle: 'SENSOR — Mengecek Status Seluruh Reader AR27',
        headerSubtitle: 'Daftar lengkap Sensor ID, IP address, koneksi Ethernet/Wi-Fi & posisi',
        camera: { scale: 1.08, targetSelector: '#detail-modal .modal-card', easeFrames: 10 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'emerald',
          label: 'All Sensors • Reader AR27 Online & Offline',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '#kpi-card-sensor',
          delayFrames: 12,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'sensor' },
      },
      {
        id: 's8-stacked-trolley-hist',
        atFrame: 858,
        headerTitle: 'Klik Baris Troli → Jejak Trolley History Bertumpuk',
        headerSubtitle: 'Histori pergerakan TR-101 tetap menjaga konteks tabel induk',
        camera: { scale: 1.12, targetSelector: '#secondary-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'sky',
          label: 'TROLLEY HISTORY • Bertumpuk di Atas Tabel Induk',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '[data-trolley-jump-id="TR-101"]',
          delayFrames: 14,
          setupAction: { type: 'openKpiModal', modal: 'trolley' },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openStackedHistory', parentModal: 'trolley', targetId: 'TR-101' },
      },
      {
        id: 's8-stacked-machine-hist',
        atFrame: 940,
        headerTitle: 'Siklus Mesin Lengkap → Machine History FIN-01',
        headerSubtitle: 'Melihat riwayat seluruh batch & status mesin tanpa menutup daftar',
        camera: { scale: 1.12, targetSelector: '#secondary-modal .modal-card', easeFrames: 10 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'amber',
          label: 'MACHINE HISTORY • Log Siklus Produksi FIN-01',
          dimOpacity: 0.36,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'openStackedHistory', parentModal: 'machine', targetId: 'L1-M3' },
      },
      {
        id: 's8-stacked-sensor-hist',
        atFrame: 992,
        headerTitle: 'Riwayat ONLINE / OFFLINE Sensor + Paginasi 10–50 Baris',
        headerSubtitle: 'Log transisi koneksi reader & kontrol paginasi ringan untuk data besar',
        camera: { scale: 1.12, targetSelector: '#secondary-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'purple',
          label: 'SENSOR HISTORY • Log Online/Offline & Paginasi 10-50 Baris',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '[data-sensor-jump-machine="L1-M2"][data-sensor-jump-slot="in"]',
          delayFrames: 14,
          setupAction: { type: 'openKpiModal', modal: 'sensor' },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openStackedHistory', parentModal: 'sensor', targetId: 'L1-M2', slotType: 'in' },
      },
      {
        id: 's8-lowbatt-list',
        atFrame: 1352,
        headerTitle: 'Daftar LOW BATT — Identifikasi Troli Baterai Kritis',
        headerSubtitle: 'Klik 1 baris untuk mengarahkan teknisi langsung ke lokasi fisik troli',
        camera: { scale: 1.10, targetSelector: '#detail-modal .modal-card', easeFrames: 12 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'red',
          label: 'LOW BATTERY • Klik TR-602 → Lompat ke Lokasi Fisik',
          dimOpacity: 0.38,
        },
        preClick: {
          selector: '#kpi-card-battery',
          delayFrames: 12,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'openKpiModal', modal: 'battery' },
      },
      {
        id: 's8-lowbatt-jump',
        atFrame: 1402,
        headerTitle: 'Langsung Melompat ke Lokasi Fisik Troli (BAY C-02)',
        headerSubtitle: 'Mempercepat penggantian baterai sebelum sinyal terputus',
        camera: { scale: 1.72, targetSelector: '[data-bay-code="C-02"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="C-02"]',
          tone: 'red',
          label: 'TR-602 (12%) • Replace Battery di BAY C-02',
          dimOpacity: 0.48,
        },
        preClick: {
          selector: '[data-trolley-jump-id="TR-602"]',
          delayFrames: 14,
          setupAction: { type: 'openKpiModal', modal: 'battery' },
        },
        sfx: 'zoom-in',
        sfxVolume: 0.30,
        action: { type: 'jumpLowBattBay', bayCode: 'C-02' },
      },
    ],
  },

  // SCENE 9 (hook 8..322 | main 334..1315)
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
        preClick: {
          selector: '#kpi-card-order',
          delayFrames: 14,
          setupAction: { type: 'resetFloor', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openKpiModal', modal: 'order' },
      },
      {
        id: 's9-order-flow',
        atFrame: 472,
        headerTitle: 'Diagram Order Process Flow dari Order IN sampai Output',
        headerSubtitle: 'Visualisasi lengkap setiap tahapan mesin yang dilalui batch ORD-083',
        camera: { scale: 1.08, targetSelector: '#secondary-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .modal-card',
          tone: 'sky',
          label: 'ORDER PROCESS FLOW • ORD-083 (Cotton 30s • Teal #06)',
          dimOpacity: 0.36,
        },
        preClick: {
          selector: '[data-order-journey-id="ORD-083"]',
          delayFrames: 14,
          setupAction: { type: 'openKpiModal', modal: 'order' },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-duration-green',
        atFrame: 650,
        headerTitle: 'Tanggal, Jam IN/OUT & Durasi Hijau Jika Sesuai Target',
        headerSubtitle: 'Stage selesai dalam batas waktu target ditandai durasi hijau terang',
        camera: {
          scale: 1.54,
          targetSelector: '#secondary-modal .order-node--done:not(.order-node--endpoint)',
          easeFrames: 14,
        },
        spotlight: {
          selector: '#secondary-modal .order-node--done:not(.order-node--endpoint)',
          tone: 'emerald',
          label: 'SESUAI TARGET • IN/OUT + Durasi Hijau (00:36)',
          dimOpacity: 0.46,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-duration-red',
        atFrame: 788,
        headerTitle: 'Durasi Merah Jika Terjadi Overtime di Stage',
        headerSubtitle: 'Stage 3 FIN-01 melebihi batas target langsung ditandai merah menyala',
        camera: { scale: 1.54, targetSelector: '#secondary-modal .order-node--danger', easeFrames: 12 },
        spotlight: {
          selector: '#secondary-modal .order-node--danger',
          tone: 'red',
          label: 'OVERTIME • Durasi Merah Melewati Target (FIN-01)',
          dimOpacity: 0.48,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-trolleys-dock',
        atFrame: 852,
        headerTitle: 'Daftar Troli Slot IN & OUT Tetap Tersimpan di Tiap Stage',
        headerSubtitle: 'Riwayat troli pembawa tetap tercatat utuh meski tahapannya telah berlalu',
        camera: {
          scale: 1.24,
          unionSelectors: [
            '#secondary-modal .order-node--done:not(.order-node--endpoint)',
            '#secondary-modal .order-node--danger',
          ],
          easeFrames: 14,
        },
        spotlight: {
          unionSelectors: [
            '#secondary-modal .order-node--done:not(.order-node--endpoint)',
            '#secondary-modal .order-node--danger',
          ],
          tone: 'sky',
          label: 'Troli Slot IN & OUT Tetap Tersimpan Rapi per Stage',
          dimOpacity: 0.42,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
      },
      {
        id: 's9-storage-transit',
        atFrame: 1016,
        headerTitle: 'Termasuk Saat Antri di Storage Transit Gudang (ORD-113)',
        headerSubtitle: 'Menampilkan node perantara saat batch transit di area penyangga',
        camera: { scale: 1.38, targetSelector: '#secondary-modal .order-node--intermediate', easeFrames: 14 },
        spotlight: {
          selector: '#secondary-modal .order-node--intermediate',
          tone: 'amber',
          label: 'Node STORAGE TRANSIT • Troli Antri di Gudang B-01',
          dimOpacity: 0.44,
        },
        sfx: 'whoosh-soft',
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

  // SCENE 10 (hook 8..223 | main 235..920)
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
          { label: 'Biru: Bay Kosong', tone: 'sky' },
          { label: 'Merah: Ganti Baterai', tone: 'red' },
        ],
        camera: { scale: 1.0, easeFrames: 14 },
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's10-high-load-warning',
        atFrame: 380,
        headerTitle: 'Peringatan Kepadatan Tinggi & Jumlah Troli Low Battery',
        headerSubtitle: 'Sidebar kapasitas menyorot zona HIGH LOAD maupun peringatan LOW BATT',
        camera: { scale: 1.56, targetSelector: '#storage-area-2 .storage-sidebar', easeFrames: 14 },
        spotlight: {
          selector: '#storage-area-2 .storage-sidebar',
          tone: 'amber',
          label: 'STORAGE B • HIGH LOAD 88% (7/8 Bays)',
          dimOpacity: 0.46,
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'setTab', tab: 'storage', scrollTop: 120 },
      },
      {
        id: 's10-filter-carousel',
        atFrame: 520,
        headerTitle: 'Filter Cepat & Carousel Horizontal untuk Puluhan Bay',
        headerSubtitle: 'Saring status Ready, Transit, Empty Bay & Low Batt secara instan',
        camera: { scale: 1.48, targetSelector: '#floor-subbar', easeFrames: 14 },
        spotlight: {
          selector: '#floor-subbar',
          tone: 'sky',
          label: 'Filter Cepat Status Bay Storage & Carousel Area',
          dimOpacity: 0.42,
        },
        preClick: {
          selector: '[data-filter-kind="storage"][data-filter-val="transit"]',
          delayFrames: 12,
          setupAction: { type: 'setTab', tab: 'storage', scrollTop: 0 },
        },
        sfx: 'zoom-in',
        sfxVolume: 0.26,
        action: { type: 'scrollStorageCarousel', areaId: 'storage-area-2', deltaPx: 220 },
      },
      {
        id: 's10-bay-ready',
        atFrame: 690,
        headerTitle: 'Troli Kosong Siap Pakai (READY • Hijau)',
        headerSubtitle: 'Unit kosong ber-baterai penuh siap langsung ditarik ke lini produksi',
        camera: { scale: 1.72, targetSelector: '[data-bay-code="A-01"]', easeFrames: 10 },
        spotlight: {
          selector: '[data-bay-code="A-01"]',
          tone: 'emerald',
          label: 'BAY A-01 • READY (TR-401 Kosong Siap Pakai)',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'setTab', tab: 'storage', scrollTop: 0 },
      },
      {
        id: 's10-bay-transit',
        atFrame: 739,
        headerTitle: 'Troli Bermuatan yang Bersiap Transit (TRANSIT • Kuning)',
        headerSubtitle: 'Membawa muatan order yang menunggu giliran proses berikutnya',
        camera: { scale: 1.72, targetSelector: '[data-bay-code="B-01"]', easeFrames: 10 },
        spotlight: {
          selector: '[data-bay-code="B-01"]',
          tone: 'amber',
          label: 'BAY B-01 • TRANSIT (TR-501 Bermuatan ORD-113)',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'setTab', tab: 'storage', scrollTop: 180 },
      },
      {
        id: 's10-bay-empty',
        atFrame: 808,
        headerTitle: 'Bay Kosong Tersedia untuk Parkir Unit Baru',
        headerSubtitle: 'Slot parkir kosong yang siap menampung troli masuk gudang',
        camera: { scale: 1.72, targetSelector: '[data-bay-code="B-05"]', easeFrames: 10 },
        spotlight: {
          selector: '[data-bay-code="B-05"]',
          tone: 'sky',
          label: 'BAY B-05 • AVAILABLE (Bay Kosong Tersedia)',
          dimOpacity: 0.48,
        },
        sfx: 'hover-tick',
        sfxVolume: 0.26,
        action: { type: 'setTab', tab: 'storage', scrollTop: 180 },
      },
      {
        id: 's10-bay-lowbatt',
        atFrame: 852,
        headerTitle: 'Unit Baterai Kritis Wajib Ganti Baterai (ALERT • Merah)',
        headerSubtitle: 'TR-602 tersisa 12% langsung ditandai agar tidak lolos ke jalur produksi',
        camera: {
          scale: 1.56,
          unionSelectors: ['[data-bay-code="C-02"]', '#trolley-tooltip'],
          easeFrames: 12,
        },
        spotlight: {
          unionSelectors: ['[data-bay-code="C-02"]', '#trolley-tooltip'],
          tone: 'red',
          label: 'BAY C-02 • TR-602 (12% • Wajib Ganti Baterai)',
          dimOpacity: 0.48,
        },
        cursor: { selector: '[data-bay-code="C-02"]' },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: {
          type: 'scrollStorageCarousel',
          areaId: 'storage-area-3',
          deltaPx: 0,
          bayTooltipCode: 'C-02',
          scrollTop: 420,
        },
      },
    ],
  },

  // SCENE 11 (hook 8..286 | main 298..1125)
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
        id: 's11-main-intro',
        atFrame: 298,
        headerTitle: 'Begitu Sinyal Terputus — Langsung Terisolasi Otomatis',
        headerSubtitle: 'Troli hilang sinyal segera dicatat agar tim teknisi bergerak cepat',
        camera: { scale: 1.0, easeFrames: 12 },
        action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
      },
      {
        id: 's11-badge-counter',
        atFrame: 342,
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
        atFrame: 491,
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
        atFrame: 832,
        headerTitle: 'Popup Audit Log untuk Investigasi Fisik di Lapangan',
        headerSubtitle: 'Menampilkan kronologi pergerakan terakhir sebelum sinyal terputus',
        camera: { scale: 1.14, targetSelector: '#detail-modal .modal-card', easeFrames: 14 },
        spotlight: {
          selector: '#detail-modal .modal-card',
          tone: 'sky',
          label: 'AUDIT LOG & INSPECTION • TR-108',
          dimOpacity: 0.40,
        },
        preClick: {
          selector: '[data-missing-action="audit"][data-trolley-id="TR-108"]',
          delayFrames: 14,
          setupAction: { type: 'setTab', tab: 'missing', scrollTop: 0 },
        },
        sfx: 'modal-open',
        sfxVolume: 0.28,
        action: { type: 'openMissingAudit', trolleyId: 'TR-108' },
      },
      {
        id: 's11-locate-storage',
        atFrame: 936,
        headerTitle: 'Lacak Bay Terakhir di Storage dengan 1 Klik',
        headerSubtitle: 'Mengarahkan teknisi langsung menuju posisi bay terakhir di gudang',
        camera: { scale: 1.62, targetSelector: '[data-bay-code="A-04"]', easeFrames: 14 },
        spotlight: {
          selector: '[data-bay-code="A-04"]',
          tone: 'sky',
          label: 'TR-404 • Lacak Bay Terakhir (BAY A-04)',
          dimOpacity: 0.46,
        },
        preClick: {
          selector: '[data-missing-action="locateBay"][data-trolley-id="TR-404"]',
          delayFrames: 14,
          setupAction: { type: 'setTab', tab: 'missing', scrollTop: 220 },
        },
        sfx: 'zoom-in',
        sfxVolume: 0.28,
        action: { type: 'locateMissingBay', bayCode: 'A-04' },
      },
      {
        id: 's11-mark-found',
        atFrame: 1002,
        headerTitle: 'Tekan Mark Found → Unit Dipulihkan Kembali ke Pool Aktif',
        headerSubtitle: 'Badge tab berkurang otomatis disertai konfirmasi toast',
        camera: { scale: 1.0, easeFrames: 16 },
        spotlight: {
          selector: '#toast-region',
          tone: 'emerald',
          label: 'TR-108 Dipulihkan • Badge Missing: 3 → 2',
          dimOpacity: 0.30,
        },
        preClick: {
          selector: '[data-missing-action="resolve"][data-trolley-id="TR-108"]',
          delayFrames: 22,
          setupAction: { type: 'setTab', tab: 'missing', scrollTop: 0 },
        },
        sfx: 'success-chime',
        sfxVolume: 0.32,
        action: { type: 'resolveMissing', trolleyId: 'TR-108' },
      },
    ],
  },

  // SCENE 12 CLOSING (closing VO 8..898 | End Card at 492)
  12: {
    sceneNumber: 12,
    transitionAfter: 'fade',
    beats: [
      {
        id: 's12-recap-floor',
        atFrame: 0,
        headerTitle: 'Visibilitas Produksi Secara Real-Time',
        headerSubtitle: 'Pantau seluruh lini, mesin paralel & status troli dalam satu layar',
        camera: { scale: 1.0, driftScale: 0.04 },
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's12-recap-search',
        atFrame: 96,
        headerTitle: 'Pelacakan Instan Lewat Smart Search',
        headerSubtitle: 'Temukan troli, mesin & order lintas tab dalam 1 detik',
        camera: { scale: 1.56, targetSelector: '#trolley-search-box', easeFrames: 12 },
        spotlight: {
          selector: '#trolley-search-box',
          tone: 'sky',
          label: 'Smart Search • Ctrl + K Pencarian Instan',
          dimOpacity: 0.42,
        },
        sfx: 'whoosh-soft',
        sfxVolume: 0.24,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's12-recap-alert',
        atFrame: 150,
        headerTitle: 'Radar Alarm Terpusat — Alert Ticker Banner',
        headerSubtitle: 'Memutar seluruh gangguan overtime & salah slot tanpa henti di toolbar',
        camera: { scale: 1.68, targetSelector: '#alert-ticker-card', easeFrames: 12 },
        spotlight: {
          selector: '#alert-ticker-card',
          tone: 'red',
          label: 'Alert Ticker • Radar Alarm Real-Time Terpusat',
          dimOpacity: 0.46,
        },
        sfx: 'alert-ping',
        sfxVolume: 0.26,
        action: { type: 'resetFloor', scrollTop: 0 },
      },
      {
        id: 's12-recap-journey',
        atFrame: 211,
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
        atFrame: 360,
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
