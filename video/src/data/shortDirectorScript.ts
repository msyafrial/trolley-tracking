import type { DirectorBeat } from './directorScript';

export interface ShortTopBanner {
  id: string;
  startFrame: number;
  endFrame: number;
  line1: string;
  line2: string;
  accent: string;
  pill: string;
}

/**
 * Top Kinetic Headline bands for the 9:16 vertical short (placed safely at y=150..330).
 * No forbidden words ("SCENE", "HOOK", "elevenlabs.io", fixed factory counts).
 */
export const SHORT_TOP_BANNERS: ShortTopBanner[] = [
  {
    id: 'top-hook-1',
    startFrame: 0,
    endFrame: 50,
    pill: 'REALITA LANTAI PRODUKSI',
    line1: 'PABRIK SUDAH MODERN...',
    line2: 'TAPI LACAK ASET MANUAL?',
    accent: '#38bdf8',
  },
  {
    id: 'top-hook-2',
    startFrame: 50,
    endFrame: 176,
    pill: 'MASALAH KLASIK',
    line1: 'CARI POSISI TROLI',
    line2: 'MASIH JALAN KAKI?!',
    accent: '#ef4444',
  },
  {
    id: 'top-reveal',
    startFrame: 176,
    endFrame: 358,
    pill: 'BLE BEACON • REAL-TIME',
    line1: 'TROLLEY TRACKING',
    line2: 'LIVE FLOOR DASHBOARD',
    accent: '#10b981',
  },
  {
    id: 'top-search',
    startFrame: 358,
    endFrame: 578,
    pill: 'TROLLEY • MACHINE • ORDER',
    line1: 'SMART SEARCH',
    line2: 'LACAK DALAM 1 DETIK',
    accent: '#38bdf8',
  },
  {
    id: 'top-alert',
    startFrame: 578,
    endFrame: 628,
    pill: 'ALERT RADAR',
    line1: 'NOTIFIKASI GANGGUAN',
    line2: 'TOP-5 PRIORITAS REAL-TIME',
    accent: '#ef4444',
  },
  {
    id: 'top-missing',
    startFrame: 628,
    endFrame: 668,
    pill: 'MISSING AUDIT',
    line1: 'DETEKSI TROLI HILANG',
    line2: 'GATEWAY & RSSI TERAKHIR',
    accent: '#e879f9',
  },
  {
    id: 'top-order',
    startFrame: 668,
    endFrame: 752,
    pill: 'ORDER PROCESS FLOW',
    line1: 'JEJAK PROSES ORDER',
    line2: 'LENGKAP DALAM 1 KLIK',
    accent: '#f59e0b',
  },
  {
    id: 'top-recap',
    startFrame: 752,
    endFrame: 940,
    pill: 'FULL DEMO • YOUTUBE',
    line1: 'TERINTEGRASI PENUH',
    line2: 'TONTON VIDEO LENGKAPNYA',
    accent: '#38bdf8',
  },
];

/**
 * Word-locked choreography for the 9:16 vertical Short (940 frames @ 30fps).
 * Note: driftScale is kept undefined (0) on every beat so settled dashboard frames
 * render with 0px compositor oscillation across --concurrency=4 workers.
 */
