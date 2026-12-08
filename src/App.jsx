import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen, Video, Users, Shield, LogOut, Play, CheckCircle2, AlertCircle,
  Clock, Award, BarChart2, UserCheck, Plus, Trash2, Copy, Check, Search,
  Upload, Save, X, Database, Sparkles, Edit3, Filter, Download, Radio,
  StopCircle, FolderOpen, FileText, Maximize2, GraduationCap, RefreshCw
} from 'lucide-react';

// ============================================================================
// KONFIGURASI UTAMA LMS PKBM YBTI (T.A 2026/2027)
// ============================================================================
const ADMIN_MAIN_TOKEN = 'ihi2026';
const ADMIN_2_TOKEN = 'admin2';
const TEACHER_TOKEN = 'guru2026';
const SESSION_TIMEOUT_MS = 3 * 60 * 60 * 1000; // 3 Jam Idle Timeout Siswa

// Variabel Environment Supabase dari GitHub Secrets / .env
const ENV_SUPABASE_URL = import.meta.env?.VITE_SUPABASE_URL || '';
const ENV_SUPABASE_ANON_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

// Folder Google Drive KBM T.A 2026/2027 per Jenjang Paket
const GDRIVE_KBM_FOLDERS = {
  ROOT: {
    id: '1dDC4UIU2uw3xmSOhzYryrjtZMvllP9WK',
    label: 'Folder Induk KBM T.A 2026/2027',
    url: 'https://drive.google.com/drive/folders/1dDC4UIU2uw3xmSOhzYryrjtZMvllP9WK'
  },
  'Paket A': {
    id: '1yDUhTj4bXOgVt-0_8dBg46xhx7ev46mT',
    label: 'Folder GDrive Paket A (Setara SD)',
    url: 'https://drive.google.com/drive/folders/1yDUhTj4bXOgVt-0_8dBg46xhx7ev46mT'
  },
  'Paket B': {
    id: '14wphxnVwdK9O4l0p_9J_Liof_CPtVl5B',
    label: 'Folder GDrive Paket B (Setara SMP)',
    url: 'https://drive.google.com/drive/folders/14wphxnVwdK9O4l0p_9J_Liof_CPtVl5B'
  },
  'Paket C': {
    id: '18B1OdV2ELmAtB-iZGb6lSpaFmKK9xeTs',
    label: 'Folder GDrive Paket C (Setara SMA)',
    url: 'https://drive.google.com/drive/folders/18B1OdV2ELmAtB-iZGb6lSpaFmKK9xeTs'
  }
};

// Kurikulum Mata Pelajaran per Jenjang
const SUBJECTS_BY_LEVEL = {
  'Paket A': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'IPAS (Ilmu Pengetahuan Alam & Sosial)',
    'Seni Budaya & Prakarya',
    'PJOK',
    'Pemberdayaan & Keterampilan'
  ],
  'Paket B': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'IPA (Ilmu Pengetahuan Alam)',
    'IPS (Ilmu Pengetahuan Sosial)',
    'Bahasa Inggris',
    'Informatika',
    'Seni Budaya & Prakarya',
    'PJOK',
    'Pemberdayaan & Keterampilan'
  ],
  'Paket C': [
    'Pendidikan Agama & Budi Pekerti',
    'Pendidikan Pancasila',
    'Bahasa Indonesia',
    'Matematika',
    'Bahasa Inggris',
    'Sejarah Indonesia',
    'Fisika (IPA)',
    'Kimia (IPA)',
    'Biologi (IPA)',
    'Ekonomi (IPS)',
    'Sosiologi (IPS)',
    'Geografi (IPS)',
    'Informatika',
    'Seni Budaya',
    'PJOK',
    'Pemberdayaan & Keterampilan'
  ]
};

// ============================================================================
// HELPER SUPABASE REST API (SINKRONISASI REAL-TIME LAPTOP <-> HP)
// ============================================================================
const createSupabaseRestClient = (url, anonKey) => {
  const baseUrl = (url || '').replace(/\/+$/, '');
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };

  return {
    isValid: Boolean(baseUrl && anonKey),
    async select(table, query = 'select=*') {
      const res = await fetch(`${baseUrl}/rest/v1/${table}?${query}`, { headers });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    async insert(table, payload) {
      const res = await fetch(`${baseUrl}/rest/v1/${table}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    async upsert(table, payload, onConflict = 'id') {
      const res = await fetch(`${baseUrl}/rest/v1/${table}?on_conflict=${onConflict}`, {
        method: 'POST',
        headers: {
          ...headers,
          Prefer: 'resolution=merge-duplicates,return=representation'
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    async update(table, matchQuery, payload) {
      const res = await fetch(`${baseUrl}/rest/v1/${table}?${matchQuery}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(await res.text());
      return res.json();
    },
    async remove(table, matchQuery) {
      const res = await fetch(`${baseUrl}/rest/v1/${table}?${matchQuery}`, {
        method: 'DELETE',
        headers
      });
      if (!res.ok) throw new Error(await res.text());
      return true;
    }
  };
};

// ============================================================================
// FUNGSI HELPER & UTILITAS
// ============================================================================
const createAvatarPlaceholder = (initials = 'YB', bg = '#4f46e5') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180">
    <rect width="160" height="180" fill="${bg}"/>
    <circle cx="80" cy="64" r="32" fill="rgba(255,255,255,0.25)"/>
    <path d="M28 168 C28 122, 132 122, 132 168" fill="rgba(255,255,255,0.25)"/>
    <text x="80" y="74" font-family="sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const formatDuration = (sec = 0) => {
  const s = Math.max(0, Math.floor(sec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}j ${mins}m ${rem}d`;
  if (mins > 0) return `${mins}m ${rem}d`;
  return `${rem} detik`;
};

const calculateExactAge = (birthDateStr) => {
  if (!birthDateStr) return '';
  const birth = new Date(birthDateStr);
  const now = new Date();
  if (Number.isNaN(birth.getTime())) return '';
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) months--;
  if (months < 0) {
    years--;
    months += 12;
  }
  return years >= 0 ? `${years} Tahun ${months} Bulan` : '';
};

const sanitizeFilePart = (str = '') =>
  String(str)
    .trim()
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_');

const buildStandardRecordingFilename = (level, subject, teacherName, dateStr) => {
  const pLevel = sanitizeFilePart(level || 'Paket');
  const pSubject = sanitizeFilePart(subject || 'Mapel');
  const pTeacher = sanitizeFilePart(teacherName || 'Pengajar');
  const pDate = sanitizeFilePart(dateStr || new Date().toISOString().slice(0, 10));
  return `${pLevel}_${pSubject}_${pTeacher}_${pDate}`;
};

const parseVideoEmbedUrl = (rawUrl = '') => {
  const url = rawUrl.trim();
  if (!url) return { type: 'none', src: '' };

  const gdriveMatch = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (gdriveMatch) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`
    };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`
    };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', src: url };
  }

  return { type: 'iframe', src: url };
};

const parsePdfPreviewMedia = (rawUrl = '') => {
  const url = (rawUrl || '').trim();
  if (!url) return { thumbnailUrl: '', embedUrl: '' };

  const gdriveFileMatch =
    url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    url.match(/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/) ||
    url.match(/docs\.google\.com\/(?:document|presentation|spreadsheets)\/d\/([a-zA-Z0-9_-]+)/);

  if (gdriveFileMatch) {
    const fileId = gdriveFileMatch[1];
    return {
      thumbnailUrl: `https://drive.google.com/thumbnail?id=${fileId}&sz=w800`,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`
    };
  }

  return {
    thumbnailUrl: '',
    embedUrl: url
  };
};

// Preview Tampilan Depan PDF Langsung (Tanpa Klik / Hover)
const PdfFrontCoverPreview = ({ pdf }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const { thumbnailUrl, embedUrl } = parsePdfPreviewMedia(pdf?.sourceUrl);

  useEffect(() => {
    setImgFailed(false);
  }, [pdf?.sourceUrl]);

  return (
    <div className="relative w-full h-48 rounded-xl overflow-hidden bg-slate-950 border border-indigo-500/30 mb-3">
      {thumbnailUrl && !imgFailed ? (
        <img
          src={thumbnailUrl}
          alt={`Sampul ${pdf?.title || 'e-Modul'}`}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : embedUrl ? (
        <div className="w-full h-full relative overflow-hidden bg-white">
          <iframe
            src={embedUrl}
            title={`Preview ${pdf?.title || 'e-Modul'}`}
            loading="lazy"
            tabIndex={-1}
            className="w-[200%] h-[200%] origin-top-left scale-50 border-0 pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1.5">
          <FileText className="w-8 h-8 text-indigo-400" />
          <span className="text-[11px]">Preview Sampul Modul</span>
        </div>
      )}

      <div className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-md border border-white/10 text-[10px] font-bold text-cyan-300">
        {pdf?.level} • {pdf?.subject}
      </div>
      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-indigo-600/90 text-[10px] font-bold text-white shadow">
        📄 Preview Halaman Depan
      </div>
    </div>
  );
};

// ============================================================================
// DATA AWAL (FALLBACK JIKA OFFLINE)
// ============================================================================
const INITIAL_STUDENTS = [
  {
    id: 'std-1',
    username: 'siswa_ybti01',
    password: '123',
    level: 'Paket C',
    profile: {
      pasFoto: createAvatarPlaceholder('AR', '#0891b2'),
      namaLengkap: 'Ahmad Ramadhan',
      gender: 'Laki-laki',
      tempatLahir: 'Bogor',
      tanggalLahir: '2006-08-17',
      umur: '20 Tahun 3 Bulan',
      nik: '3201121708060001',
      namaIbu: 'Siti Aminah',
      alamatKtp: 'Jl. Raya Tajur Halang No. 12',
      domisili: {
        noRumah: '12',
        rtRw: '003/005',
        desa: 'Tajur Halang',
        kecamatan: 'Tajur Halang',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16320'
      },
      tahunLulusSd: '2018',
      tahunLulusSmp: '2021',
      berkasKtp: '',
      berkasKk: createAvatarPlaceholder('KK', '#059669'),
      berkasAkte: createAvatarPlaceholder('AK', '#2563eb'),
      alasanTanpaAkte: '',
      berkasIjazahSd: createAvatarPlaceholder('SD', '#d97706'),
      berkasIjazahSmp: createAvatarPlaceholder('SMP', '#7c3aed')
    }
  },
  {
    id: 'std-2',
    username: 'siswa_paketb01',
    password: '123',
    level: 'Paket B',
    profile: {
      pasFoto: createAvatarPlaceholder('NZ', '#7c3aed'),
      namaLengkap: 'Nadia Zahra',
      gender: 'Perempuan',
      tempatLahir: 'Depok',
      tanggalLahir: '2010-04-12',
      umur: '16 Tahun 7 Bulan',
      nik: '3276015204100002',
      namaIbu: 'Ratna Sari',
      alamatKtp: 'Perumahan Griya Asri Blok B4',
      domisili: {
        noRumah: 'B4',
        rtRw: '002/008',
        desa: 'Bojonggede',
        kecamatan: 'Bojonggede',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16922'
      },
      tahunLulusSd: '2023',
      tahunLulusSmp: '',
      berkasKtp: '',
      berkasKk: createAvatarPlaceholder('KK', '#059669'),
      berkasAkte: createAvatarPlaceholder('AK', '#2563eb'),
      alasanTanpaAkte: '',
      berkasIjazahSd: createAvatarPlaceholder('SD', '#d97706'),
      berkasIjazahSmp: ''
    }
  },
  {
    id: 'std-3',
    username: 'siswa_paketa01',
    password: '123',
    level: 'Paket A',
    profile: {
      pasFoto: createAvatarPlaceholder('RF', '#059669'),
      namaLengkap: 'Rafi Fadillah',
      gender: 'Laki-laki',
      tempatLahir: 'Jakarta',
      tanggalLahir: '2014-11-05',
      umur: '12 Tahun 1 Bulan',
      nik: '3175040511140003',
      namaIbu: 'Dewi Lestari',
      alamatKtp: 'Jl. Melati Indah No. 8',
      domisili: {
        noRumah: '8',
        rtRw: '001/004',
        desa: 'Citayam',
        kecamatan: 'Tajur Halang',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16320'
      },
      tahunLulusSd: '',
      tahunLulusSmp: '',
      berkasKtp: '',
      berkasKk: createAvatarPlaceholder('KK', '#059669'),
      berkasAkte: createAvatarPlaceholder('AK', '#2563eb'),
      alasanTanpaAkte: '',
      berkasIjazahSd: '',
      berkasIjazahSmp: ''
    }
  }
];

const INITIAL_VIDEOS = [
  {
    id: 'vid-1',
    level: 'Paket C',
    subject: 'Bahasa Indonesia',
    subTitle: 'Teks Laporan Hasil Observasi & Struktur',
    title: 'Bahasa Indonesia — Teks Laporan Hasil Observasi & Struktur',
    url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    durationEstimate: '18 Menit'
  },
  {
    id: 'vid-2',
    level: 'Paket C',
    subject: 'Ekonomi (IPS)',
    subTitle: 'Konsep Dasar Ilmu Ekonomi & Kelangkaan',
    title: 'Ekonomi (IPS) — Konsep Dasar Ilmu Ekonomi & Kelangkaan',
    url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    durationEstimate: '22 Menit'
  },
  {
    id: 'vid-3',
    level: 'Paket B',
    subject: 'Matematika',
    subTitle: 'Bilangan Bulat & Operasi Aljabar Dasar',
    title: 'Matematika — Bilangan Bulat & Operasi Aljabar Dasar',
    url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    durationEstimate: '15 Menit'
  },
  {
    id: 'vid-4',
    level: 'Paket A',
    subject: 'IPAS (Ilmu Pengetahuan Alam & Sosial)',
    subTitle: 'Mengenal Ekosistem & Rantai Makanan di Sekitar Kita',
    title: 'IPAS — Mengenal Ekosistem & Rantai Makanan di Sekitar Kita',
    url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    durationEstimate: '12 Menit'
  }
];

const INITIAL_PDFS = [
  {
    id: 'pdf-1',
    level: 'Paket C',
    subject: 'Bahasa Indonesia',
    subTitle: 'Modul 1: Menyusun Laporan Hasil Observasi',
    title: 'e-Modul Paket C — Bahasa Indonesia (Kemendikdasmen)',
    sourceUrl: 'https://emodul.kemendikdasmen.go.id/?filter=Paket-C',
    isExternalPortal: true,
    teacherName: 'Dra. Sri Wahyuni, M.Pd',
    teachDate: '2026-12-05',
    teachTime: '08:00 - 09:30 WIB',
    pages: []
  },
  {
    id: 'pdf-2',
    level: 'Paket B',
    subject: 'IPA (Ilmu Pengetahuan Alam)',
    subTitle: 'Modul 1: Objek IPA dan Pengamatannya',
    title: 'e-Modul Paket B — Ilmu Pengetahuan Alam (Kemendikdasmen)',
    sourceUrl: 'https://emodul.kemendikdasmen.go.id/?filter=Paket-B',
    isExternalPortal: true,
    teacherName: 'Budi Santoso, S.Pd',
    teachDate: '2026-12-05',
    teachTime: '10:00 - 11:30 WIB',
    pages: []
  },
  {
    id: 'pdf-3',
    level: 'Paket A',
    subject: 'Matematika',
    subTitle: 'Modul 1: Operasi Hitung Bilangan Cacah',
    title: 'e-Modul Paket A — Matematika Dasar (Kemendikdasmen)',
    sourceUrl: 'https://emodul.kemendikdasmen.go.id/?filter=Paket-A',
    isExternalPortal: true,
    teacherName: 'Siti Nurhaliza, S.Pd',
    teachDate: '2026-12-05',
    teachTime: '13:00 - 14:30 WIB',
    pages: []
  }
];

const INITIAL_MEETINGS = [
  {
    id: 'meet-1',
    level: 'Paket C',
    subject: 'Matematika',
    title: 'Tatap Muka Live: Persamaan Linear & Pembahasan Modul 1',
    teacherHost: 'Drs. Hendra Wijaya, M.Pd',
    date: '2026-12-05',
    time: '19:30 - 21:00 WIB',
    roomName: 'PKBM-YBTI-PaketC-Matematika-2026',
    gdriveFolderUrl: GDRIVE_KBM_FOLDERS['Paket C'].url,
    status: 'LIVE'
  },
  {
    id: 'meet-2',
    level: 'Paket B',
    subject: 'Bahasa Inggris',
    title: 'Tatap Muka Live: Daily Conversation & Greeting',
    teacherHost: 'Rina Marlina, S.Pd',
    date: '2026-12-06',
    time: '19:00 - 20:30 WIB',
    roomName: 'PKBM-YBTI-PaketB-BahasaInggris-2026',
    gdriveFolderUrl: GDRIVE_KBM_FOLDERS['Paket B'].url,
    status: 'LIVE'
  },
  {
    id: 'meet-3',
    level: 'Paket A',
    subject: 'Bahasa Indonesia',
    title: 'Tatap Muka Live: Membaca Pemahaman & Menulis Cerita Pendek',
    teacherHost: 'Siti Nurhaliza, S.Pd',
    date: '2026-12-06',
    time: '16:00 - 17:15 WIB',
    roomName: 'PKBM-YBTI-PaketA-BahasaIndonesia-2026',
    gdriveFolderUrl: GDRIVE_KBM_FOLDERS['Paket A'].url,
    status: 'LIVE'
  }
];

const INITIAL_QUIZZES = [
  {
    id: 'quiz-1',
    level: 'Paket C',
    subject: 'Bahasa Indonesia',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'q1',
        question: 'Bagian awal dari teks laporan hasil observasi yang berisi pengertian umum mengenai objek yang diamati disebut...',
        image: '',
        options: ['Pernyataan Umum', 'Deskripsi Bagian', 'Deskripsi Manfaat', 'Simpulan Akhir'],
        correctIndex: 0
      },
      {
        id: 'q2',
        question: 'Sifat informasi yang disampaikan dalam teks laporan hasil observasi harus bersifat...',
        image: '',
        options: ['Subjektif dan imajinatif', 'Objektif dan sesuai fakta', 'Persuasif dan mengajak', 'Fiktif dan menghibur'],
        correctIndex: 1
      }
    ]
  },
  {
    id: 'quiz-2',
    level: 'Paket B',
    subject: 'Matematika',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'qb1',
        question: 'Hasil dari -15 + 28 - (-7) adalah...',
        image: '',
        options: ['6', '20', '-20', '36'],
        correctIndex: 1
      }
    ]
  },
  {
    id: 'quiz-3',
    level: 'Paket A',
    subject: 'IPAS (Ilmu Pengetahuan Alam & Sosial)',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'qa1',
        question: 'Tumbuhan hijau membuat makanannya sendiri melalui proses fotosintesis dengan bantuan...',
        image: '',
        options: ['Cahaya matahari dan klorofil', 'Angin dan batu bara', 'Tanah liat saja', 'Suara hewan'],
        correctIndex: 0
      }
    ]
  }
];

