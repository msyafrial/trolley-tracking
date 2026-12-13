export type SceneTransitionKind =
  | 'iris'
  | 'slide-right'
  | 'slide-left'
  | 'wipe-left'
  | 'slide-bottom'
  | 'fade';

export interface LegendBadge {
  label: string;
  tone: 'sky' | 'emerald' | 'amber' | 'red' | 'slate' | 'purple';
}

export interface SceneStoryMeta {
  plainTitle: string;
  plainTagline: string;
  badgeText?: string;
  legendTitle?: string;
  legendItems?: LegendBadge[];
  transitionAfter: SceneTransitionKind;
}

/**
 * Plain-Indonesian storytelling metadata per scene so non-technical viewers
 * immediately grasp the practical factory value behind every screen.
 */
export const SCENE_STORY: Record<number, SceneStoryMeta> = {
  1: {
    plainTitle: 'Alur Produksi Pabrik Real-Time',
    plainTagline: 'Rajut → Pewarnaan → Finishing terpantau dalam 1 layar',
    legendTitle: 'Urutan Proses',
    legendItems: [
      { label: '1. Knitting (Rajut)', tone: 'sky' },
      { label: '2. Dyeing (Celup)', tone: 'purple' },
      { label: '3. Finishing (Akhir)', tone: 'amber' },
    ],
    transitionAfter: 'slide-right',
  },
  2: {
    plainTitle: 'Data Produksi & Gudang Selalu Sama',
    plainTagline: 'Satu sumber data — nol selisih laporan antar bagian',
    legendTitle: 'Ringkasan Atas',
    legendItems: [
      { label: 'Total Order Hari Ini', tone: 'sky' },
      { label: 'Troli Terpakai vs Kosong', tone: 'emerald' },
      { label: 'Status Mesin & Sensor', tone: 'amber' },
    ],
    transitionAfter: 'wipe-left',
  },
  3: {
    plainTitle: 'Cari Troli & Order dalam 1 Detik',
    plainTagline: 'Tekan Ctrl+K — ketik sebagian kode, langsung menuju posisi',
    badgeText: 'FITUR UNGGULAN',
    legendTitle: 'Tekan Ctrl + K',
    legendItems: [
      { label: 'Ketik Troli: TR-1 / TR-113', tone: 'sky' },
      { label: 'Ketik Mesin: DYE', tone: 'emerald' },
      { label: 'Ketik Order: ORD-08', tone: 'purple' },
    ],
    transitionAfter: 'slide-right',
  },
  4: {
    plainTitle: 'Bedakan Status Mesin dari Jauh',
    plainTagline: 'Warna tepi kartu menandakan kondisi mesin secara instan',
    legendTitle: 'Arti Warna Mesin',
    legendItems: [
      { label: 'Hijau: Berjalan Normal', tone: 'emerald' },
      { label: 'Kuning Berkedip: Standby', tone: 'amber' },
      { label: 'Abu-abu: Nonaktif', tone: 'slate' },
      { label: 'Merah Berkedip: Terlambat', tone: 'red' },
    ],
    transitionAfter: 'fade',
  },
  5: {
    plainTitle: 'Troli Kosong vs Sensor Mati',
    plainTagline: 'Operator tahu pasti apakah slot siap pakai, kosong muatan, atau offline',
    legendTitle: 'Arti Tampilan Slot',
    legendItems: [
      { label: 'READY: Kosong & Siap', tone: 'emerald' },
      { label: 'EMPTY: Troli Tanpa Muatan', tone: 'sky' },
      { label: 'OFFLINE: Sensor Terputus', tone: 'red' },
    ],
    transitionAfter: 'slide-right',
  },
  6: {
    plainTitle: 'Detail Lengkap Cukup Arahkan Kursor',
    plainTagline: 'Cek baterai, isi muatan, alasan error & daftar antrian tanpa pindah layar',
    legendTitle: 'Interaksi Cepat',
    legendItems: [
      { label: 'Hover Bingkai → Info Sensor', tone: 'sky' },
      { label: 'Hover Troli → Isi & Error', tone: 'amber' },
      { label: 'Klik QUE → Urutan Antrian', tone: 'emerald' },
    ],
    transitionAfter: 'wipe-left',
  },
  7: {
    plainTitle: 'Alarm Gangguan Terpusat di Atas Layar',
    plainTagline: 'Masalah tidak terlewat; hijau berarti seluruh pabrik berjalan aman',
    legendTitle: 'Radar Alarm',
    legendItems: [
      { label: 'Pita Merah: Ada Gangguan', tone: 'red' },
      { label: 'Hover: 5 Prioritas Teratas', tone: 'amber' },
      { label: 'Hijau: Semua Sistem Normal', tone: 'emerald' },
    ],
    transitionAfter: 'slide-bottom',
  },
  8: {
    plainTitle: 'Cek Riwayat Tanpa Menutup Tabel Utama',
    plainTagline: 'Popup detail tampil bertumpuk agar analisa cepat dan konteks tidak hilang',
    legendTitle: 'Audit 1-Klik dari KPI',
    legendItems: [
      { label: 'Jejak Troli & Mesin', tone: 'sky' },
      { label: 'Riwayat Online Sensor', tone: 'emerald' },
      { label: 'Klik Low Batt → Lompat ke Lokasi', tone: 'red' },
    ],
    transitionAfter: 'slide-bottom',
  },
  9: {
    plainTitle: 'Telusuri Jejak Order dari Awal ke Akhir',
    plainTagline: 'Ketahui mesin, operator, durasi & troli pembawa jika ada komplain kualitas',
    legendTitle: 'Alur Order',
    legendItems: [
      { label: 'Masuk → Proses → Gudang → Selesai', tone: 'sky' },
      { label: 'Hijau Tepat Waktu • Merah Telat', tone: 'amber' },
    ],
    transitionAfter: 'slide-right',
  },
  10: {
    plainTitle: 'Kontrol Kepadatan Gudang Penyangga',
    plainTagline: 'Cegah area parkir penuh dan tahan troli baterai lemah masuk jalur produksi',
    legendTitle: 'Status Bay Gudang',
    legendItems: [
      { label: 'Hijau: Siap Pakai', tone: 'emerald' },
      { label: 'Kuning: Muatan Siap Kirim', tone: 'amber' },
      { label: 'Merah: Wajib Ganti Baterai', tone: 'red' },
    ],
    transitionAfter: 'slide-right',
  },
  11: {
    plainTitle: 'Lacak Troli Hilang Sinyal Secara Presisi',
    plainTagline: 'Tercatat otomatis kapan hilang, posisi terakhir & sisa baterainya',
    legendTitle: 'Investigasi Cepat',
    legendItems: [
      { label: 'Lokasi & Kekuatan Sinyal Terakhir', tone: 'sky' },
      { label: 'Lewat 24 Jam → Eskalasi Ungu', tone: 'purple' },
      { label: 'Mark Found → Aktif Kembali', tone: 'emerald' },
    ],
    transitionAfter: 'fade',
  },
  12: {
    plainTitle: 'Semua Terintegrasi di Satu Dashboard',
    plainTagline: 'Skala fleksibel — membantu tim operasional ambil keputusan lebih cepat',
    transitionAfter: 'fade',
  },
};