export const SHORT_DIRECTOR_BEATS: DirectorBeat[] = [
  {
    id: 'sh-01-hook',
    atFrame: 0,
    headerTitle: 'Pabrik Sudah Modern, Cari Troli Masih Jalan Kaki?',
    headerSubtitle: 'Latar produksi sebelum pelacakan BLE beacon aktif',
    camera: { scale: 0.72, easeFrames: 0 },
    action: { type: 'resetFloor', scrollTop: 0 },
  },
  {
    id: 'sh-02-reveal-floor',
    atFrame: 176,
    headerTitle: 'Trolley Tracking Dashboard Berbasis BLE Beacon',
    headerSubtitle: 'Semua lini dan status mesin terpantau real-time',
    camera: { scale: 0.71, easeFrames: 14 },
    sfx: 'curious-riser',
    sfxVolume: 0.26,
    action: { type: 'resetFloor', scrollTop: 0 },
  },
  {
    id: 'sh-03-status-overtime',
    atFrame: 274,
    headerTitle: 'Status Mesin & Slot Terbaca Seketika',
    headerSubtitle: 'Deteksi langsung mesin overtime merah maupun normal hijau',
    camera: {
      scale: 1.48,
      unionSelectors: ['[data-machine-id="L1-M2"]', '[data-machine-id="L1-M3"]'],
      easeFrames: 12,
    },
    spotlight: {
      selector: '[data-machine-id="L1-M3"]',
      tone: 'red',
      label: 'RUNNING • OVERTIME REAL-TIME',
      dimOpacity: 0.44,
    },
    sfx: 'zoom-in',
    sfxVolume: 0.24,
    action: { type: 'resetFloor', scrollTop: 0 },
  },
  {
    id: 'sh-04-status-standby',
    atFrame: 318,
    headerTitle: 'Status Standby Terpantau Tanpa Kehilangan Konteks Stage',
    headerSubtitle: 'Outline kuning kedip menandai kesiapan mesin berikutnya',
    camera: {
      scale: 1.56,
      targetSelector: '[data-machine-id="L2-M2"]',
      easeFrames: 12,
    },
    spotlight: {
      selector: '[data-machine-id="L2-M2"]',
      tone: 'amber',
      label: 'STANDBY • STATUS TERPANTAU',
      dimOpacity: 0.44,
    },
    sfx: 'hover-tick',
    sfxVolume: 0.24,
    action: { type: 'resetFloor', scrollTop: 180 },
  },
  {
    id: 'sh-05-search-suggest',
    atFrame: 358,
    headerTitle: 'Smart Search — Cari Troli, Mesin, atau Order',
    headerSubtitle: 'Ketik kode untuk memunculkan top-5 saran tercepat',
    camera: {
      scale: 1.58,
      unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
      easeFrames: 12,
    },
    spotlight: {
      unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
      tone: 'sky',
      label: 'TROLLEY • MACHINE • ORDER',
      dimOpacity: 0.48,
    },
    keycap: { keys: ['Ctrl', 'K'], caption: 'Smart Search', durationFrames: 54 },
    sfx: 'keycap-tap',
    sfxVolume: 0.28,
    action: { type: 'typeSuggest', text: 'TR-1', typingFrames: 16 },
  },
  {
    id: 'sh-06-search-type-fin',
    atFrame: 428,
    headerTitle: 'Ketik Target Mesin atau Kode Aset',
    headerSubtitle: 'Saran instan muncul sebelum pencarian dieksekusi',
    camera: {
      scale: 1.62,
      unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
      easeFrames: 10,
    },
    spotlight: {
      unionSelectors: ['#trolley-search-box', '#search-suggest-dropdown'],
      tone: 'sky',
      label: 'Ketik Kode Target...',
      dimOpacity: 0.48,
    },
    sfx: 'hover-tick',
    sfxVolume: 0.24,
    action: { type: 'typeSuggest', text: 'FIN-01', typingFrames: 18 },
  },
  {
    id: 'sh-07-search-lock',
    atFrame: 462,
    headerTitle: 'Lokasi Target Langsung Tersorot',
    headerSubtitle: 'Layar otomatis menggulir dan meredupkan kartu sekitar',
    camera: {
      scale: 1.55,
      targetSelector: '[data-machine-id="L1-M3"]',
      easeFrames: 12,
    },
    spotlight: {
      selector: '[data-machine-id="L1-M3"]',
      tone: 'emerald',
      label: 'TARGET LANGSUNG TERSOROT',
      dimOpacity: 0.42,
    },
    sfx: 'click-ui',
    sfxVolume: 0.32,
    action: { type: 'execSearch', query: 'FIN-01' },
  },
  {
    id: 'sh-08-search-queue',
    atFrame: 502,
    headerTitle: 'Troli Antrian Langsung Membuka Popup Antrian',
    headerSubtitle: 'TR-113 tersorot langsung di dalam TROLLEY IN QUEUE',
    camera: {
      scale: 1.04,
      targetSelector: '#detail-modal .modal-card',
      easeFrames: 12,
    },
    spotlight: {
      selector: '#detail-modal .modal-card',
      tone: 'red',
      label: 'ANTRIAN OTOMATIS TERBUKA',
      dimOpacity: 0.36,
    },
    sfx: 'modal-open',
    sfxVolume: 0.28,
    action: { type: 'execSearch', query: 'TR-113' },
  },
  {
    id: 'sh-09-search-crosstab',
    atFrame: 538,
    headerTitle: 'Otomatis Lintas Tab ke Lokasi Troli',
    headerSubtitle: 'Mencari TR-501 langsung berpindah ke tab Trolley Storage',
    camera: {
      scale: 1.5,
      targetSelector: '[data-bay-code="B-01"]',
      easeFrames: 12,
    },
    spotlight: {
      selector: '[data-bay-code="B-01"]',
      tone: 'amber',
      label: 'OTOMATIS LINTAS TAB • STORAGE',
      dimOpacity: 0.44,
    },
    sfx: 'whoosh-soft',
    sfxVolume: 0.28,
    action: { type: 'execSearch', query: 'TR-501' },
  },
  {
    id: 'sh-10-alert-radar',
    atFrame: 578,
    headerTitle: 'Radar Alarm Real-Time & Popover Top-5 Prioritas',
    headerSubtitle: 'Alert Ticker Banner merangkum gangguan paling mendesak',
    camera: {
      scale: 1.32,
      unionSelectors: ['#alert-ticker-card', '#alert-ticker-popover'],
      easeFrames: 12,
    },
    spotlight: {
      unionSelectors: ['#alert-ticker-card', '#alert-ticker-popover'],
      tone: 'red',
      label: 'RADAR ALARM TOP-5',
      dimOpacity: 0.44,
    },
    cursor: { selector: '#alert-ticker-card' },
    sfx: 'alert-ping',
    sfxVolume: 0.26,
    action: { type: 'openAlertPopover' },
  },
  {
    id: 'sh-11-missing-audit',
    atFrame: 628,
    headerTitle: 'Deteksi Troli Hilang Sinyal dengan Forensik Gateway',
    headerSubtitle: 'Melacak RSSI, waktu hilang, dan eskalasi otomatis',
    camera: {
      scale: 1.24,
      targetSelector: '[data-missing-id="TR-108"]',
      easeFrames: 12,
    },
    spotlight: {
      selector: '[data-missing-id="TR-108"]',
      tone: 'purple',
      label: 'DETEKSI TROLI HILANG • TR-108',
      dimOpacity: 0.42,
    },
    sfx: 'whoosh-soft',
    sfxVolume: 0.26,
    action: { type: 'setTab', tab: 'missing', scrollTop: 0 },
  },
  {
    id: 'sh-12-order-flow',
    atFrame: 668,
    headerTitle: 'Alur Proses Order Lengkap dalam Satu Klik',
    headerSubtitle: 'Diagram hulu ke hilir lengkap dengan troli IN/OUT per stage',
    camera: {
      scale: 0.86,
      targetSelector: '#secondary-modal .modal-card',
      easeFrames: 12,
    },
    spotlight: {
      selector: '#secondary-modal .modal-card',
      tone: 'sky',
      label: 'ORDER PROCESS FLOW • 1 KLIK',
      dimOpacity: 0.34,
    },
    preClick: {
      selector: '[data-order-journey-id="ORD-083"]',
      delayFrames: 14,
      setupAction: { type: 'openKpiModal', modal: 'order' },
      sfxVolume: 0.32,
    },
    sfx: 'modal-open',
    sfxVolume: 0.28,
    action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
  },
  {
    id: 'sh-13-order-overtime-focus',
    atFrame: 720,
    headerTitle: 'Durasi Hijau Normal & Merah Jika Overtime',
    headerSubtitle: 'Audit setiap tahap mesin dan riwayat order secara presisi',
    camera: {
      scale: 1.28,
      targetSelector: '#secondary-modal .order-node--danger',
      easeFrames: 10,
    },
    spotlight: {
      selector: '#secondary-modal .order-node--danger',
      tone: 'red',
      label: 'DURASI HIJAU / MERAH OVERTIME',
      dimOpacity: 0.42,
    },
    sfx: 'click-ui',
    sfxVolume: 0.3,
    action: { type: 'openOrderJourney', orderId: 'ORD-083', scrollBodyTop: 0 },
  },
  {
    id: 'sh-14-recap-floor',
    atFrame: 752,
    headerTitle: 'Tonton Video Lengkapnya di Channel YouTube Kami',
    headerSubtitle: 'Seluruh fitur dashboard terpadu untuk operasional pabrik modern',
    camera: { scale: 0.71, easeFrames: 14 },
    sfx: 'whoosh-soft',
    sfxVolume: 0.26,
    action: { type: 'resetFloor', scrollTop: 0 },
  },
];