const INITIAL_LOGS = {
  visits: [],
  videoWatches: [],
  pdfReads: [],
  quizResults: []
};

// ============================================================================
// ILUSTRASI HERO HALAMAN LOGIN
// ============================================================================
const OnlineSchoolIllustration = () => (
  <div className="p-5 rounded-3xl bg-slate-900/70 border border-white/10 backdrop-blur-xl grid grid-cols-3 gap-3 text-center">
    <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/20">
      <div className="text-lg font-extrabold text-cyan-300">Paket A</div>
      <div className="text-[11px] text-slate-400">Setara SD / MI</div>
    </div>
    <div className="p-3 rounded-2xl bg-indigo-500/10 border border-indigo-400/20">
      <div className="text-lg font-extrabold text-indigo-300">Paket B</div>
      <div className="text-[11px] text-slate-400">Setara SMP / MTs</div>
    </div>
    <div className="p-3 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-400/20">
      <div className="text-lg font-extrabold text-fuchsia-300">Paket C</div>
      <div className="text-[11px] text-slate-400">Setara SMA / MA</div>
    </div>
  </div>
);

// ============================================================================
// PEMUTAR VIDEO TERPROTEKSI (YOUTUBE, GOOGLE DRIVE & MP4)
// ============================================================================
const ProtectedVideoPlayer = ({ video, onTickSecond, onIncrementPlay }) => {
  const parsed = parseVideoEmbedUrl(video?.url || '');

  useEffect(() => {
    if (!video || video.id === 'preview') return;
    onIncrementPlay?.(video);
    const timer = setInterval(() => {
      onTickSecond?.(video);
    }, 1000);
    return () => clearInterval(timer);
  }, [video?.id]);

  return (
    <div
      onContextMenu={(e) => e.preventDefault()}
      className="rounded-2xl overflow-hidden bg-black border border-cyan-500/40 shadow-2xl relative"
    >
      <div className="aspect-video w-full relative bg-slate-950">
        {parsed.type === 'video' ? (
          <video
            src={parsed.src}
            controls
            autoPlay
            controlsList="nodownload"
            className="w-full h-full object-contain"
          />
        ) : (
          <iframe
            src={parsed.src}
            title={video?.title || 'Video Pembelajaran'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            className="w-full h-full border-0"
          />
        )}
      </div>
      <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span>● Pelacakan Durasi Belajar Aktif</span>
        <span>{video?.durationEstimate || 'Video Pembelajaran'}</span>
      </div>
    </div>
  );
};

// ============================================================================
// PENAMPIL E-MODUL & GOOGLE DRIVE PDF TERINTEGRASI
// ============================================================================
const EmbeddedEmodulViewer = ({ pdf, onTickSecond }) => {
  useEffect(() => {
    if (!pdf) return;
    const timer = setInterval(() => {
      onTickSecond?.(pdf);
    }, 1000);
    return () => clearInterval(timer);
  }, [pdf?.id]);

  const rawUrl = pdf?.sourceUrl || 'https://emodul.kemendikdasmen.go.id/';
  const gdriveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  const embedUrl = gdriveMatch
    ? `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`
    : rawUrl;

  const openFloatingWindow = () => {
    window.open(
      embedUrl,
      'PKBMYBTIEmodulReader',
      'width=1180,height=780,menubar=no,toolbar=no,location=yes,status=no,resizable=yes,scrollbars=yes'
    );
  };

  return (
    <div className="rounded-2xl bg-slate-900 border border-indigo-500/40 overflow-hidden shadow-2xl">
      <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="font-bold text-sm text-white">{pdf?.title}</h4>
          {pdf?.subTitle && (
            <p className="text-xs font-semibold text-cyan-300 mt-0.5">{pdf.subTitle}</p>
          )}
          <p className="text-[11px] text-slate-400">
            {pdf?.teacherName ? `Pengajar: ${pdf.teacherName} • ` : ''}Sumber: {rawUrl}
          </p>
        </div>
        <button
          type="button"
          onClick={openFloatingWindow}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:brightness-110"
        >
          <Maximize2 className="w-3.5 h-3.5" /> Buka Jendela Baca Terapung
        </button>
      </div>
      <div className="w-full h-[72vh] bg-slate-950">
        <iframe
          src={embedUrl}
          title={pdf?.title || 'e-Modul'}
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN VIDEO CONFERENCE TERINTEGRASI (JITSI MEET EXTERNAL API MAX 50 PESERTA + STUDIO KAMERA)
// ============================================================================
const LiveConferenceRoom = ({
  meeting,
  isTeacherHost,
  participantName = '',
  maxParticipants = 50,
  onClose,
  showToast
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState(null);
  const [roomMode, setRoomMode] = useState('jitsi');
  const [jitsiDomain, setJitsiDomain] = useState('meet.ffmuc.net');
  const [jitsiParticipantCount, setJitsiParticipantCount] = useState(1);
  const [jitsiLoading, setJitsiLoading] = useState(true);
  const [isRoomFull, setIsRoomFull] = useState(false);

  const [camActive, setCamActive] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'Sistem PKBM YBTI',
      text: `Ruang kelas virtual ${meeting.level} (${meeting.subject}) siap digunakan.`,
      time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);

  const targetFolder = GDRIVE_KBM_FOLDERS[meeting.level] || GDRIVE_KBM_FOLDERS.ROOT;
  const standardFilename = buildStandardRecordingFilename(
    meeting.level,
    meeting.subject,
    meeting.teacherHost,
    meeting.date
  );

  const cleanRoomSlug = sanitizeFilePart(
    meeting.roomName || `PKBM_YBTI_${meeting.level}_${meeting.subject}`
  );
  const resolvedUserName = isTeacherHost
    ? `${meeting.teacherHost || 'Pengajar'} (Host)`
    : (participantName || 'Warga Belajar PKBM YBTI');

  useEffect(() => {
    if (!isRecording) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [isRecording]);

  useEffect(() => {
    if (roomMode !== 'jitsi') {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
      return;
    }

    setJitsiLoading(true);
    setIsRoomFull(false);

    const scriptId = `jitsi-external-api-${jitsiDomain.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const scriptUrl = `https://${jitsiDomain}/external_api.js`;

    const initJitsi = () => {
      if (!window.JitsiMeetExternalAPI || !jitsiContainerRef.current) return;

      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }

      const options = {
        roomName: `PKBMYBTI_${cleanRoomSlug}`,
        width: '100%',
        height: 620,
        parentNode: jitsiContainerRef.current,
        lang: 'id',
        userInfo: {
          displayName: resolvedUserName
        },
        configOverwrite: {
          prejoinPageEnabled: false,
          startWithAudioMuted: !isTeacherHost,
          startWithVideoMuted: !isTeacherHost,
          disableDeepLinking: true,
          enableWelcomePage: false,
          resolution: 480,
          constraints: {
            video: {
              height: { ideal: 480, max: 720, min: 240 }
            }
          }
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          DEFAULT_REMOTE_DISPLAY_NAME: 'Warga Belajar YBTI',
          TOOLBAR_BUTTONS: isTeacherHost
            ? [
                'microphone', 'camera', 'desktop', 'chat', 'raisehand',
                'participants-pane', 'tileview', 'fullscreen', 'mute-everyone',
                'settings', 'hangup'
              ]
            : [
                'microphone', 'camera', 'chat', 'raisehand',
                'tileview', 'fullscreen', 'hangup'
              ]
        }
      };

      const api = new window.JitsiMeetExternalAPI(jitsiDomain, options);
      jitsiApiRef.current = api;

      api.addEventListener('videoConferenceJoined', () => {
        setJitsiLoading(false);
        const total = api.getNumberOfParticipants();
        setJitsiParticipantCount(total);

        if (total > maxParticipants && !isTeacherHost) {
          setIsRoomFull(true);
          api.executeCommand('hangup');
          showToast?.(`Ruang kelas penuh (maksimal ${maxParticipants} peserta).`, 'error');
        }
      });

      const updateCount = () => {
        if (jitsiApiRef.current) {
          setJitsiParticipantCount(jitsiApiRef.current.getNumberOfParticipants());
        }
      };
      api.addEventListener('participantJoined', updateCount);
      api.addEventListener('participantLeft', updateCount);

      api.addEventListener('readyToClose', () => {
        onClose();
      });
    };

    const existingScript = document.getElementById(scriptId);
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = scriptUrl;
      script.async = true;
      script.onload = initJitsi;
      script.onerror = () => {
        setJitsiLoading(false);
        showToast?.(`Gagal memuat server Jitsi (${jitsiDomain}). Coba ganti server Jitsi di atas.`, 'error');
      };
      document.body.appendChild(script);
    } else if (window.JitsiMeetExternalAPI) {
      initJitsi();
    } else {
      existingScript.addEventListener('load', initJitsi);
    }

    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [meeting?.id, roomMode, jitsiDomain, isTeacherHost, resolvedUserName, maxParticipants]);

  const handleStartRecording = async () => {
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true
      });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(displayStream, { mimeType: 'video/webm' });

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) recordedChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const fullFileName = `${standardFilename}.webm`;
        setRecordedBlobUrl(url);
        setIsRecording(false);

        const a = document.createElement('a');
        a.href = url;
        a.download = fullFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        navigator.clipboard?.writeText(fullFileName);
        showToast?.(`Rekaman "${fullFileName}" terunduh & siap disimpan ke folder ${meeting.level}!`);
        displayStream.getTracks().forEach((track) => track.stop());
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordSeconds(0);
      showToast?.('Perekaman kelas dimulai! Pilih tab/jendela meeting ini pada popup browser.');
    } catch {
      showToast?.('Perekaman dibatalkan atau izin rekam layar ditolak browser.', 'error');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const stopLocalMedia = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    setCamActive(false);
    setIsScreenSharing(false);
  };

  const startLocalCamera = async () => {
    try {
      stopLocalMedia();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setCamActive(true);
      setCamOff(false);
      setMicMuted(false);
      setIsScreenSharing(false);
    } catch {
      setCamActive(false);
      showToast?.('Izin kamera/mikrofon diblokir browser. Klik ikon gembok di address bar untuk mengizinkan.', 'error');
    }
  };

  const handleToggleScreenShare = async () => {
    if (isScreenSharing) {
      await startLocalCamera();
      return;
    }
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      stopLocalMedia();
      localStreamRef.current = screenStream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = screenStream;
      }
      setCamActive(true);
      setIsScreenSharing(true);
      screenStream.getVideoTracks()[0].onended = () => {
        startLocalCamera();
      };
      showToast?.('Berbagi layar (Presentasi Materi) aktif!');
    } catch {
      showToast?.('Berbagi layar dibatalkan.', 'error');
    }
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const nextMuted = !micMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setMicMuted(nextMuted);
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    const nextOff = !camOff;
    localStreamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !nextOff;
    });
    setCamOff(nextOff);
  };

  useEffect(() => {
    if (roomMode === 'native') {
      startLocalCamera();
    } else {
      stopLocalMedia();
    }
    return () => stopLocalMedia();
  }, [meeting?.id, roomMode]);

  const openPopupRoom = () => {
    const popupTarget = `https://${jitsiDomain}/PKBMYBTI_${cleanRoomSlug}`;
    window.open(
      popupTarget,
      'PKBMYBTILiveConference',
      'width=1280,height=800,menubar=no,toolbar=no,location=no,status=no,resizable=yes'
    );
  };

  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: resolvedUserName,
        text: chatInput.trim(),
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setChatInput('');
  };

  return (
    <div className="rounded-2xl bg-slate-900/95 border-2 border-fuchsia-500/60 overflow-hidden shadow-[0_0_50px_rgba(217,70,239,0.3)]">
      <div className="p-4 bg-slate-950 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold flex items-center gap-1">
              <Radio className="w-3 h-3 animate-ping" /> RUANG MEETING AKTIF • {meeting.level}
            </span>
            <span className="text-xs font-bold text-cyan-300">{meeting.subject}</span>
            {roomMode === 'jitsi' && (
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold">
                👥 Peserta: {jitsiParticipantCount} / {maxParticipants} Maks
              </span>
            )}
          </div>
          <h3 className="text-sm md:text-base font-extrabold text-white mt-1">{meeting.title}</h3>
          <p className="text-[11px] text-slate-400">
            Host Pengajar: <strong className="text-slate-200">{meeting.teacherHost}</strong> • {meeting.date} ({meeting.time})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-900 p-1 border border-slate-700 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setRoomMode('jitsi')}
              className={`px-2.5 py-1 rounded-lg transition ${
                roomMode === 'jitsi' ? 'bg-indigo-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Jitsi Kelas Live (Max 50)
            </button>
            <button
              type="button"
              onClick={() => setRoomMode('native')}
              className={`px-2.5 py-1 rounded-lg transition ${
                roomMode === 'native' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              Studio Kamera Lokal
            </button>
          </div>

          {roomMode === 'jitsi' && (
            <select
              value={jitsiDomain}
              onChange={(e) => setJitsiDomain(e.target.value)}
              title="Pilih Server Jitsi"
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-[11px] font-semibold text-slate-200"
            >
              <option value="meet.ffmuc.net">Server: meet.ffmuc.net (Tanpa Batas Waktu)</option>
              <option value="meet.jit.si">Server: meet.jit.si (Official)</option>
            </select>
          )}

          {roomMode === 'jitsi' && isTeacherHost && (
            <button
              type="button"
              onClick={() => jitsiApiRef.current?.executeCommand('muteEveryone')}
              className="px-3 py-2 rounded-xl bg-amber-600/30 hover:bg-amber-600/50 border border-amber-400/40 text-amber-200 text-xs font-bold"
            >
              🔇 Mute Semua Siswa
            </button>
          )}

          <button
            type="button"
            onClick={openPopupRoom}
            className="px-3.5 py-2 rounded-xl bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-400/40 text-cyan-200 text-xs font-bold flex items-center gap-1.5"
          >
            <Maximize2 className="w-4 h-4" /> Buka Jendela Penuh
          </button>

          {isTeacherHost && (
            <>
              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
                >
                  <Radio className="w-4 h-4" /> Rekam Meeting
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5 animate-pulse"
                >
                  <StopCircle className="w-4 h-4" /> Stop Rekam ({formatDuration(recordSeconds)})
                </button>
              )}

              <a
                href={targetFolder.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl bg-emerald-600/25 hover:bg-emerald-600/40 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center gap-1.5"
              >
                <FolderOpen className="w-4 h-4" /> Folder GDrive {meeting.level}
              </a>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              if (jitsiApiRef.current) {
                jitsiApiRef.current.dispose();
                jitsiApiRef.current = null;
              }
              stopLocalMedia();
              onClose();
            }}
            className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-600 text-rose-200 hover:text-white text-xs font-bold flex items-center gap-1"
          >
            <X className="w-4 h-4" /> Tutup Room
          </button>
        </div>
      </div>

      {isTeacherHost && (
        <div className="px-4 py-2 bg-indigo-950/70 border-b border-indigo-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-indigo-200">
            Nama File Rekaman Otomatis: <strong className="font-mono text-cyan-300">{standardFilename}.webm</strong>
          </span>
          {recordedBlobUrl && (
            <a
              href={targetFolder.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1 rounded bg-emerald-600 text-white font-bold"
            >
              ✓ Simpan Rekaman ke Folder {meeting.level} →
            </a>
          )}
        </div>
      )}

      {roomMode === 'jitsi' ? (
        <div className="w-full bg-slate-950">
          {isRoomFull ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-lg font-extrabold text-rose-400">
                Ruang Kelas Penuh (Maksimal {maxParticipants} Peserta)
              </p>
              <p className="text-xs text-slate-300">
                Kapasitas kelas saat ini telah mencapai batas 50 orang. Silakan hubungi Pengajar atau Admin PKBM YBTI.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Kembali ke Jadwal
              </button>
            </div>
          ) : (
            <>
              {jitsiLoading && (
                <div className="p-8 text-center text-xs text-cyan-300 animate-pulse">
                  Menghubungkan ke ruang kelas Jitsi ({jitsiDomain}) untuk maksimal {maxParticipants} peserta...
                </div>
              )}
              <div ref={jitsiContainerRef} className="w-full min-h-[620px]" />
            </>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-[#080d1a] min-h-[68vh]">
          <div className="lg:col-span-8 p-4 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-slate-800">
            <div className="relative flex-1 min-h-[380px] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${!isScreenSharing ? 'scale-x-[-1]' : ''} ${
                  !camActive || camOff ? 'hidden' : 'block'
                }`}
              />

              {(!camActive || camOff) && (
                <div className="text-center space-y-3 p-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-fuchsia-600 to-indigo-600 mx-auto flex items-center justify-center text-2xl font-extrabold text-white shadow-xl">
                    {(meeting.teacherHost || 'YB').slice(0, 2).toUpperCase()}
                  </div>
                  <p className="text-sm font-bold text-white">
                    {camOff ? 'Kamera Dinonaktifkan Sementara' : 'Kamera Belum Terhubung'}
                  </p>
                  {!camActive && (
                    <button
                      type="button"
                      onClick={startLocalCamera}
                      className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs shadow-lg"
                    >
                      Aktifkan Kamera & Mikrofon Sekarang
                    </button>
                  )}
                </div>
              )}

              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{resolvedUserName}</span>
                {isScreenSharing && <span className="text-cyan-300 font-bold">• Share Screen Aktif</span>}
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={toggleMic}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  micMuted ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-emerald-300'
                }`}
              >
                {micMuted ? '🔇 Unmute Mic' : '🎙️ Mic Aktif'}
              </button>

              <button
                type="button"
                onClick={toggleCam}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  camOff ? 'bg-rose-600 text-white' : 'bg-slate-800 hover:bg-slate-700 text-cyan-300'
                }`}
              >
                {camOff ? '📷 Nyalakan Kamera' : '📹 Kamera Aktif'}
              </button>

              <button
                type="button"
                onClick={handleToggleScreenShare}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                  isScreenSharing
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isScreenSharing ? '⏹️ Stop Share Layar' : '🖥️ Share Screen / Materi'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 p-4 flex flex-col justify-between bg-slate-950/60">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-extrabold text-white">💬 Diskusi Kelas Live</span>
                <span className="text-[11px] text-emerald-400 font-semibold">● Terhubung</span>
              </div>

              <div className="h-[46vh] overflow-y-auto space-y-2.5 pr-1">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-cyan-300">{msg.sender}</span>
                      <span className="text-slate-500">{msg.time}</span>
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <form onSubmit={handleSendChat} className="pt-3 border-t border-slate-800 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ketik pesan ke kelas..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs hover:brightness-110"
              >
                Kirim
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// KOMPONEN UTAMA APLIKASI (APP) - TERHUBUNG PENUH KE SUPABASE CLOUD
// ============================================================================
export default function App() {
  const [students, setStudents] = useState(() => {
    const saved = localStorage.getItem('ybti_students');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  const [videos, setVideos] = useState(() => {
    const saved = localStorage.getItem('ybti_videos');
    return saved ? JSON.parse(saved) : INITIAL_VIDEOS;
  });
  const [pdfs, setPdfs] = useState(() => {
    const saved = localStorage.getItem('ybti_pdfs');
    return saved ? JSON.parse(saved) : INITIAL_PDFS;
  });
  const [meetings, setMeetings] = useState(() => {
    const saved = localStorage.getItem('ybti_meetings');
    return saved ? JSON.parse(saved) : INITIAL_MEETINGS;
  });
  const [quizzes, setQuizzes] = useState(() => {
    const saved = localStorage.getItem('ybti_quizzes');
    return saved ? JSON.parse(saved) : INITIAL_QUIZZES;
  });
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('ybti_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  // Konfigurasi Supabase (Prioritas .env / GitHub Secrets, fallback localStorage)
  const [supabaseConfig, setSupabaseConfig] = useState(() => {
    const saved = localStorage.getItem('ybti_supabase');
    const parsed = saved ? JSON.parse(saved) : {};
    const finalUrl = ENV_SUPABASE_URL || parsed.url || '';
    const finalKey = ENV_SUPABASE_ANON_KEY || parsed.anonKey || '';
    return {
      url: finalUrl,
      anonKey: finalKey,
      connected: Boolean(finalUrl && finalKey)
    };
  });
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  const db = useMemo(
    () => createSupabaseRestClient(supabaseConfig.url, supabaseConfig.anonKey),
    [supabaseConfig.url, supabaseConfig.anonKey]
  );

  // Sinkronisasi Data dari Supabase Cloud saat aplikasi dibuka (Laptop & Mobile)
  const fetchAllFromSupabase = async (silent = false) => {
    if (!db.isValid) return;
    setIsSyncingCloud(true);
    try {
      // 1. Ambil Data Siswa dari tabel `students`
      const remoteStudents = await db.select('students', 'select=*&order=created_at.desc');
      if (Array.isArray(remoteStudents) && remoteStudents.length > 0) {
        const mappedStudents = remoteStudents.map((row) => ({
          id: row.id,
          username: row.username,
          password: row.password,
          level: row.jenjang || 'Paket C',
          profile: {
            pasFoto: row.pas_foto_url || createAvatarPlaceholder((row.nama_lengkap || row.username || 'YB').slice(0, 2).toUpperCase(), '#0891b2'),
            namaLengkap: row.nama_lengkap || '',
            gender: row.gender || 'Laki-laki',
            tempatLahir: row.tempat_lahir || '',
            tanggalLahir: row.tanggal_lahir || '',
            umur: row.umur || '',
            nik: row.nik || '',
            namaIbu: row.nama_ibu || '',
            alamatKtp: row.alamat_ktp || '',
            domisili: row.domisili_json || {
              noRumah: '', rtRw: '', desa: '', kecamatan: '', kotaKab: '', provinsi: '', kodePos: ''
            },
            tahunLulusSd: row.tahun_lulus_sd || '',
            tahunLulusSmp: row.tahun_lulus_smp || '',
            berkasKtp: row.berkas_ktp || '',
            berkasKk: row.berkas_kk || '',
            berkasAkte: row.berkas_akte || '',
            alasanTanpaAkte: row.alasan_tanpa_akte || '',
            berkasIjazahSd: row.berkas_ijazah_sd || '',
            berkasIjazahSmp: row.berkas_ijazah_smp || ''
          }
        }));
        setStudents(mappedStudents);
      }

      // 2. Ambil Materi (PDF / Video / Conference / Quiz) dari tabel `materials`
      const remoteMaterials = await db.select('materials', 'select=*&order=created_at.desc');
      if (Array.isArray(remoteMaterials) && remoteMaterials.length > 0) {
        const cloudPdfs = [];
        const cloudVideos = [];
        const cloudMeetings = [];
        const cloudQuizzes = [];

        remoteMaterials.forEach((m) => {
          const meta = m.metadata && typeof m.metadata === 'object' ? m.metadata : {};
          const mType = (m.type || meta.type || 'pdf').toLowerCase();

          if (mType === 'video') {
            cloudVideos.push({
              id: m.id,
              level: m.jenjang || 'Paket C',
              subject: m.mapel || 'Umum',
              subTitle: m.sub_judul || meta.subTitle || '',
              title: m.judul || `${m.mapel} — ${m.sub_judul || 'Video'}`,
              url: m.url || '',
              durationEstimate: meta.durationEstimate || '15 Menit'
            });
          } else if (mType === 'meeting') {
            cloudMeetings.push({
              id: m.id,
              level: m.jenjang || 'Paket C',
              subject: m.mapel || 'Umum',
              title: m.judul || `Kelas Live ${m.mapel}`,
              teacherHost: m.pengajar || meta.teacherHost || 'Tutor PKBM YBTI',
              date: meta.date || new Date().toISOString().slice(0, 10),
              time: meta.time || '19:30 WIB',
              roomName: meta.roomName || `PKBM-YBTI-${m.id}`,
              gdriveFolderUrl: meta.gdriveFolderUrl || GDRIVE_KBM_FOLDERS[m.jenjang]?.url || GDRIVE_KBM_FOLDERS.ROOT.url,
              status: 'LIVE'
            });
          } else if (mType === 'quiz') {
            cloudQuizzes.push({
              id: m.id,
              level: m.jenjang || 'Paket C',
              subject: m.mapel || 'Umum',
              category: m.sub_judul || meta.category || 'Penilaian Harian (PH)',
              questions: Array.isArray(meta.questions) ? meta.questions : []
            });
          } else {
            cloudPdfs.push({
              id: m.id,
              level: m.jenjang || 'Paket C',
              subject: m.mapel || 'Umum',
              subTitle: m.sub_judul || meta.subTitle || '',
              title: m.judul || `e-Modul ${m.jenjang} — ${m.mapel}`,
              sourceUrl: m.url || '',
              isExternalPortal: true,
              teacherName: m.pengajar || meta.teacherName || 'Admin PKBM YBTI',
              teachDate: meta.teachDate || '',
              teachTime: meta.teachTime || 'Mandiri',
              pages: []
            });
          }
        });

        if (cloudPdfs.length > 0) setPdfs(cloudPdfs);
        if (cloudVideos.length > 0) setVideos(cloudVideos);
        if (cloudMeetings.length > 0) setMeetings(cloudMeetings);
        if (cloudQuizzes.length > 0) setQuizzes(cloudQuizzes);
      }

      // 3. Ambil Log Belajar dari tabel `learning_logs`
      const remoteLogs = await db.select('learning_logs', 'select=*&order=created_at.desc&limit=200');
      if (Array.isArray(remoteLogs) && remoteLogs.length > 0) {
        const visits = [];
        const videoWatches = [];
        const pdfReads = [];
        const quizResults = [];

        remoteLogs.forEach((lg) => {
          const actType = lg.activity_type || '';
          const ts = (lg.created_at || new Date().toISOString()).replace('T', ' ').slice(0, 19);
          if (actType === 'visit') {
            visits.push({
              id: lg.id,
              studentId: lg.student_id,
              studentName: lg.student_name || 'Siswa',
              level: lg.jenjang || 'Paket C',
              timestamp: ts,
              activity: lg.title || 'Login ke Portal Pembelajaran'
            });
          } else if (actType === 'video') {
            videoWatches.push({
              id: lg.id,
              studentId: lg.student_id,
              studentName: lg.student_name || 'Siswa',
              videoId: lg.item_id,
              title: lg.title || 'Video Pembelajaran',
              subject: lg.mapel || '',
              durationSeconds: Number(lg.duration_seconds || 0),
              playCount: 1,
              lastWatched: ts.slice(0, 16)
            });
          } else if (actType === 'pdf') {
            pdfReads.push({
              id: lg.id,
              studentId: lg.student_id,
              studentName: lg.student_name || 'Siswa',
              pdfId: lg.item_id,
              title: lg.title || 'e-Modul',
              subject: lg.mapel || '',
              durationSeconds: Number(lg.duration_seconds || 0),
              lastRead: ts.slice(0, 16)
            });
          } else if (actType === 'quiz') {
            quizResults.push({
              id: lg.id,
              studentId: lg.student_id,
              studentName: lg.student_name || 'Siswa',
              quizId: lg.item_id,
              subject: lg.mapel || '',
              category: lg.title || 'Ujian',
              score: Number(lg.score || 0),
              date: ts.slice(0, 16)
            });
          }
        });

        setLogs((prev) => ({
          visits: visits.length ? visits : prev.visits,
          videoWatches: videoWatches.length ? videoWatches : prev.videoWatches,
          pdfReads: pdfReads.length ? pdfReads : prev.pdfReads,
          quizResults: quizResults.length ? quizResults : prev.quizResults
        }));
      }

      if (!silent) {
        showToast('Data berhasil disinkronkan dari Supabase Cloud!');
      }
    } catch (err) {
      console.warn('Supabase sync info:', err?.message || err);
      if (!silent) {
        showToast('Gagal memuat dari Supabase. Cek tabel/RLS policy Supabase.', 'error');
      }
    } finally {
      setIsSyncingCloud(false);
    }
  };

  useEffect(() => {
    if (db.isValid) {
      fetchAllFromSupabase(true);
    }
  }, [db.isValid]);

  // Helper Simpan/Hapus ke Supabase Cloud
  const syncMaterialToCloud = async (item, type) => {
    if (!db.isValid) return;
    try {
      await db.insert('materials', {
        type,
        jenjang: item.level,
        mapel: item.subject,
        sub_judul: item.subTitle || '',
        judul: item.title,
        url: item.sourceUrl || item.url || '',
        pengajar: item.teacherName || item.teacherHost || 'Admin PKBM YBTI',
        metadata: {
          localId: item.id,
          type,
          subTitle: item.subTitle || '',
          teacherName: item.teacherName || '',
          teacherHost: item.teacherHost || '',
          teachDate: item.teachDate || '',
          teachTime: item.teachTime || '',
          date: item.date || '',
          time: item.time || '',
          roomName: item.roomName || '',
          gdriveFolderUrl: item.gdriveFolderUrl || '',
          durationEstimate: item.durationEstimate || '',
          category: item.category || '',
          questions: item.questions || []
        }
      });
    } catch (err) {
      console.error('Gagal menyimpan materi ke Supabase:', err);
      showToast('Tersimpan lokal, namun gagal kirim ke Supabase (cek RLS Policy tabel materials).', 'error');
    }
  };

  const deleteMaterialFromCloud = async (id) => {
    if (!db.isValid || !id) return;
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isUuid) {
        await db.remove('materials', `id=eq.${id}`);
      }
    } catch (err) {
      console.warn('Hapus materi cloud:', err);
    }
  };

  const syncStudentToCloud = async (st) => {
    if (!db.isValid) return;
    try {
      const p = st.profile || {};
      await db.upsert(
        'students',
        {
          username: st.username,
          password: st.password,
          jenjang: st.level,
          nama_lengkap: p.namaLengkap || '',
          gender: p.gender || '',
          tempat_lahir: p.tempatLahir || '',
          tanggal_lahir: p.tanggalLahir || null,
          umur: p.umur || '',
          nik: p.nik || '',
          nama_ibu: p.namaIbu || '',
          alamat_ktp: p.alamatKtp || '',
          domisili_json: p.domisili || {},
          tahun_lulus_sd: p.tahunLulusSd || '',
          tahun_lulus_smp: p.tahunLulusSmp || '',
          pas_foto_url: p.pasFoto || '',
          berkas_kk: p.berkasKk || '',
          berkas_ktp: p.berkasKtp || '',
          berkas_akte: p.berkasAkte || '',
          alasan_tanpa_akte: p.alasanTanpaAkte || '',
          berkas_ijazah_sd: p.berkasIjazahSd || '',
          berkas_ijazah_smp: p.berkasIjazahSmp || ''
        },
        'username'
      );
    } catch (err) {
      console.error('Gagal sinkron siswa ke Supabase:', err);
    }
  };

  const deleteStudentFromCloud = async (st) => {
    if (!db.isValid || !st?.username) return;
    try {
      await db.remove('students', `username=eq.${encodeURIComponent(st.username)}`);
    } catch (err) {
      console.warn('Hapus siswa cloud:', err);
    }
  };

  const syncLogToCloud = async (logPayload) => {
    if (!db.isValid) return;
    try {
      await db.insert('learning_logs', logPayload);
    } catch (err) {
      console.warn('Log cloud:', err);
    }
  };

  useEffect(() => { localStorage.setItem('ybti_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('ybti_videos', JSON.stringify(videos)); }, [videos]);
  useEffect(() => { localStorage.setItem('ybti_pdfs', JSON.stringify(pdfs)); }, [pdfs]);
  useEffect(() => { localStorage.setItem('ybti_meetings', JSON.stringify(meetings)); }, [meetings]);
  useEffect(() => { localStorage.setItem('ybti_quizzes', JSON.stringify(quizzes)); }, [quizzes]);
  useEffect(() => { localStorage.setItem('ybti_logs', JSON.stringify(logs)); }, [logs]);
  useEffect(() => { localStorage.setItem('ybti_supabase', JSON.stringify(supabaseConfig)); }, [supabaseConfig]);

  const [authSession, setAuthSession] = useState(() => {
    const raw = sessionStorage.getItem('ybti_active_session');
    return raw ? JSON.parse(raw) : null;
  });

  const [loginRole, setLoginRole] = useState('student');
  const [adminTokenInput, setAdminTokenInput] = useState('');
  const [teacherNameInput, setTeacherNameInput] = useState('');
  const [teacherTokenInput, setTeacherTokenInput] = useState('');
  const [studentUserInput, setStudentUserInput] = useState('siswa_ybti01');
  const [studentPassInput, setStudentPassInput] = useState('123');
  const [loginError, setLoginError] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  const [remainingIdleSec, setRemainingIdleSec] = useState(SESSION_TIMEOUT_MS / 1000);

  useEffect(() => {
    if (!authSession || authSession.role !== 'student') return;

    const resetIdleTimer = () => {
      const now = Date.now();
      const updated = { ...authSession, lastActivity: now };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(updated));
      setRemainingIdleSec(SESSION_TIMEOUT_MS / 1000);
    };

    const events = ['click', 'mousedown', 'keydown', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer));

    const interval = setInterval(() => {
      const currentRaw = sessionStorage.getItem('ybti_active_session');
      if (!currentRaw) return;
      const current = JSON.parse(currentRaw);
      const elapsed = Date.now() - (current.lastActivity || Date.now());
      const left = Math.max(0, Math.floor((SESSION_TIMEOUT_MS - elapsed) / 1000));
      setRemainingIdleSec(left);

      if (elapsed >= SESSION_TIMEOUT_MS) {
        sessionStorage.removeItem('ybti_active_session');
        setAuthSession(null);
        setLoginError('Sesi otomatis berakhir karena tidak ada aktivitas klik selama 3 jam.');
      }
    }, 1000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
      clearInterval(interval);
    };
  }, [authSession?.role, authSession?.studentId]);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    const token = adminTokenInput.trim();
    if (token === ADMIN_MAIN_TOKEN) {
      const session = { role: 'admin', loginAt: Date.now() };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(session));
      setAuthSession(session);
      setLoginError('');
      showToast('Selamat datang di Command Center Admin Utama PKBM YBTI!');
    } else if (token === ADMIN_2_TOKEN) {
      const session = { role: 'admin2', loginAt: Date.now() };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(session));
      setAuthSession(session);
      setLoginError('');
      showToast('Login berhasil sebagai Admin 2 (Mode Lihat & Unduh Data Siswa).');
    } else {
      setLoginError('Token Admin tidak valid! Gunakan token Admin Utama atau Admin 2.');
    }
  };

  const handleTeacherLogin = (e) => {
    e.preventDefault();
    if (teacherTokenInput.trim() === TEACHER_TOKEN) {
      const session = {
        role: 'teacher',
        teacherName: teacherNameInput.trim() || 'Tutor PKBM YBTI',
        loginAt: Date.now()
      };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(session));
      setAuthSession(session);
      setLoginError('');
      showToast(`Selamat datang, ${session.teacherName}!`);
    } else {
      setLoginError('Token Guru tidak valid! Hubungi Admin Utama PKBM YBTI.');
    }
  };

  const handleStudentLogin = (e) => {
    e.preventDefault();
    const found = students.find(
      (s) => s.username.toLowerCase() === studentUserInput.trim().toLowerCase() && s.password === studentPassInput.trim()
    );
    if (found) {
      const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
      const session = { role: 'student', studentId: found.id, lastActivity: Date.now() };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(session));
      setAuthSession(session);
      setLoginError('');

      const studentDisplayName = found.profile.namaLengkap || found.username;
      setLogs((prev) => ({
        ...prev,
        visits: [
          {
            id: `v-${Date.now()}`,
            studentId: found.id,
            studentName: studentDisplayName,
            level: found.level,
            timestamp: nowStr,
            activity: 'Login ke Portal Pembelajaran'
          },
          ...prev.visits
        ]
      }));
      syncLogToCloud({
        student_id: String(found.id),
        student_name: studentDisplayName,
        jenjang: found.level,
        activity_type: 'visit',
        title: 'Login ke Portal Pembelajaran'
      });
      showToast(`Halo, ${studentDisplayName}! Selamat belajar.`);
    } else {
      setLoginError('Username atau Password siswa tidak ditemukan.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('ybti_active_session');
    setAuthSession(null);
    setAdminTokenInput('');
    setTeacherTokenInput('');
  };

  if (!authSession) {
    return (
      <div className="min-h-screen bg-[#060913] text-white relative overflow-hidden flex items-center justify-center p-4">
        <div className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-cyan-500/20 blur-[120px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 text-center lg:text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-cyan-400/30 text-cyan-300 text-xs font-semibold">
              <Sparkles className="w-4 h-4" />
              <span>DIGITAL LEARNING ECOSYSTEM • PKBM YBTI</span>
              {db.isValid && (
                <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                  ● Cloud Terhubung
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Pendidikan Kesetaraan{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
                Paket A, B & C
              </span>{' '}
              T.A 2026/2027
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Portal pembelajaran terpadu dengan Live Video Conference, integrasi e-Modul Kemendikdasmen, video terproteksi Google Drive, dan manajemen berkas terpusat.
            </p>

            <OnlineSchoolIllustration />
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-slate-900/75 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl">
              <div className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-950/90 border border-white/10 mb-6">
                <button
                  type="button"
                  onClick={() => { setLoginRole('student'); setLoginError(''); }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                    loginRole === 'student'
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" /> Siswa
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginRole('teacher'); setLoginError(''); }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                    loginRole === 'teacher'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> Guru
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginRole('admin'); setLoginError(''); }}
                  className={`py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all ${
                    loginRole === 'admin'
                      ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-4 h-4" /> Admin
                </button>
              </div>

              {loginError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{loginError}</span>
                </div>
              )}

              {loginRole === 'student' && (
                <form onSubmit={handleStudentLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Username Warga Belajar
                    </label>
                    <input
                      type="text"
                      required
                      value={studentUserInput}
                      onChange={(e) => setStudentUserInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Password Akun
                    </label>
                    <input
                      type="password"
                      required
                      value={studentPassInput}
                      onChange={(e) => setStudentPassInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <div className="pt-1">
                    <p className="text-[11px] text-slate-400 mb-2">Akun demo cepat per jenjang:</p>
                    <div className="flex flex-wrap gap-2">
                      {students.slice(0, 3).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => { setStudentUserInput(st.username); setStudentPassInput(st.password); }}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-[11px] text-cyan-300"
                        >
                          {st.level}: {st.username}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                  >
                    Masuk Ruang Belajar Siswa
                  </button>
                </form>
              )}

              {loginRole === 'teacher' && (
                <form onSubmit={handleTeacherLogin} className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200 leading-relaxed">
                    Portal Tutor / Guru <strong>PKBM YBTI</strong>. Anda dapat menambahkan materi PDF/GDrive beserta jadwal mengajar serta menjadi <strong>Host Video Conference</strong>.
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Nama Lengkap Pengajar (Gelar)
                    </label>
                    <input
                      type="text"
                      required
                      value={teacherNameInput}
                      onChange={(e) => setTeacherNameInput(e.target.value)}
                      placeholder="Contoh: Drs. Hendra Wijaya, M.Pd"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Token Akses Guru
                    </label>
                    <input
                      type="password"
                      required
                      value={teacherTokenInput}
                      onChange={(e) => setTeacherTokenInput(e.target.value)}
                      placeholder="Masukkan token guru (guru2026)..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm tracking-widest focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                  >
                    Masuk Ruang Guru & Host Kelas
                  </button>
                </form>
              )}

              {loginRole === 'admin' && (
                <form onSubmit={handleAdminLogin} className="space-y-5">
                  <div className="p-4 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/30 text-xs text-fuchsia-200 leading-relaxed">
                    • <strong>Admin Utama:</strong> Akses penuh seluruh manajemen LMS & penjadwalan.<br />
                    • <strong>Admin 2 (Token: <code className="text-cyan-300">admin2</code>):</strong> Khusus melihat & mengunduh data/berkas siswa untuk administrasi.
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Token Akses Admin / Admin 2
                    </label>
                    <input
                      type="password"
                      required
                      value={adminTokenInput}
                      onChange={(e) => setAdminTokenInput(e.target.value)}
                      placeholder="Masukkan token otorisasi..."
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm tracking-widest focus:border-fuchsia-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                  >
                    Otorisasi Masuk Dashboard Admin
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[100] px-4 py-3 rounded-2xl bg-slate-900/95 border border-cyan-400/50 text-white text-xs font-semibold shadow-2xl flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg.msg}</span>
        </div>
      )}

      {(authSession.role === 'admin' || authSession.role === 'admin2') && (
        <AdminDashboard
          isReadOnlyAdmin2={authSession.role === 'admin2'}
          students={students}
          setStudents={setStudents}
          videos={videos}
          setVideos={setVideos}
          pdfs={pdfs}
          setPdfs={setPdfs}
          meetings={meetings}
          setMeetings={setMeetings}
          quizzes={quizzes}
          setQuizzes={setQuizzes}
          logs={logs}
          onLogout={handleLogout}
          showToast={showToast}
          supabaseConfig={supabaseConfig}
          setSupabaseConfig={setSupabaseConfig}
          showSupabaseModal={showSupabaseModal}
          setShowSupabaseModal={setShowSupabaseModal}
          onSyncCloud={() => fetchAllFromSupabase(false)}
          isSyncingCloud={isSyncingCloud}
          syncMaterialToCloud={syncMaterialToCloud}
          deleteMaterialFromCloud={deleteMaterialFromCloud}
          syncStudentToCloud={syncStudentToCloud}
          deleteStudentFromCloud={deleteStudentFromCloud}
        />
      )}

      {authSession.role === 'teacher' && (
        <TeacherDashboard
          teacherName={authSession.teacherName}
          pdfs={pdfs}
          setPdfs={setPdfs}
          meetings={meetings}
          onLogout={handleLogout}
          showToast={showToast}
          syncMaterialToCloud={syncMaterialToCloud}
          onSyncCloud={() => fetchAllFromSupabase(false)}
          isSyncingCloud={isSyncingCloud}
        />
      )}

      {authSession.role === 'student' && (
        <StudentDashboard
          student={students.find((s) => s.id === authSession.studentId) || students[0]}
          updateStudent={(updated) => {
            setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
            syncStudentToCloud(updated);
          }}
          videos={videos}
          pdfs={pdfs}
          meetings={meetings}
          quizzes={quizzes}
          logs={logs}
          setLogs={setLogs}
          remainingIdleSec={remainingIdleSec}
          onLogout={handleLogout}
          showToast={showToast}
          onSyncCloud={() => fetchAllFromSupabase(false)}
          isSyncingCloud={isSyncingCloud}
          syncLogToCloud={syncLogToCloud}
        />
      )}
    </div>
  );
}

// ============================================================================
// DASHBOARD GURU (INPUT MATERI PDF/GDRIVE + JADWAL & HOST VIDEO CONFERENCE)
// ============================================================================
function TeacherDashboard({
  teacherName, pdfs, setPdfs, meetings, onLogout, showToast,
  syncMaterialToCloud, onSyncCloud, isSyncingCloud
}) {
  const [activeTab, setActiveTab] = useState('materials');
  const [level, setLevel] = useState('Paket C');
  const [subject, setSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [subTitle, setSubTitle] = useState('');
  const [customTeacher, setCustomTeacher] = useState(teacherName);
  const [teachDate, setTeachDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [teachTime, setTeachTime] = useState('08:00 - 09:30 WIB');
  const [materialTitle, setMaterialTitle] = useState('');
  const [gdrivePdfUrl, setGdrivePdfUrl] = useState('');
  const [activeMeeting, setActiveMeeting] = useState(null);

  useEffect(() => {
    setSubject(SUBJECTS_BY_LEVEL[level][0]);
  }, [level]);

  const targetFolder = GDRIVE_KBM_FOLDERS[level] || GDRIVE_KBM_FOLDERS.ROOT;
  const autoFileNamePreview = buildStandardRecordingFilename(level, subject, customTeacher, teachDate);

  const handleAddTeacherMaterial = async (e) => {
    e.preventDefault();
    if (!gdrivePdfUrl.trim()) return;
    const cleanSub = subTitle.trim();
    const defaultTitle = cleanSub
      ? `${subject} — ${cleanSub}`
      : `${autoFileNamePreview} (Modul PDF)`;
    const newPdf = {
      id: `pdf-guru-${Date.now()}`,
      level,
      subject,
      subTitle: cleanSub,
      title: materialTitle.trim() || defaultTitle,
      sourceUrl: gdrivePdfUrl.trim(),
      isExternalPortal: true,
      teacherName: customTeacher.trim(),
      teachDate,
      teachTime,
      pages: []
    };
    setPdfs((prev) => [newPdf, ...prev]);
    await syncMaterialToCloud?.(newPdf, 'pdf');
    setSubTitle('');
    setMaterialTitle('');
    setGdrivePdfUrl('');
    showToast(`Materi ${level} (${subject}) tersimpan ke Cloud & siap diakses siswa di HP/Laptop!`);
  };

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
            <UserCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-base md:text-lg text-white">
              PORTAL GURU & TUTOR <span className="text-emerald-400">PKBM YBTI</span>
            </h1>
            <p className="text-[11px] text-slate-400">Pengajar: {teacherName} • KBM T.A 2026/2027</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onSyncCloud}
            disabled={isSyncingCloud}
            className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
            <span>Refresh Data Cloud</span>
          </button>
          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </header>

      <nav className="bg-slate-900/50 border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('materials')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeTab === 'materials'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <FileText className="w-4 h-4" /> Tambah Materi PDF & Link Google Drive
        </button>
        <button
          onClick={() => setActiveTab('conference')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
            activeTab === 'conference'
              ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-lg'
              : 'bg-white/5 text-slate-300 hover:bg-white/10'
          }`}
        >
          <Radio className="w-4 h-4" /> Host Video Conference & Rekam ke GDrive ({meetings.length})
        </button>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {activeTab === 'materials' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/85 border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-emerald-400" /> Input Materi PDF / Link Google Drive
                </h3>
                <a
                  href={targetFolder.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" /> Folder {level}
                </a>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 text-[11px] space-y-1">
                <p className="text-slate-400">Standar Penamaan Otomatis File ({level}):</p>
                <p className="font-mono font-bold text-cyan-300 break-all">{autoFileNamePreview}.pdf</p>
              </div>

              <form onSubmit={handleAddTeacherMaterial} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">1. Jenjang Paket *</label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
                    >
                      <option value="Paket A">Paket A (Setara SD)</option>
                      <option value="Paket B">Paket B (Setara SMP)</option>
                      <option value="Paket C">Paket C (Setara SMA - IPA/IPS)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">2. Mata Pelajaran *</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-emerald-300"
                    >
                      {SUBJECTS_BY_LEVEL[level].map((subj) => (
                        <option key={subj} value={subj}>{subj}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">3. Sub Judul Mapel / Bab Materi (Isi Manual) *</label>
                  <input
                    type="text"
                    required
                    value={subTitle}
                    onChange={(e) => setSubTitle(e.target.value)}
                    placeholder="Contoh: Bab 1 - Teks Laporan Hasil Observasi"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">4. Nama Pengajar *</label>
                  <input
                    type="text"
                    required
                    value={customTeacher}
                    onChange={(e) => setCustomTeacher(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">5. Tanggal Mengajar *</label>
                    <input
                      type="date"
                      required
                      value={teachDate}
                      onChange={(e) => setTeachDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">6. Jam Mengajar *</label>
                    <input
                      type="text"
                      required
                      value={teachTime}
                      onChange={(e) => setTeachTime(e.target.value)}
                      placeholder="Contoh: 08:00 - 09:30 WIB"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">7. Judul Modul (Opsional - Otomatis jika kosong)</label>
                  <input
                    type="text"
                    value={materialTitle}
                    onChange={(e) => setMaterialTitle(e.target.value)}
                    placeholder={subTitle.trim() ? `${subject} — ${subTitle.trim()}` : autoFileNamePreview}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">8. Paste Link PDF / Google Drive ({level}) *</label>
                  <input
                    type="url"
                    required
                    value={gdrivePdfUrl}
                    onChange={(e) => setGdrivePdfUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-cyan-300"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                >
                  Simpan & Publikasikan ke Siswa {level}
                </button>
              </form>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <h3 className="font-bold text-base text-white">Riwayat Materi PDF & GDrive yang Dipublikasikan ({pdfs.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pdfs.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 space-y-1.5">
                    <PdfFrontCoverPreview pdf={p} />
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                        {p.level} • {p.subject}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{p.teachDate}</span>
                    </div>
                    <h4 className="font-bold text-sm text-white">{p.title}</h4>
                    {p.subTitle && (
                      <p className="text-xs font-semibold text-cyan-300">Sub Judul: {p.subTitle}</p>
                    )}
                    <p className="text-xs text-slate-400">Pengajar: {p.teacherName || 'Tutor PKBM YBTI'} • {p.teachTime}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'conference' && (
          <div className="space-y-6">
            {activeMeeting && (
              <LiveConferenceRoom
                meeting={activeMeeting}
                isTeacherHost={true}
                participantName={teacherName || activeMeeting.teacherHost}
                maxParticipants={50}
                onClose={() => setActiveMeeting(null)}
                showToast={showToast}
              />
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {meetings.map((m) => {
                const folder = GDRIVE_KBM_FOLDERS[m.level] || GDRIVE_KBM_FOLDERS.ROOT;
                return (
                  <div key={m.id} className="p-5 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-bold">
                          {m.level} • {m.subject}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {m.status}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-white">{m.title}</h4>
                      <p className="text-xs text-slate-400">Host: <strong className="text-slate-200">{m.teacherHost}</strong></p>
                      <p className="text-xs text-cyan-300 font-mono">{m.date} • {m.time}</p>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-slate-800">
                      <button
                        onClick={() => setActiveMeeting(m)}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg hover:brightness-110"
                      >
                        <Radio className="w-4 h-4" /> Masuk Sebagai Host & Rekam
                      </button>
                      <a
                        href={folder.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[11px] font-semibold flex items-center justify-center gap-1.5"
                      >
                        <FolderOpen className="w-3.5 h-3.5" /> Buka Folder GDrive {m.level}
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// DASHBOARD ADMIN UTAMA & ADMIN 2 (MODE KHUSUS ADMINISTRASI & UNDUH DATA)
// ============================================================================
function AdminDashboard({
  isReadOnlyAdmin2, students, setStudents, videos, setVideos, pdfs, setPdfs,
  meetings, setMeetings, quizzes, setQuizzes, logs, onLogout, showToast,
  supabaseConfig, setSupabaseConfig, showSupabaseModal, setShowSupabaseModal,
  onSyncCloud, isSyncingCloud, syncMaterialToCloud, deleteMaterialFromCloud,
  syncStudentToCloud, deleteStudentFromCloud
}) {
  const [activeTab, setActiveTab] = useState('students');
  const [hoverPreview, setHoverPreview] = useState(null);

  const handleDocMouseEnter = (e, title, imageUrl, studentName) => {
    if (!imageUrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 360, Math.max(16, rect.left - 120));
    const y = rect.top > 300 ? rect.top - 255 : rect.bottom + 10;
    setHoverPreview({ title, imageUrl, studentName, x, y });
  };

  const [genLevel, setGenLevel] = useState('Paket C');
  const [genCount, setGenCount] = useState(1);
  const [copiedId, setCopiedId] = useState(null);
  const [filterLevel, setFilterLevel] = useState('ALL');
  const [searchStudent, setSearchStudent] = useState('');
  const [editingAccountId, setEditingAccountId] = useState(null);
  const [editUsernameVal, setEditUsernameVal] = useState('');
  const [editPasswordVal, setEditPasswordVal] = useState('');

  const handleGenerateAccounts = async () => {
    if (isReadOnlyAdmin2) return;
    const newAccounts = [];
    const prefix = genLevel === 'Paket A' ? 'pkta' : genLevel === 'Paket B' ? 'pktb' : 'pktc';
    for (let i = 0; i < genCount; i++) {
      const randNum = Math.floor(1000 + Math.random() * 9000);
      const randPass = Math.random().toString(36).substring(2, 8).toUpperCase();
      newAccounts.push({
        id: `std-${Date.now()}-${i}`,
        username: `${prefix}_${randNum}`,
        password: randPass,
        level: genLevel,
        profile: {
          pasFoto: createAvatarPlaceholder(prefix.toUpperCase().slice(0, 2), '#6366f1'),
          namaLengkap: '',
          gender: 'Laki-laki',
          tempatLahir: '',
          tanggalLahir: '',
          umur: '',
          nik: '',
          namaIbu: '',
          alamatKtp: '',
          domisili: { noRumah: '', rtRw: '', desa: '', kecamatan: '', kotaKab: '', provinsi: '', kodePos: '' },
          tahunLulusSd: '',
          tahunLulusSmp: '',
          berkasKtp: '',
          berkasKk: '',
          berkasAkte: '',
          alasanTanpaAkte: '',
          berkasIjazahSd: '',
          berkasIjazahSmp: ''
        }
      });
    }
    setStudents((prev) => [...newAccounts, ...prev]);
    for (const acc of newAccounts) {
      await syncStudentToCloud?.(acc);
    }
    setFilterLevel('ALL');
    showToast(`Berhasil membuat ${genCount} akun baru (${genLevel}) & sinkron ke Cloud!`);
  };

  const handleDeleteStudent = async (st) => {
    if (isReadOnlyAdmin2) return;
    if (window.confirm(`Hapus permanen akun siswa "${st.profile?.namaLengkap || st.username}" (${st.level})?`)) {
      setStudents((prev) => prev.filter((item) => item.id !== st.id));
      await deleteStudentFromCloud?.(st);
      showToast(`Akun ${st.username} berhasil dihapus.`);
    }
  };

  const startEditAccount = (st) => {
    if (isReadOnlyAdmin2) return;
    setEditingAccountId(st.id);
    setEditUsernameVal(st.username);
    setEditPasswordVal(st.password);
  };

  const saveEditAccount = async (id) => {
    const trimmedUser = editUsernameVal.trim();
    const trimmedPass = editPasswordVal.trim();
    if (!trimmedUser || !trimmedPass) return;
    let updatedObj = null;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          updatedObj = { ...s, username: trimmedUser, password: trimmedPass };
          return updatedObj;
        }
        return s;
      })
    );
    if (updatedObj) await syncStudentToCloud?.(updatedObj);
    setEditingAccountId(null);
    showToast(`Akun diperbarui menjadi "${trimmedUser}"!`);
  };

  const handleCopyAccount = (st) => {
    const text = `Akun LMS PKBM YBTI (${st.level})\nUsername: ${st.username}\nPassword: ${st.password}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(st.id);
    showToast('Username & Password disalin!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredStudents = useMemo(() => {
    return students.filter((st) => {
      const matchLevel = filterLevel === 'ALL' || st.level === filterLevel;
      const q = searchStudent.toLowerCase();
      const matchQuery =
        !q ||
        st.username.toLowerCase().includes(q) ||
        (st.profile?.namaLengkap || '').toLowerCase().includes(q) ||
        (st.profile?.nik || '').includes(q);
      return matchLevel && matchQuery;
    });
  }, [students, filterLevel, searchStudent]);

  const handleDownloadStudentsCsv = () => {
    const headers = [
      'Jenjang', 'Username', 'Password', 'Nama Lengkap', 'NIK', 'Gender',
      'Tempat Lahir', 'Tanggal Lahir', 'Umur', 'Nama Ibu Kandung',
      'Alamat KTP', 'No Rumah', 'RT/RW', 'Desa/Kelurahan', 'Kecamatan',
      'Kota/Kabupaten', 'Provinsi', 'Kode Pos', 'Tahun Lulus SD', 'Tahun Lulus SMP',
      'Status KK', 'Status KTP', 'Status Akte', 'Alasan Tanpa Akte', 'Status Ijazah SD', 'Status Ijazah SMP'
    ];
    const rows = filteredStudents.map((s) => {
      const p = s.profile || {};
      const d = p.domisili || {};
      return [
        s.level, s.username, s.password, p.namaLengkap, `'${p.nik || ''}`, p.gender,
        p.tempatLahir, p.tanggalLahir, p.umur, p.namaIbu,
        p.alamatKtp, d.noRumah, d.rtRw, d.desa, d.kecamatan,
        d.kotaKab, d.provinsi, d.kodePos, p.tahunLulusSd, p.tahunLulusSmp,
        p.berkasKk ? 'Ada' : 'Kosong',
        p.berkasKtp ? 'Ada' : 'Kosong',
        p.berkasAkte ? 'Ada' : 'Kosong',
        p.alasanTanpaAkte || '-',
        p.berkasIjazahSd ? 'Ada' : 'Kosong',
        p.berkasIjazahSmp ? 'Ada' : 'Kosong'
      ].map((val) => `"${String(val || '').replace(/"/g, '""')}"`).join(',');
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Data_Siswa_PKBM_YBTI_${filterLevel}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Berhasil mengunduh ${filteredStudents.length} data siswa (.CSV / Excel)!`);
  };

  const handleDownloadSingleDoc = (dataUrl, filename) => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Mengunduh berkas: ${filename}`);
  };

  const [vidLevel, setVidLevel] = useState('Paket C');
  const [vidSubject, setVidSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [vidSubTitle, setVidSubTitle] = useState('');
  const [vidUrl, setVidUrl] = useState('');
  const [vidFilterList, setVidFilterList] = useState('ALL');

  useEffect(() => { setVidSubject(SUBJECTS_BY_LEVEL[vidLevel][0]); }, [vidLevel]);

  const handleAddVideo = async (e) => {
    e.preventDefault();
    if (!vidUrl.trim()) return;
    const cleanSub = vidSubTitle.trim() || 'Pertemuan 1 - Materi Pembelajaran';
    const newVid = {
      id: `vid-${Date.now()}`,
      level: vidLevel,
      subject: vidSubject,
      subTitle: cleanSub,
      title: `${vidSubject} — ${cleanSub}`,
      url: vidUrl.trim(),
      durationEstimate: '15 Menit'
    };
    setVideos((prev) => [newVid, ...prev]);
    await syncMaterialToCloud?.(newVid, 'video');
    setVidSubTitle('');
    setVidUrl('');
    showToast('Video pembelajaran berhasil disimpan ke Supabase Cloud & siap tampil di HP!');
  };

  const [meetLevel, setMeetLevel] = useState('Paket C');
  const [meetSubject, setMeetSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [meetTitle, setMeetTitle] = useState('');
  const [meetTeacher, setMeetTeacher] = useState('');
  const [meetDate, setMeetDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [meetTime, setMeetTime] = useState('19:30 WIB');
  const [adminActiveMeeting, setAdminActiveMeeting] = useState(null);

  useEffect(() => { setMeetSubject(SUBJECTS_BY_LEVEL[meetLevel][0]); }, [meetLevel]);

  const handleScheduleMeeting = async (e) => {
    e.preventDefault();
    const targetFolder = GDRIVE_KBM_FOLDERS[meetLevel] || GDRIVE_KBM_FOLDERS.ROOT;
    const roomSlug = `PKBM-YBTI-${meetLevel.replace(/\s+/g, '')}-${Date.now()}`;
    const newMeet = {
      id: `meet-${Date.now()}`,
      level: meetLevel,
      subject: meetSubject,
      title: meetTitle.trim() || `Kelas Live ${meetSubject}`,
      teacherHost: meetTeacher.trim(),
      date: meetDate,
      time: meetTime,
      roomName: roomSlug,
      gdriveFolderUrl: targetFolder.url,
      status: 'LIVE'
    };
    setMeetings((prev) => [newMeet, ...prev]);
    await syncMaterialToCloud?.(newMeet, 'meeting');
    setMeetTitle('');
    showToast(`Jadwal Video Conference ${meetLevel} tersimpan ke Cloud & tampil di HP siswa!`);
  };

  const [pdfLevel, setPdfLevel] = useState('Paket C');
  const [pdfSubject, setPdfSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [pdfSubTitle, setPdfSubTitle] = useState('');
  const [pdfUrlInput, setPdfUrlInput] = useState('https://emodul.kemendikdasmen.go.id/?filter=Paket-C');
  const [pdfFilterList, setPdfFilterList] = useState('ALL');

  useEffect(() => {
    setPdfSubject(SUBJECTS_BY_LEVEL[pdfLevel][0]);
    const suffix = pdfLevel === 'Paket A' ? 'Paket-A' : pdfLevel === 'Paket B' ? 'Paket-B' : 'Paket-C';
    setPdfUrlInput(`https://emodul.kemendikdasmen.go.id/?filter=${suffix}`);
  }, [pdfLevel]);

  const handleAddPdf = async (e) => {
    e.preventDefault();
    const cleanSub = pdfSubTitle.trim();
    const formattedTitle = cleanSub
      ? `e-Modul ${pdfLevel} — ${pdfSubject}: ${cleanSub}`
      : `e-Modul ${pdfLevel} — ${pdfSubject}`;
    const newPdf = {
      id: `pdf-${Date.now()}`,
      level: pdfLevel,
      subject: pdfSubject,
      subTitle: cleanSub,
      title: formattedTitle,
      sourceUrl: pdfUrlInput.trim(),
      isExternalPortal: true,
      teacherName: 'Admin PKBM YBTI',
      teachDate: new Date().toISOString().slice(0, 10),
      teachTime: 'Mandiri',
      pages: []
    };
    setPdfs((prev) => [newPdf, ...prev]);
    await syncMaterialToCloud?.(newPdf, 'pdf');
    setPdfSubTitle('');
    showToast(`e-Modul ${pdfLevel} (${pdfSubject}) berhasil disimpan ke Cloud & muncul di HP!`);
  };

  const [quizLevel, setQuizLevel] = useState('Paket C');
  const [quizSubject, setQuizSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [quizCategory, setQuizCategory] = useState('Penilaian Harian (PH)');
  const [rawQuizPaste, setRawQuizPaste] = useState('');
  const [quizFilterList, setQuizFilterList] = useState('ALL');

  useEffect(() => { setQuizSubject(SUBJECTS_BY_LEVEL[quizLevel][0]); }, [quizLevel]);

  const handleParseAndSaveQuiz = async (e) => {
    e.preventDefault();
    if (!rawQuizPaste.trim()) return;
    try {
      const lines = rawQuizPaste.trim().split('\n').filter((l) => l.trim());
      const parsedQuestions = lines.map((line, idx) => {
        const cols = line.includes('\t') ? line.split('\t') : line.split('|');
        const clean = cols.map((c) => c.trim());
        const ansMap = { A: 0, B: 1, C: 2, D: 3 };
        return {
          id: `q-${Date.now()}-${idx}`,
          question: clean[0] || `Soal ke-${idx + 1}`,
          image: clean[1] && clean[1] !== '-' ? clean[1] : '',
          options: [clean[2] || 'Opsi A', clean[3] || 'Opsi B', clean[4] || 'Opsi C', clean[5] || 'Opsi D'],
          correctIndex: ansMap[(clean[6] || 'A').toUpperCase()] ?? 0
        };
      });
      const newQuiz = {
        id: `quiz-${Date.now()}`,
        level: quizLevel,
        subject: quizSubject,
        category: quizCategory,
        subTitle: quizCategory,
        title: `${quizCategory} — ${quizSubject}`,
        questions: parsedQuestions
      };
      setQuizzes((prev) => [newQuiz, ...prev]);
      await syncMaterialToCloud?.(newQuiz, 'quiz');
      setRawQuizPaste('');
      showToast(`Berhasil menyimpan ${parsedQuestions.length} soal ke Cloud!`);
    } catch {
      showToast('Format soal belum sesuai.', 'error');
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {hoverPreview && (
        <div
          style={{ left: hoverPreview.x, top: hoverPreview.y }}
          className="fixed z-[999] w-[340px] rounded-2xl bg-slate-900/95 backdrop-blur-xl border-2 border-cyan-400 p-3 shadow-2xl pointer-events-none"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300 mb-1.5">
            <span>{hoverPreview.title}</span>
            <span className="text-slate-400 truncate max-w-[140px]">{hoverPreview.studentName}</span>
          </div>
          <img src={hoverPreview.imageUrl} alt={hoverPreview.title} className="w-full h-48 object-cover rounded-xl bg-slate-950" />
        </div>
      )}

      {showSupabaseModal && !isReadOnlyAdmin2 && (
        <div className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-emerald-500/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" /> Konfigurasi Supabase Cloud
              </h3>
              <button onClick={() => setShowSupabaseModal(false)} className="p-1.5 rounded-lg bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400">
              {ENV_SUPABASE_URL ? '✓ Terdeteksi otomatis dari GitHub Secrets / .env' : 'Masukkan Project URL & Anon Key Supabase Anda:'}
            </p>
            <input
              type="url"
              placeholder="Supabase Project URL"
              value={supabaseConfig.url}
              onChange={(e) => setSupabaseConfig({ ...supabaseConfig, url: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
            <input
              type="password"
              placeholder="Supabase Anon Public Key"
              value={supabaseConfig.anonKey}
              onChange={(e) => setSupabaseConfig({ ...supabaseConfig, anonKey: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
            <button
              onClick={() => {
                setSupabaseConfig({ ...supabaseConfig, connected: Boolean(supabaseConfig.url && supabaseConfig.anonKey) });
                setShowSupabaseModal(false);
                onSyncCloud?.();
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs"
            >
              Simpan & Sinkronkan Sekarang
            </button>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
            isReadOnlyAdmin2 ? 'bg-gradient-to-br from-cyan-500 to-blue-600' : 'bg-gradient-to-br from-fuchsia-600 to-indigo-600'
          }`}>
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-base md:text-lg text-white">
              {isReadOnlyAdmin2 ? (
                <>ADMIN 2 — ADMINISTRASI DATA SISWA <span className="text-cyan-400">(VIEW & DOWNLOAD ONLY)</span></>
              ) : (
                <>ADMIN COMMAND CENTER <span className="text-fuchsia-400">PKBM YBTI</span></>
              )}
            </h1>
            <p className="text-[11px] text-slate-400">
              {isReadOnlyAdmin2
                ? 'Mode Terbatas: Hanya dapat melihat berkas & mengunduh data siswa (CSV / Dokumen)'
                : 'Akses Penuh • Terhubung Supabase Cloud & Google Drive T.A 2026/2027'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onSyncCloud}
            disabled={isSyncingCloud}
            className="px-3 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-semibold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
            <span>Sync Cloud</span>
          </button>

          {!isReadOnlyAdmin2 && (
            <button
              onClick={() => setShowSupabaseModal(true)}
              className="px-3 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{supabaseConfig.connected ? 'Supabase Aktif' : 'Local + Supabase'}</span>
            </button>
          )}
          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </header>

      <nav className="bg-slate-900/50 border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {(isReadOnlyAdmin2
          ? [{ id: 'students', label: 'Data & Download Berkas Siswa (Administrasi)', icon: Users }]
          : [
              { id: 'students', label: 'Akun, Edit & Hapus Siswa', icon: Users },
              { id: 'conference', label: 'Jadwal Video Conference & GDrive', icon: Radio },
              { id: 'videos', label: 'Video Pembelajaran (YouTube & GDrive)', icon: Video },
              { id: 'pdfs', label: 'e-Modul Kemendikdasmen', icon: BookOpen },
              { id: 'quizzes', label: 'Bank Soal (PH/ASAS/ASAT)', icon: Award },
              { id: 'analytics', label: 'Analitik Belajar', icon: BarChart2 }
            ]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition ${
                active
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-lg'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {activeTab === 'students' && (
          <div className="space-y-6">
            {!isReadOnlyAdmin2 && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-500/40 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-base text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-cyan-400" /> Generator Akun Siswa Otomatis
                  </h3>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Buat akun baru otomatis, edit username langsung di tabel, atau hapus akun yang tidak terpakai.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={genLevel}
                    onChange={(e) => setGenLevel(e.target.value)}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-cyan-300"
                  >
                    <option value="Paket A">Paket A (Setara SD)</option>
                    <option value="Paket B">Paket B (Setara SMP)</option>
                    <option value="Paket C">Paket C (Setara SMA)</option>
                  </select>

                  <select
                    value={genCount}
                    onChange={(e) => setGenCount(Number(e.target.value))}
                    className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
                  >
                    <option value={1}>Buat 1 Akun</option>
                    <option value={5}>Buat 5 Akun</option>
                    <option value={10}>Buat 10 Akun</option>
                  </select>

                  <button
                    onClick={handleGenerateAccounts}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm flex items-center gap-2 shadow-lg hover:brightness-110"
                  >
                    <Plus className="w-4 h-4" /> Generate Akun
                  </button>
                </div>
              </div>
            )}

            <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-400 flex items-center gap-1 mr-1">
                    <Filter className="w-3.5 h-3.5 text-cyan-400" /> Filter Jenjang:
                  </span>
                  {[
                    { id: 'ALL', label: `Semua (${students.length})` },
                    { id: 'Paket A', label: `Paket A (${students.filter((s) => s.level === 'Paket A').length})` },
                    { id: 'Paket B', label: `Paket B (${students.filter((s) => s.level === 'Paket B').length})` },
                    { id: 'Paket C', label: `Paket C (${students.filter((s) => s.level === 'Paket C').length})` }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFilterLevel(f.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                        filterLevel === f.id
                          ? 'bg-cyan-500 text-slate-950 shadow-lg'
                          : 'bg-slate-950 text-slate-300 border border-slate-800 hover:border-cyan-500/40'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-56">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchStudent}
                      onChange={(e) => setSearchStudent(e.target.value)}
                      placeholder="Cari nama / NIK / username..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                    />
                  </div>

                  <button
                    onClick={handleDownloadStudentsCsv}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:brightness-110 transition"
                  >
                    <Download className="w-4 h-4" /> Download Data Siswa (.CSV / Excel)
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-300 uppercase">
                    <tr>
                      <th className="p-3 rounded-l-xl">Akun & Jenjang</th>
                      <th className="p-3">Biodata Lengkap</th>
                      <th className="p-3">TTL & Umur</th>
                      <th className="p-3">Domisili & Kelulusan</th>
                      <th className="p-3">Berkas (Hover Preview & Klik Unduh)</th>
                      {!isReadOnlyAdmin2 && <th className="p-3 rounded-r-xl text-center">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredStudents.map((st) => {
                      const p = st.profile;
                      const isEditing = editingAccountId === st.id && !isReadOnlyAdmin2;
                      const docs = [
                        { label: 'Pas Foto', url: p.pasFoto },
                        { label: 'KTP', url: p.berkasKtp },
                        { label: 'KK*', url: p.berkasKk },
                        { label: 'Akte', url: p.berkasAkte },
                        { label: 'Ijazah SD', url: p.berkasIjazahSd },
                        { label: 'Ijazah SMP', url: p.berkasIjazahSmp }
                      ];

                      return (
                        <tr key={st.id} className="hover:bg-white/[0.03] transition">
                          <td className="p-3 align-top">
                            <div className="flex items-start gap-2.5">
                              <img
                                src={p.pasFoto || createAvatarPlaceholder('YB')}
                                alt="Avatar"
                                onMouseEnter={(e) => handleDocMouseEnter(e, 'Pas Foto Siswa', p.pasFoto, p.namaLengkap || st.username)}
                                onMouseLeave={() => setHoverPreview(null)}
                                className="w-10 h-10 rounded-xl object-cover border border-cyan-500/40 cursor-zoom-in shrink-0"
                              />
                              <div className="space-y-1">
                                <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold text-[10px]">
                                  {st.level}
                                </span>

                                {isEditing ? (
                                  <div className="space-y-1.5 pt-1">
                                    <input
                                      type="text"
                                      value={editUsernameVal}
                                      onChange={(e) => setEditUsernameVal(e.target.value)}
                                      className="w-36 px-2 py-1 rounded bg-slate-950 border border-cyan-400 text-xs font-mono text-white"
                                    />
                                    <input
                                      type="text"
                                      value={editPasswordVal}
                                      onChange={(e) => setEditPasswordVal(e.target.value)}
                                      className="w-36 px-2 py-1 rounded bg-slate-950 border border-cyan-400 text-xs font-mono text-white block"
                                    />
                                    <div className="flex items-center gap-1">
                                      <button onClick={() => saveEditAccount(st.id)} className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold">
                                        Simpan
                                      </button>
                                      <button onClick={() => setEditingAccountId(null)} className="px-2 py-1 rounded bg-slate-700 text-slate-200 text-[10px]">
                                        Batal
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="flex items-center gap-1.5 mt-1">
                                      <span className="font-mono font-bold text-white">{st.username}</span>
                                      {!isReadOnlyAdmin2 && (
                                        <button
                                          onClick={() => startEditAccount(st)}
                                          title="Edit Username & Password"
                                          className="p-1 rounded bg-amber-500/20 hover:bg-amber-500/40 text-amber-300"
                                        >
                                          <Edit3 className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                    <div className="font-mono text-slate-400">Pass: {st.password}</div>
                                    <button
                                      onClick={() => handleCopyAccount(st)}
                                      className="mt-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-[10px] text-cyan-300 hover:text-white flex items-center gap-1"
                                    >
                                      {copiedId === st.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                      Salin
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="p-3 align-top space-y-1">
                            <div className="font-bold text-white text-sm">{p.namaLengkap || <span className="italic text-amber-400">Belum dilengkapi</span>}</div>
                            <div className="text-slate-400">NIK: <span className="text-slate-200 font-mono">{p.nik || '-'}</span></div>
                            <div className="text-slate-400">Gender: <span className="text-slate-200">{p.gender || '-'}</span></div>
                            <div className="text-slate-400">Ibu: <span className="text-slate-200">{p.namaIbu || '-'}</span></div>
                          </td>

                          <td className="p-3 align-top space-y-1">
                            <div className="text-slate-200">{p.tempatLahir || '-'}, {p.tanggalLahir || '-'}</div>
                            {p.umur && <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold">{p.umur}</span>}
                          </td>

                          <td className="p-3 align-top space-y-1 max-w-[200px]">
                            <div className="text-slate-300">
                              {p.domisili?.desa ? `No.${p.domisili.noRumah} RT ${p.domisili.rtRw}, ${p.domisili.desa}, ${p.domisili.kotaKab}` : (p.alamatKtp || '-')}
                            </div>
                            {st.level !== 'Paket A' && <div className="text-[11px] text-cyan-300">Lulus SD: {p.tahunLulusSd || '-'}</div>}
                            {st.level === 'Paket C' && <div className="text-[11px] text-fuchsia-300">Lulus SMP: {p.tahunLulusSmp || '-'}</div>}
                          </td>

                          <td className="p-3 align-top">
                            <div className="flex flex-wrap gap-1.5 max-w-[260px]">
                              {docs.map((d) => (
                                <div key={d.label}>
                                  {d.url ? (
                                    <button
                                      type="button"
                                      onClick={() => handleDownloadSingleDoc(d.url, `${st.level}_${p.namaLengkap || st.username}_${d.label.replace('*', '')}.png`)}
                                      onMouseEnter={(e) => handleDocMouseEnter(e, `Berkas ${d.label} (Klik untuk Unduh)`, d.url, p.namaLengkap || st.username)}
                                      onMouseLeave={() => setHoverPreview(null)}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold inline-flex items-center gap-1 hover:bg-emerald-500 hover:text-slate-950 transition"
                                      title="Arahkan kursor untuk preview, klik untuk unduh berkas"
                                    >
                                      <Download className="w-3 h-3" /> {d.label}
                                    </button>
                                  ) : (
                                    <span className="px-2 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-500 inline-block">
                                      {d.label}: Kosong
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>

                          {!isReadOnlyAdmin2 && (
                            <td className="p-3 align-top text-center">
                              <button
                                onClick={() => handleDeleteStudent(st)}
                                title="Hapus Akun Siswa"
                                className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {!isReadOnlyAdmin2 && activeTab === 'conference' && (
          <div className="space-y-6">
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-emerald-950/40 to-slate-900 border border-emerald-500/30 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-emerald-400" /> Penyimpanan Rekaman KBM T.A 2026/2027 (Otomatis per Jenjang)
                </h3>
                <a
                  href={GDRIVE_KBM_FOLDERS.ROOT.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-cyan-300 hover:underline"
                >
                  Buka Folder Induk KBM 2026/2027 →
                </a>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {['Paket A', 'Paket B', 'Paket C'].map((lvl) => (
                  <a
                    key={lvl}
                    href={GDRIVE_KBM_FOLDERS[lvl].url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl bg-slate-950/90 border border-white/10 hover:border-emerald-400 transition flex items-center justify-between"
                  >
                    <div>
                      <span className="text-xs font-bold text-emerald-300">{GDRIVE_KBM_FOLDERS[lvl].label}</span>
                      <p className="text-[11px] text-slate-400 mt-0.5">Format: {lvl}_Mapel_Pengajar_Tanggal</p>
                    </div>
                    <FolderOpen className="w-5 h-5 text-emerald-400 shrink-0" />
                  </a>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30 space-y-4 h-fit">
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-fuchsia-400" /> Jadwalkan Kelas Video Conference
                </h3>
                <form onSubmit={handleScheduleMeeting} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">1. Jenjang Paket (Menentukan Folder GDrive)</label>
                    <select
                      value={meetLevel}
                      onChange={(e) => setMeetLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white"
                    >
                      <option value="Paket A">Paket A → Folder GDrive Paket A</option>
                      <option value="Paket B">Paket B → Folder GDrive Paket B</option>
                      <option value="Paket C">Paket C → Folder GDrive Paket C</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">2. Mata Pelajaran</label>
                    <select
                      value={meetSubject}
                      onChange={(e) => setMeetSubject(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-cyan-300"
                    >
                      {SUBJECTS_BY_LEVEL[meetLevel].map((subj) => (
                        <option key={subj} value={subj}>{subj}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">3. Nama Guru / Tutor (Host Meeting)</label>
                    <input
                      type="text"
                      required
                      value={meetTeacher}
                      onChange={(e) => setMeetTeacher(e.target.value)}
                      placeholder="Contoh: Drs. Hendra Wijaya, M.Pd"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">4. Judul / Topik Pertemuan</label>
                    <input
                      type="text"
                      required
                      value={meetTitle}
                      onChange={(e) => setMeetTitle(e.target.value)}
                      placeholder="Contoh: Tatap Muka Modul 1 & Tanya Jawab"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">5. Tanggal</label>
                      <input
                        type="date"
                        required
                        value={meetDate}
                        onChange={(e) => setMeetDate(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1">6. Jam Mulai</label>
                      <input
                        type="text"
                        required
                        value={meetTime}
                        onChange={(e) => setMeetTime(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-sm shadow-lg hover:brightness-110"
                  >
                    Simpan & Terbitkan Jadwal Conference
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-3">
                {adminActiveMeeting && (
                  <LiveConferenceRoom
                    meeting={adminActiveMeeting}
                    isTeacherHost={true}
                    participantName="Admin PKBM YBTI"
                    maxParticipants={50}
                    onClose={() => setAdminActiveMeeting(null)}
                    showToast={showToast}
                  />
                )}

                <h3 className="font-bold text-base text-white">Daftar Jadwal Video Conference Aktif ({meetings.length})</h3>
                {meetings.map((m) => (
                  <div key={m.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-bold">
                        {m.level} • {m.subject}
                      </span>
                      <h4 className="font-bold text-sm text-white mt-1.5">{m.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Host: <strong className="text-slate-200">{m.teacherHost}</strong> • {m.date} ({m.time})
                      </p>
                      <p className="text-[11px] font-mono text-emerald-400 mt-1">
                        Nama File Otomatis: {buildStandardRecordingFilename(m.level, m.subject, m.teacherHost, m.date)}.webm
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setAdminActiveMeeting(m)}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:brightness-110"
                      >
                        <Radio className="w-3.5 h-3.5" /> Masuk Room Live
                      </button>
                      <button
                        onClick={() => {
                          setMeetings((prev) => prev.filter((item) => item.id !== m.id));
                          deleteMaterialFromCloud?.(m.id);
                        }}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {!isReadOnlyAdmin2 && activeTab === 'videos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/85 border border-cyan-500/30 space-y-4 h-fit">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" /> Tambah Video (YouTube / Google Drive / MP4)
              </h3>
              <form onSubmit={handleAddVideo} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">1. Jenjang Paket</label>
                  <select value={vidLevel} onChange={(e) => setVidLevel(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white">
                    <option value="Paket A">Paket A</option>
                    <option value="Paket B">Paket B</option>
                    <option value="Paket C">Paket C (Wajib, IPA & IPS)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">2. Mata Pelajaran</label>
                  <select value={vidSubject} onChange={(e) => setVidSubject(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-cyan-300">
                    {SUBJECTS_BY_LEVEL[vidLevel].map((subj) => (<option key={subj} value={subj}>{subj}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">3. Sub Judul Mapel / Topik Pertemuan (Isi Manual) *</label>
                  <input
                    type="text"
                    required
                    value={vidSubTitle}
                    onChange={(e) => setVidSubTitle(e.target.value)}
                    placeholder="Contoh: Pertemuan 1 - Teks Laporan Hasil Observasi"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">4. Paste Link Video (Google Drive / YouTube / MP4)</label>
                  <input
                    type="url"
                    required
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="https://drive.google.com/file/d/... atau https://youtube.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                {vidUrl && (
                  <ProtectedVideoPlayer video={{ id: 'preview', url: vidUrl, durationEstimate: 'Preview Mode' }} />
                )}
                <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm">
                  Simpan & Publikasikan Video
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base text-white">Daftar Video Aktif</h3>
                <div className="flex gap-1.5">
                  {['ALL', 'Paket A', 'Paket B', 'Paket C'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setVidFilterList(lvl)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        vidFilterList === lvl ? 'bg-cyan-500 text-slate-950' : 'bg-slate-900 text-slate-300 border border-slate-800'
                      }`}
                    >
                      {lvl === 'ALL' ? 'Semua' : lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos
                  .filter((v) => vidFilterList === 'ALL' || v.level === vidFilterList)
                  .map((v) => (
                    <div key={v.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between gap-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold">
                          {v.level} • {v.subject}
                        </span>
                        <button
                          onClick={() => {
                            setVideos((prev) => prev.filter((item) => item.id !== v.id));
                            deleteMaterialFromCloud?.(v.id);
                          }}
                          className="text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-sm text-white">{v.title}</h4>
                      {v.subTitle && (
                        <p className="text-xs text-cyan-300">Sub Judul: {v.subTitle}</p>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {!isReadOnlyAdmin2 && activeTab === 'pdfs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/85 border border-indigo-500/30 space-y-4 h-fit">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Tambah e-Modul per Mapel
              </h3>
              <form onSubmit={handleAddPdf} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">1. Jenjang Paket</label>
                  <select value={pdfLevel} onChange={(e) => setPdfLevel(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white">
                    <option value="Paket A">Paket A</option>
                    <option value="Paket B">Paket B</option>
                    <option value="Paket C">Paket C</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">2. Mata Pelajaran</label>
                  <select value={pdfSubject} onChange={(e) => setPdfSubject(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-indigo-300">
                    {SUBJECTS_BY_LEVEL[pdfLevel].map((subj) => (<option key={subj} value={subj}>{subj}</option>))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">3. Sub Judul Mapel / Bab Modul (Isi Manual) *</label>
                  <input
                    type="text"
                    required
                    value={pdfSubTitle}
                    onChange={(e) => setPdfSubTitle(e.target.value)}
                    placeholder="Contoh: Modul 1 - Pengantar & Konsep Dasar"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">4. Link e-Modul / Google Drive PDF</label>
                  <input type="url" required value={pdfUrlInput} onChange={(e) => setPdfUrlInput(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-cyan-300" />
                </div>
                {pdfUrlInput && (
                  <div>
                    <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Preview Langsung Halaman Depan PDF:</p>
                    <PdfFrontCoverPreview
                      pdf={{
                        level: pdfLevel,
                        subject: pdfSubject,
                        title: pdfSubTitle ? `${pdfSubject}: ${pdfSubTitle}` : pdfSubject,
                        sourceUrl: pdfUrlInput
                      }}
                    />
                  </div>
                )}
                <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white font-bold text-sm">
                  Tampilkan ke Siswa {pdfLevel}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base text-white">Daftar Modul Aktif</h3>
                <div className="flex gap-1.5">
                  {['ALL', 'Paket A', 'Paket B', 'Paket C'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setPdfFilterList(lvl)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        pdfFilterList === lvl ? 'bg-indigo-500 text-white' : 'bg-slate-900 text-slate-300 border border-slate-800'
                      }`}
                    >
                      {lvl === 'ALL' ? 'Semua' : lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pdfs
                  .filter((p) => pdfFilterList === 'ALL' || p.level === pdfFilterList)
                  .map((p) => (
                    <div key={p.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between gap-3">
                      <div>
                        <PdfFrontCoverPreview pdf={p} />
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold">
                              {p.level} • {p.subject}
                            </span>
                            <h4 className="font-bold text-sm text-white mt-1.5">{p.title}</h4>
                            {p.subTitle && (
                              <p className="text-xs font-semibold text-cyan-300 mt-0.5">Sub Judul: {p.subTitle}</p>
                            )}
                          </div>
                          <button
                            onClick={() => {
                              setPdfs((prev) => prev.filter((item) => item.id !== p.id));
                              deleteMaterialFromCloud?.(p.id);
                            }}
                            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400 shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {!isReadOnlyAdmin2 && activeTab === 'quizzes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30 space-y-4">
              <h3 className="font-bold text-base text-white">Tambah Paket Soal (PH / ASAS / ASAT)</h3>
              <form onSubmit={handleParseAndSaveQuiz} className="space-y-3.5">
                <div className="grid grid-cols-3 gap-2">
                  <select value={quizLevel} onChange={(e) => setQuizLevel(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white">
                    <option value="Paket A">Paket A</option>
                    <option value="Paket B">Paket B</option>
                    <option value="Paket C">Paket C</option>
                  </select>
                  <select value={quizSubject} onChange={(e) => setQuizSubject(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-cyan-300">
                    {SUBJECTS_BY_LEVEL[quizLevel].map((subj) => (<option key={subj} value={subj}>{subj}</option>))}
                  </select>
                  <select value={quizCategory} onChange={(e) => setQuizCategory(e.target.value)} className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-fuchsia-300">
                    <option value="Penilaian Harian (PH)">PH</option>
                    <option value="Asesmen Sumatif Akhir Semester (ASAS)">ASAS</option>
                    <option value="Asesmen Sumatif Akhir Tahun (ASAT)">ASAT</option>
                  </select>
                </div>
                <textarea
                  rows={5}
                  required
                  value={rawQuizPaste}
                  onChange={(e) => setRawQuizPaste(e.target.value)}
                  placeholder="Pertanyaan | URL_Gambar_Atau_Strip(-) | Opsi A | Opsi B | Opsi C | Opsi D | Kunci(A/B/C/D)"
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200"
                />
                <button type="submit" className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-sm">
                  Simpan Paket Soal
                </button>
              </form>
            </div>
            <div className="lg:col-span-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base text-white">Bank Soal Aktif</h3>
                <div className="flex gap-1.5">
                  {['ALL', 'Paket A', 'Paket B', 'Paket C'].map((lvl) => (
                    <button
                      key={lvl}
                      onClick={() => setQuizFilterList(lvl)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        quizFilterList === lvl ? 'bg-fuchsia-600 text-white' : 'bg-slate-900 text-slate-300 border border-slate-800'
                      }`}
                    >
                      {lvl === 'ALL' ? 'Semua' : lvl}
                    </button>
                  ))}
                </div>
              </div>
              {quizzes
                .filter((qz) => quizFilterList === 'ALL' || qz.level === quizFilterList)
                .map((qz) => (
                  <div key={qz.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-indigo-300">{qz.level} • {qz.subject} ({qz.category})</span>
                      <p className="text-xs text-slate-400 mt-1">{qz.questions.length} Soal</p>
                    </div>
                    <button
                      onClick={() => {
                        setQuizzes((prev) => prev.filter((item) => item.id !== qz.id));
                        deleteMaterialFromCloud?.(qz.id);
                      }}
                      className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {!isReadOnlyAdmin2 && activeTab === 'analytics' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/30">
              <span className="text-xs text-slate-400">Total Siswa</span>
              <div className="text-3xl font-extrabold text-white mt-1">{students.length}</div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-cyan-500/30">
              <span className="text-xs text-slate-400">Total Menonton Video</span>
              <div className="text-3xl font-extrabold text-cyan-400 mt-1">
                {Math.round(logs.videoWatches.reduce((a, b) => a + b.durationSeconds, 0) / 60)} Menit
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-emerald-500/30">
              <span className="text-xs text-slate-400">Total Baca e-Modul</span>
              <div className="text-3xl font-extrabold text-emerald-400 mt-1">
                {Math.round(logs.pdfReads.reduce((a, b) => a + b.durationSeconds, 0) / 60)} Menit
              </div>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900 border border-fuchsia-500/30">
              <span className="text-xs text-slate-400">Jadwal Video Conference</span>
              <div className="text-3xl font-extrabold text-fuchsia-400 mt-1">{meetings.length} Sesi</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// DASHBOARD SISWA (FILTER MAPEL KETAT + LIVE CONFERENCE + E-MODUL + PROFIL)
// ============================================================================
function StudentDashboard({
  student, updateStudent, videos, pdfs, meetings, quizzes, logs, setLogs, remainingIdleSec, onLogout, showToast,
  onSyncCloud, isSyncingCloud, syncLogToCloud
}) {
  const [activeTab, setActiveTab] = useState('learn');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [activeVideo, setActiveVideo] = useState(null);
  const [activePdf, setActivePdf] = useState(null);
  const [activeMeeting, setActiveMeeting] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);

  const levelSubjects = SUBJECTS_BY_LEVEL[student.level] || [];

  const levelVideos = videos.filter(
    (v) => v.level === student.level && (selectedSubject === 'ALL' || v.subject === selectedSubject)
  );
  const levelPdfs = pdfs.filter(
    (p) => p.level === student.level && (selectedSubject === 'ALL' || p.subject === selectedSubject)
  );
  const levelMeetings = meetings.filter(
    (m) => m.level === student.level && (selectedSubject === 'ALL' || m.subject === selectedSubject)
  );
  const levelQuizzes = quizzes.filter(
    (q) => q.level === student.level && (selectedSubject === 'ALL' || q.subject === selectedSubject)
  );

  const handleTickVideo = (video) => {
    if (!video || video.id === 'preview') return;
    setLogs((prev) => {
      const idx = prev.videoWatches.findIndex((item) => item.studentId === student.id && item.videoId === video.id);
      const updated = [...prev.videoWatches];
      if (idx >= 0) updated[idx] = { ...updated[idx], durationSeconds: updated[idx].durationSeconds + 1 };
      else {
        updated.unshift({
          id: `vw-${Date.now()}`, studentId: student.id, studentName: student.profile.namaLengkap || student.username,
          videoId: video.id, title: video.title, subject: video.subject, durationSeconds: 1, playCount: 1,
          lastWatched: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
      }
      return { ...prev, videoWatches: updated };
    });
  };

  const handleIncrementVideoPlay = (video) => {
    if (!video || video.id === 'preview') return;
    setLogs((prev) => {
      const idx = prev.videoWatches.findIndex((item) => item.studentId === student.id && item.videoId === video.id);
      const updated = [...prev.videoWatches];
      if (idx >= 0) updated[idx] = { ...updated[idx], playCount: updated[idx].playCount + 1 };
      else {
        updated.unshift({
          id: `vw-${Date.now()}`, studentId: student.id, studentName: student.profile.namaLengkap || student.username,
          videoId: video.id, title: video.title, subject: video.subject, durationSeconds: 0, playCount: 1,
          lastWatched: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
      }
      return { ...prev, videoWatches: updated };
    });
    syncLogToCloud?.({
      student_id: String(student.id),
      student_name: student.profile.namaLengkap || student.username,
      jenjang: student.level,
      activity_type: 'video',
      item_id: String(video.id),
      mapel: video.subject,
      title: video.title,
      duration_seconds: 60
    });
  };

  const handleTickPdf = (pdf) => {
    if (!pdf) return;
    setLogs((prev) => {
      const idx = prev.pdfReads.findIndex((item) => item.studentId === student.id && item.pdfId === pdf.id);
      const updated = [...prev.pdfReads];
      if (idx >= 0) updated[idx] = { ...updated[idx], durationSeconds: updated[idx].durationSeconds + 1 };
      else {
        updated.unshift({
          id: `pr-${Date.now()}`, studentId: student.id, studentName: student.profile.namaLengkap || student.username,
          pdfId: pdf.id, title: pdf.title, subject: pdf.subject, durationSeconds: 1,
          lastRead: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        syncLogToCloud?.({
          student_id: String(student.id),
          student_name: student.profile.namaLengkap || student.username,
          jenjang: student.level,
          activity_type: 'pdf',
          item_id: String(pdf.id),
          mapel: pdf.subject,
          title: pdf.title,
          duration_seconds: 60
        });
      }
      return { ...prev, pdfReads: updated };
    });
  };

  const myVideos = logs.videoWatches.filter((v) => v.studentId === student.id);
  const myPdfs = logs.pdfReads.filter((p) => p.studentId === student.id);
  const myQuizzes = logs.quizResults.filter((q) => q.studentId === student.id);
  const myVisits = logs.visits.filter((v) => v.studentId === student.id);

  const idleHours = Math.floor(remainingIdleSec / 3600);
  const idleMins = Math.floor((remainingIdleSec % 3600) / 60);

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <img
            src={student.profile.pasFoto || createAvatarPlaceholder('YB')}
            alt="Pas Foto"
            className="w-11 h-11 rounded-2xl object-cover border-2 border-cyan-400"
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm md:text-base text-white">
                {student.profile.namaLengkap || student.username}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-bold">
                {student.level}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">PKBM YBTI • Warga Belajar Aktif</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onSyncCloud}
            disabled={isSyncingCloud}
            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-[11px] font-bold flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
            <span>Update Materi</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Batas Idle: {idleHours}j {idleMins}m</span>
          </div>
          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <nav className="bg-slate-900/50 border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {[
          { id: 'learn', label: 'Ruang Belajar (Live Class, e-Modul, Video & Kuis)', icon: BookOpen },
          { id: 'report', label: 'Laporan Hasil Belajar Saya', icon: BarChart2 },
          { id: 'profile', label: 'Profil & Upload Berkas Pendaftaran', icon: UserCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition ${
                active
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-lg'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {activeTab === 'learn' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
              <button
                onClick={() => setSelectedSubject('ALL')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                  selectedSubject === 'ALL'
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                Semua Mapel ({student.level})
              </button>
              {levelSubjects.map((subj) => (
                <button
                  key={subj}
                  onClick={() => setSelectedSubject(subj)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                    selectedSubject === subj
                      ? 'bg-indigo-500/25 border-indigo-400 text-white shadow-md'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            {activeMeeting && (
              <LiveConferenceRoom
                meeting={activeMeeting}
                isTeacherHost={false}
                participantName={student.profile.namaLengkap || student.username}
                maxParticipants={50}
                onClose={() => setActiveMeeting(null)}
                showToast={showToast}
              />
            )}

            {activeVideo && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-cyan-300">Sedang Menonton: {activeVideo.title}</h3>
                  <button onClick={() => setActiveVideo(null)} className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Tutup Pemutar
                  </button>
                </div>
                <ProtectedVideoPlayer video={activeVideo} onTickSecond={handleTickVideo} onIncrementPlay={handleIncrementVideoPlay} />
              </div>
            )}

            {activePdf && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-400 font-semibold">● Sesi Membaca Modul Aktif</span>
                  <button onClick={() => setActivePdf(null)} className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 flex items-center gap-1">
                    <X className="w-3.5 h-3.5" /> Tutup Modul
                  </button>
                </div>
                <EmbeddedEmodulViewer pdf={activePdf} onTickSecond={handleTickPdf} />
              </div>
            )}

            {activeQuiz && (
              <QuizRunner
                quiz={activeQuiz}
                onClose={() => setActiveQuiz(null)}
                onSubmitScore={(score) => {
                  setLogs((prev) => ({
                    ...prev,
                    quizResults: [
                      {
                        id: `qr-${Date.now()}`, studentId: student.id,
                        studentName: student.profile.namaLengkap || student.username,
                        quizId: activeQuiz.id, subject: activeQuiz.subject, category: activeQuiz.category,
                        score, date: new Date().toISOString().slice(0, 16).replace('T', ' ')
                      },
                      ...prev.quizResults
                    ]
                  }));
                  syncLogToCloud?.({
                    student_id: String(student.id),
                    student_name: student.profile.namaLengkap || student.username,
                    jenjang: student.level,
                    activity_type: 'quiz',
                    item_id: String(activeQuiz.id),
                    mapel: activeQuiz.subject,
                    title: activeQuiz.category,
                    score
                  });
                  showToast(`Ujian selesai! Nilai Anda: ${score}`);
                }}
              />
            )}

            {levelMeetings.length > 0 && (
              <section className="space-y-3">
                <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-rose-400 animate-pulse" /> Kelas Live Video Conference ({student.level})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelMeetings.map((m) => (
                    <div key={m.id} className="rounded-2xl bg-gradient-to-br from-slate-900 to-fuchsia-950/40 border border-fuchsia-500/30 p-5 flex flex-col justify-between gap-3">
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[11px] font-bold">
                          {m.subject}
                        </span>
                        <h4 className="font-bold text-sm text-white mt-2">{m.title}</h4>
                        <p className="text-xs text-slate-300 mt-1">Pengajar: <strong>{m.teacherHost}</strong></p>
                        <p className="text-xs text-cyan-300 font-mono mt-0.5">{m.date} • {m.time}</p>
                      </div>
                      <button
                        onClick={() => { setActiveMeeting(m); setActivePdf(null); setActiveVideo(null); setActiveQuiz(null); }}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-xs font-bold shadow-lg hover:brightness-110"
                      >
                        Gabung Kelas Live Sekarang
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Materi e-Modul & Dokumen ({levelPdfs.length})
              </h3>
              {levelPdfs.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
                  Belum ada e-Modul khusus untuk mata pelajaran <strong>{selectedSubject}</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelPdfs.map((p) => {
                    const stat = myPdfs.find((item) => item.pdfId === p.id);
                    return (
                      <div
                        key={p.id}
                        onClick={() => { setActivePdf(p); setActiveVideo(null); setActiveQuiz(null); setActiveMeeting(null); }}
                        className="group cursor-pointer rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/50 border border-indigo-500/30 hover:border-cyan-400 p-4 transition-all hover:-translate-y-1 flex flex-col justify-between"
                      >
                        <div>
                          <PdfFrontCoverPreview pdf={p} />
                          <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold">
                            {p.subject}
                          </span>
                          <h4 className="font-bold text-sm text-white mt-2">{p.title}</h4>
                          {p.subTitle && (
                            <p className="text-xs font-semibold text-indigo-300 mt-1">
                              Sub Judul: {p.subTitle}
                            </p>
                          )}
                          {p.teacherName && (
                            <p className="text-[11px] text-emerald-300 mt-1.5">
                              Pengajar: {p.teacherName} {p.teachDate ? `(${p.teachDate})` : ''}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
                          <span className="text-slate-400">
                            {stat ? `Dibaca: ${formatDuration(stat.durationSeconds)}` : 'Siap dibaca'}
                          </span>
                          <span className="px-3 py-1 rounded-lg bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold">
                            Buka Modul
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" /> Video Pembelajaran ({levelVideos.length})
              </h3>
              {levelVideos.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
                  Belum ada video pembelajaran untuk mata pelajaran <strong>{selectedSubject}</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelVideos.map((v) => {
                    const stat = myVideos.find((item) => item.videoId === v.id);
                    return (
                      <div
                        key={v.id}
                        onClick={() => { setActiveVideo(v); setActivePdf(null); setActiveQuiz(null); setActiveMeeting(null); }}
                        className="group cursor-pointer rounded-2xl bg-slate-900/80 border border-white/10 hover:border-cyan-400/60 p-4 transition-all hover:-translate-y-1"
                      >
                        <div className="aspect-video rounded-xl bg-gradient-to-br from-slate-800 to-indigo-950 mb-3 flex items-center justify-center relative">
                          <div className="w-12 h-12 rounded-full bg-cyan-500/90 text-slate-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                            <Play className="w-6 h-6 fill-current ml-0.5" />
                          </div>
                          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-slate-200">
                            {v.durationEstimate}
                          </span>
                        </div>
                        <span className="text-[11px] font-bold text-cyan-400">{v.subject}</span>
                        <h4 className="font-bold text-sm text-white mt-0.5 line-clamp-2">{v.title}</h4>
                        {v.subTitle && (
                          <p className="text-xs text-indigo-300 mt-0.5">Sub Judul: {v.subTitle}</p>
                        )}
                        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                          <span>{stat ? `Ditonton ${stat.playCount}x (${formatDuration(stat.durationSeconds)})` : 'Belum ditonton'}</span>
                          <span className="text-cyan-300 font-semibold">Tonton →</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-fuchsia-400" /> Evaluasi & Asesmen Online ({levelQuizzes.length})
              </h3>
              {levelQuizzes.length === 0 ? (
                <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 text-center text-xs text-slate-400">
                  Belum ada paket soal untuk mata pelajaran <strong>{selectedSubject}</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {levelQuizzes.map((qz) => {
                    const bestResult = myQuizzes.find((r) => r.quizId === qz.id);
                    return (
                      <div key={qz.id} className="rounded-2xl bg-slate-900/80 border border-white/10 p-5 flex flex-col justify-between gap-4">
                        <div>
                          <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-bold">
                            {qz.category}
                          </span>
                          <h4 className="font-bold text-sm text-white mt-2">{qz.subject}</h4>
                          <p className="text-xs text-slate-400 mt-1">{qz.questions.length} Butir Soal</p>
                        </div>
                        <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                          {bestResult ? (
                            <span className="text-xs font-bold text-emerald-400">Nilai: {bestResult.score}</span>
                          ) : (
                            <span className="text-xs text-slate-500">Belum dikerjakan</span>
                          )}
                          <button
                            onClick={() => { setActiveQuiz(qz); setActiveVideo(null); setActivePdf(null); setActiveMeeting(null); }}
                            className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-xs font-bold"
                          >
                            Kerjakan Soal
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'report' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900/85 border border-cyan-500/30">
              <p className="text-xs text-slate-400">Total Waktu Menonton Video</p>
              <p className="text-2xl font-extrabold text-cyan-400 mt-1">{formatDuration(myVideos.reduce((a, b) => a + b.durationSeconds, 0))}</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/85 border border-indigo-500/30">
              <p className="text-xs text-slate-400">Total Waktu Membaca e-Modul</p>
              <p className="text-2xl font-extrabold text-indigo-400 mt-1">{formatDuration(myPdfs.reduce((a, b) => a + b.durationSeconds, 0))}</p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30">
              <p className="text-xs text-slate-400">Rata-rata Nilai Ujian</p>
              <p className="text-2xl font-extrabold text-fuchsia-400 mt-1">
                {myQuizzes.length ? Math.round(myQuizzes.reduce((a, b) => a + b.score, 0) / myQuizzes.length) : 0}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-slate-900/85 border border-emerald-500/30">
              <p className="text-xs text-slate-400">Total Kunjungan Web</p>
              <p className="text-2xl font-extrabold text-emerald-400 mt-1">{myVisits.length} Kali</p>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <StudentProfileForm student={student} updateStudent={updateStudent} showToast={showToast} />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// KOMPONEN KUIS & FORM PROFIL SISWA
// ============================================================================
function QuizRunner({ quiz, onClose, onSubmitScore }) {
  const [answers, setAnswers] = useState({});
  const [submittedScore, setSubmittedScore] = useState(null);

  const handleFinish = () => {
    let correct = 0;
    quiz.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
    });
    const score = Math.round((correct / quiz.questions.length) * 100);
    setSubmittedScore(score);
    onSubmitScore(score);
  };

  return (
    <div className="rounded-2xl bg-slate-900/95 border border-fuchsia-500/40 p-6 shadow-2xl space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold text-fuchsia-400">{quiz.category}</span>
          <h3 className="text-lg font-extrabold text-white">{quiz.subject} ({quiz.level})</h3>
        </div>
        <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 text-slate-300"><X className="w-4 h-4" /></button>
      </div>
      {submittedScore !== null ? (
        <div className="text-center py-8 space-y-3">
          <Award className="w-16 h-16 text-emerald-400 mx-auto animate-bounce" />
          <h4 className="text-2xl font-extrabold text-white">Nilai Anda: {submittedScore} / 100</h4>
          <button onClick={onClose} className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold">Kembali</button>
        </div>
      ) : (
        <div className="space-y-6">
          {quiz.questions.map((q, idx) => (
            <div key={q.id} className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
              <p className="text-sm font-semibold text-white">{idx + 1}. {q.question}</p>
              {q.image && <img src={q.image} alt={`Soal ${idx + 1}`} className="max-h-52 rounded-xl border border-slate-700 object-contain bg-slate-900 p-2" />}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={optIdx}
                    type="button"
                    onClick={() => setAnswers({ ...answers, [idx]: optIdx })}
                    className={`p-3 rounded-xl text-left text-xs font-medium border transition ${
                      answers[idx] === optIdx ? 'bg-fuchsia-600/25 border-fuchsia-400 text-white font-bold' : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span className="font-bold mr-2 text-fuchsia-400">{String.fromCharCode(65 + optIdx)}.</span>{opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="flex justify-end">
            <button onClick={handleFinish} className="px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-sm">
              Kumpulkan Jawaban
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentProfileForm({ student, updateStudent, showToast }) {
  const [form, setForm] = useState(student.profile);
  const isPaketBOrC = student.level === 'Paket B' || student.level === 'Paket C';
  const isPaketC = student.level === 'Paket C';

  const handleBirthDateChange = (val) => {
    setForm((prev) => ({ ...prev, tanggalLahir: val, umur: calculateExactAge(val) }));
  };

  const handleFileUpload = (field, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setForm((prev) => {
        const next = { ...prev, [field]: dataUrl };
        if (field === 'pasFoto') {
          updateStudent({ ...student, profile: next });
          showToast('Pas foto berhasil diperbarui!');
        } else {
          showToast('Berkas berhasil diunggah!');
        }
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!form.berkasKk) { showToast('Kartu Keluarga (KK) wajib diunggah!', 'error'); return; }
    if (!form.berkasAkte && !form.alasanTanpaAkte.trim()) { showToast('Alasan tanpa Akte wajib diisi!', 'error'); return; }
    if (isPaketBOrC && !form.berkasIjazahSd) { showToast(`Ijazah SD wajib untuk ${student.level}!`, 'error'); return; }
    if (isPaketC && !form.berkasIjazahSmp) { showToast('Ijazah SMP wajib untuk Paket C!', 'error'); return; }
    updateStudent({ ...student, profile: form });
    showToast('Biodata & Berkas Pendaftaran berhasil disimpan ke Cloud!');
  };

  return (
    <form onSubmit={handleSaveProfile} className="space-y-6">
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 flex flex-wrap items-center gap-6">
        <img src={form.pasFoto || createAvatarPlaceholder('YB')} alt="Pas Foto" className="w-24 h-28 rounded-2xl object-cover border-2 border-cyan-400" />
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">Jenjang: {student.level}</span>
          <h3 className="text-lg font-extrabold text-white">Pas Foto Resmi Warga Belajar</h3>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer">
            <Upload className="w-4 h-4" /> Pilih & Upload Pas Foto
            <input type="file" accept="image/*" onChange={(e) => handleFileUpload('pasFoto', e)} className="hidden" />
          </label>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-cyan-300 border-b border-slate-800 pb-2">A. Biodata Pribadi</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Nama Lengkap (Sesuai Ijazah/KK) <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Ahmad Ramadhan" value={form.namaLengkap} onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Jenis Kelamin <span className="text-rose-400">*</span>
            </label>
            <select required value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white">
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              NIK (16 Digit Nomor Induk Kependudukan) <span className="text-rose-400">*</span>
            </label>
            <input type="text" required maxLength={16} placeholder="Contoh: 3201121708060001" value={form.nik} onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, '') })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm font-mono text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Tempat Lahir (Kota/Kabupaten) <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Bogor" value={form.tempatLahir} onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Tanggal Lahir <span className="text-rose-400">*</span>
            </label>
            <input type="date" required value={form.tanggalLahir} onChange={(e) => handleBirthDateChange(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-emerald-300">
              Usia / Umur Saat Ini (Terhitung Otomatis)
            </label>
            <input type="text" readOnly value={form.umur} placeholder="Otomatis dari Tanggal Lahir" className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-sm font-bold text-emerald-300" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Nama Ibu Kandung <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Siti Aminah" value={form.namaIbu} onChange={(e) => setForm({ ...form, namaIbu: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-400 focus:outline-none text-sm text-white" />
          </div>

          {isPaketBOrC && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-amber-300">
                Tahun Lulus SD / Sederajat <span className="text-rose-400">*</span>
              </label>
              <input type="number" required placeholder="Contoh: 2018" value={form.tahunLulusSd} onChange={(e) => setForm({ ...form, tahunLulusSd: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-amber-500/40 focus:border-amber-400 focus:outline-none text-sm text-white" />
            </div>
          )}

          {isPaketC && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-fuchsia-300">
                Tahun Lulus SMP / Sederajat <span className="text-rose-400">*</span>
              </label>
              <input type="number" required placeholder="Contoh: 2021" value={form.tahunLulusSmp} onChange={(e) => setForm({ ...form, tahunLulusSmp: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-fuchsia-500/40 focus:border-fuchsia-400 focus:outline-none text-sm text-white" />
            </div>
          )}
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-indigo-300 border-b border-slate-800 pb-2">B. Alamat KTP & Domisili</h4>
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-300">
            Alamat Jalan / Kampung / Perumahan (Sesuai KTP/KK) <span className="text-rose-400">*</span>
          </label>
          <input type="text" required placeholder="Contoh: Jl. Raya Tajur Halang No. 12 / Kp. Baru" value={form.alamatKtp} onChange={(e) => setForm({ ...form, alamatKtp: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-sm text-white" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Nomor Rumah / Blok <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: 12 / Blok A3" value={form.domisili.noRumah} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, noRumah: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              RT / RW <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: 003/005" value={form.domisili.rtRw} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, rtRw: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Desa / Kelurahan <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Tajur Halang" value={form.domisili.desa} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, desa: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Kecamatan <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Tajur Halang" value={form.domisili.kecamatan} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kecamatan: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Kota / Kabupaten <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Kabupaten Bogor" value={form.domisili.kotaKab} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kotaKab: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Provinsi <span className="text-rose-400">*</span>
            </label>
            <input type="text" required placeholder="Contoh: Jawa Barat" value={form.domisili.provinsi} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, provinsi: e.target.value } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs text-white" />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-300">
              Kode Pos (5 Digit) <span className="text-rose-400">*</span>
            </label>
            <input type="text" required maxLength={5} placeholder="Contoh: 16320" value={form.domisili.kodePos} onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kodePos: e.target.value.replace(/\D/g, '') } })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-400 focus:outline-none text-xs font-mono text-white" />
          </div>
        </div>
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-fuchsia-300 border-b border-slate-800 pb-2">
          C. Upload Berkas Persyaratan ({student.level})
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">1. Kartu Keluarga (KK) *</span>
              {form.berkasKk && <span className="text-[11px] font-bold text-emerald-400">✓ Terunggah</span>}
            </div>
            <label className="w-full py-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-center text-xs font-semibold text-slate-200 hover:text-white cursor-pointer block transition">
              {form.berkasKk ? 'Ganti File KK' : 'Upload File KK'}
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasKk', e)} className="hidden" />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">2. KTP (Jika Sudah Memiliki)</span>
              {form.berkasKtp && <span className="text-[11px] font-bold text-emerald-400">✓ Terunggah</span>}
            </div>
            <label className="w-full py-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-center text-xs font-semibold text-slate-200 hover:text-white cursor-pointer block transition">
              {form.berkasKtp ? 'Ganti File KTP' : 'Upload File KTP'}
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasKtp', e)} className="hidden" />
            </label>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">3. Akta Kelahiran</span>
              {form.berkasAkte && <span className="text-[11px] font-bold text-emerald-400">✓ Terunggah</span>}
            </div>
            <label className="w-full py-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-center text-xs font-semibold text-slate-200 hover:text-white cursor-pointer block transition">
              {form.berkasAkte ? 'Ganti File Akta' : 'Upload Akta Kelahiran'}
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasAkte', e)} className="hidden" />
            </label>
            {!form.berkasAkte && (
              <input
                type="text"
                placeholder="Alasan jika belum ada Akta *"
                value={form.alasanTanpaAkte}
                onChange={(e) => setForm({ ...form, alasanTanpaAkte: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-amber-500/40 text-[11px] text-amber-200"
              />
            )}
          </div>

          {isPaketBOrC && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300">4. Ijazah SD / Sederajat *</span>
                {form.berkasIjazahSd && <span className="text-[11px] font-bold text-emerald-400">✓ Terunggah</span>}
              </div>
              <label className="w-full py-2 rounded-lg bg-slate-800 hover:bg-amber-600 text-center text-xs font-semibold text-slate-200 hover:text-white cursor-pointer block transition">
                {form.berkasIjazahSd ? 'Ganti Ijazah SD' : 'Upload Ijazah SD'}
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasIjazahSd', e)} className="hidden" />
              </label>
            </div>
          )}

          {isPaketC && (
            <div className="p-4 rounded-xl bg-slate-950/90 border border-fuchsia-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-fuchsia-300">5. Ijazah SMP / Sederajat *</span>
                {form.berkasIjazahSmp && <span className="text-[11px] font-bold text-emerald-400">✓ Terunggah</span>}
              </div>
              <label className="w-full py-2 rounded-lg bg-slate-800 hover:bg-fuchsia-600 text-center text-xs font-semibold text-slate-200 hover:text-white cursor-pointer block transition">
                {form.berkasIjazahSmp ? 'Ganti Ijazah SMP' : 'Upload Ijazah SMP'}
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasIjazahSmp', e)} className="hidden" />
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> Simpan Semua Biodata & Berkas
        </button>
      </div>
    </form>
  );
}
