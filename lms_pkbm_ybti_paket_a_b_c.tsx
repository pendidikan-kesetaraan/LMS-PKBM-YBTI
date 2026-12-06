import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen, Video, FileText, Award, Users, UserCheck, Shield, LogOut,
  Plus, Copy, Check, Eye, Upload, Play, Pause, RotateCcw, ChevronLeft,
  ChevronRight, ZoomIn, ZoomOut, BarChart2, Clock, Activity, Settings,
  Sparkles, GraduationCap, Calendar, MapPin, CreditCard, User, AlertCircle,
  CheckCircle2, ExternalLink, Database, HelpCircle, Layers, Lock, Unlock,
  RefreshCw, Trash2, Search, Filter, Maximize2, X, Image as ImageIcon
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';

// ============================================================================
// KONSTANTA & DATA AWAL (SEED DATA REALISTIS PKBM YBTI)
// ============================================================================
const ADMIN_TOKEN = 'ihi2026';
const SESSION_TIMEOUT_MS = 3 * 60 * 60 * 1000; // 3 Jam (180 Menit)

const SUBJECTS_BY_LEVEL = {
  'Paket A': ['Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika Dasar', 'IPAS (IPA & IPS)', 'Seni Budaya & Prakarya'],
  'Paket B': ['Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika', 'Ilmu Pengetahuan Alam', 'Ilmu Pengetahuan Sosial', 'Bahasa Inggris'],
  'Paket C': ['Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika Wajib', 'Bahasa Inggris', 'Ekonomi & Sosiologi', 'Sejarah Indonesia', 'Geografi']
};

// Placeholder SVG Data URI untuk simulasi berkas dokumen & pas foto
const createDocPlaceholder = (title, subtitle, color1 = '#1e293b', color2 = '#0f172a') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="260" rx="16" fill="url(#g)"/>
    <rect x="20" y="20" width="360" height="220" rx="10" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" stroke-dasharray="6 4"/>
    <circle cx="65" cy="70" r="24" fill="rgba(56,189,248,0.25)"/>
    <rect x="105" y="54" width="180" height="12" rx="6" fill="rgba(255,255,255,0.85)"/>
    <rect x="105" y="74" width="120" height="8" rx="4" fill="rgba(255,255,255,0.45)"/>
    <text x="200" y="145" font-family="sans-serif" font-size="20" font-weight="bold" fill="#38bdf8" text-anchor="middle">${title}</text>
    <text x="200" y="172" font-family="sans-serif" font-size="13" fill="#cbd5e1" text-anchor="middle">${subtitle}</text>
    <rect x="120" y="198" width="160" height="22" rx="11" fill="rgba(16,185,129,0.2)"/>
    <text x="200" y="213" font-family="sans-serif" font-size="11" font-weight="bold" fill="#34d399" text-anchor="middle">DOKUMEN TERVERIFIKASI PKBM</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const createAvatarPlaceholder = (initials, bg = '#6366f1') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="${bg}"/>
    <circle cx="100" cy="78" r="36" fill="rgba(255,255,255,0.9)"/>
    <path d="M40 185 C40 140, 160 140, 160 185" fill="rgba(255,255,255,0.9)"/>
    <text x="100" y="86" font-family="sans-serif" font-size="26" font-weight="bold" fill="${bg}" text-anchor="middle">${initials}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

const INITIAL_STUDENTS = [
  {
    id: 'std-1',
    username: 'siswa_ybti01',
    password: '123',
    level: 'Paket C',
    profile: {
      pasFoto: createAvatarPlaceholder('AR', '#4f46e5'),
      namaLengkap: 'Ahmad Rizky Pratama',
      gender: 'Laki-laki',
      tempatLahir: 'Bogor',
      tanggalLahir: '2004-05-14',
      umur: '22 Tahun 6 Bulan',
      nik: '3201121405040001',
      namaIbu: 'Siti Aminah',
      alamatKtp: 'Jl. Raya Tajur Halang No. 45, Kab. Bogor',
      domisili: {
        noRumah: '45B',
        rtRw: '003/005',
        desa: 'Tajur Halang',
        kecamatan: 'Tajur Halang',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16320'
      },
      tahunLulusSd: '2016',
      tahunLulusSmp: '2019',
      berkasKtp: createDocPlaceholder('KARTU TANDA PENDUDUK', 'NIK: 3201121405040001 - AHMAD RIZKY', '#1e3a8a', '#172554'),
      berkasKk: createDocPlaceholder('KARTU KELUARGA (KK)', 'No. KK: 3201120908100023', '#065f46', '#022c22'),
      berkasAkte: createDocPlaceholder('KUTIPAN AKTA KELAHIRAN', 'No. Reg: 474.1/1029/2004', '#581c87', '#2e1065'),
      alasanTanpaAkte: '',
      berkasIjazahSd: createDocPlaceholder('IJAZAH SD / SEDERAJAT', 'Lulus Tahun 2016 - SDN Tajur Halang 01', '#7c2d12', '#431407'),
      berkasIjazahSmp: createDocPlaceholder('IJAZAH SMP / SEDERAJAT', 'Lulus Tahun 2019 - SMPN 1 Bojonggede', '#831843', '#500724')
    }
  },
  {
    id: 'std-2',
    username: 'siswa_ybti02',
    password: '123',
    level: 'Paket B',
    profile: {
      pasFoto: createAvatarPlaceholder('ND', '#0891b2'),
      namaLengkap: 'Nadia Putri Dewanti',
      gender: 'Perempuan',
      tempatLahir: 'Depok',
      tanggalLahir: '2008-11-20',
      umur: '18 Tahun 0 Bulan',
      nik: '3276056011080004',
      namaIbu: 'Ratna Sari',
      alamatKtp: 'Perum Bukit Indah Blok C2 No. 10, Depok',
      domisili: {
        noRumah: '10',
        rtRw: '002/008',
        desa: 'Citayam',
        kecamatan: 'Tajur Halang',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16320'
      },
      tahunLulusSd: '2021',
      tahunLulusSmp: '',
      berkasKtp: '',
      berkasKk: createDocPlaceholder('KARTU KELUARGA (KK)', 'No. KK: 3276051203110088', '#065f46', '#022c22'),
      berkasAkte: '',
      alasanTanpaAkte: 'Sedang dalam proses pembaruan data di Disdukcapil',
      berkasIjazahSd: createDocPlaceholder('IJAZAH SD / SEDERAJAT', 'Lulus Tahun 2021 - SDN Citayam 03', '#7c2d12', '#431407'),
      berkasIjazahSmp: ''
    }
  },
  {
    id: 'std-3',
    username: 'siswa_ybti03',
    password: '123',
    level: 'Paket A',
    profile: {
      pasFoto: createAvatarPlaceholder('BF', '#d97706'),
      namaLengkap: 'Bima Fajar Nugroho',
      gender: 'Laki-laki',
      tempatLahir: 'Jakarta',
      tanggalLahir: '2013-02-10',
      umur: '13 Tahun 9 Bulan',
      nik: '3174011002130009',
      namaIbu: 'Wulandari',
      alamatKtp: 'Kp. Kandang Panjang RT 01/04, Tajur Halang',
      domisili: {
        noRumah: '18',
        rtRw: '001/004',
        desa: 'Sasak Panjang',
        kecamatan: 'Tajur Halang',
        kotaKab: 'Kabupaten Bogor',
        provinsi: 'Jawa Barat',
        kodePos: '16320'
      },
      tahunLulusSd: '',
      tahunLulusSmp: '',
      berkasKtp: '',
      berkasKk: createDocPlaceholder('KARTU KELUARGA (KK)', 'No. KK: 3174010506120041', '#065f46', '#022c22'),
      berkasAkte: createDocPlaceholder('KUTIPAN AKTA KELAHIRAN', 'No. Reg: 474.1/5512/2013', '#581c87', '#2e1065'),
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
    subject: 'Matematika Wajib',
    title: 'Modul 1: Konsep Persamaan & Pertidaksamaan Nilai Mutlak',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    durationEstimate: '18 Menit'
  },
  {
    id: 'vid-2',
    level: 'Paket C',
    subject: 'Bahasa Indonesia',
    title: 'Menyusun Teks Laporan Hasil Observasi Secara Sistematis',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    durationEstimate: '14 Menit'
  },
  {
    id: 'vid-3',
    level: 'Paket B',
    subject: 'Ilmu Pengetahuan Alam',
    title: 'Sistem Peredaran Darah Manusia & Kesehatan Jantung',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    durationEstimate: '22 Menit'
  },
  {
    id: 'vid-4',
    level: 'Paket A',
    subject: 'Matematika Dasar',
    title: 'Operasi Hitung Bilangan Bulat & Pecahan Sederhana',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
    durationEstimate: '12 Menit'
  }
];

const INITIAL_PDFS = [
  {
    id: 'pdf-1',
    level: 'Paket C',
    subject: 'Matematika Wajib',
    title: 'e-Modul Setara Daring: Logika Matematika & Aljabar (Kemendikbud)',
    sourceUrl: 'https://emodul.kemdikbud.go.id/C-Matematika-1',
    pages: [
      {
        pageNumber: 1,
        heading: 'BAB I: PENGANTAR ALJABAR & PERSAMAAN LINEAR',
        content: 'Dalam pendidikan kesetaraan Paket C, pemahaman aljabar menjadi fondasi utama untuk memecahkan masalah kontekstual dalam kehidupan sehari-hari maupun dunia kerja.\n\nPersamaan linear satu variabel adalah kalimat terbuka yang dihubungkan oleh tanda sama dengan (=) dan hanya mempunyai satu variabel berpangkat satu. Bentuk umumnya adalah ax + b = 0, dengan a ≠ 0.',
        highlight: 'Rumus Dasar: ax + b = c  =>  x = (c - b) / a'
      },
      {
        pageNumber: 2,
        heading: 'CONTOH PENERAPAN DALAM KEWIRAUSAHAAN',
        content: 'Seorang warga belajar PKBM YBTI memproduksi kue tradisional dengan biaya tetap Rp150.000 dan biaya bahan Rp5.000 per kotak. Jika kue dijual Rp10.000 per kotak, berapa kotak minimal agar mencapai titik impas (BEP)?\n\nPenyelesaian:\n10.000x = 150.000 + 5.000x\n5.000x = 150.000\nx = 30 kotak.',
        highlight: 'Titik impas tercapai pada penjualan ke-30 kotak.'
      },
      {
        pageNumber: 3,
        heading: 'RANGKUMAN & LATIHAN MANDIRI',
        content: '1. Identifikasi besaran yang belum diketahui sebagai variabel (x atau y).\n2. Susun model matematika berdasarkan informasi soal.\n3. Selesaikan operasi hitung dengan prinsip kesetaraan kedua ruas.\n\nSilakan lanjutkan ke menu Kuis Penilaian Harian (PH) setelah memahami modul ini.',
        highlight: 'PKBM YBTI - Mandiri, Terampil, Berkarakter'
      },
      {
        pageNumber: 4,
        heading: 'GLOSARIUM ISTILAH PENTING',
        content: '• Variabel: Lambang pengganti suatu bilangan yang belum diketahui nilainya.\n• Konstanta: Suku dari suatu bentuk aljabar yang berupa bilangan dan tidak memuat variabel.\n• Koefisien: Faktor konstanta dari suatu suku pada bentuk aljabar.',
        highlight: 'Akhir Modul 1 - Siap Mengikuti Asesmen'
      }
    ]
  },
  {
    id: 'pdf-2',
    level: 'Paket B',
    subject: 'Ilmu Pengetahuan Alam',
    title: 'e-Modul IPA Paket B: Ekosistem & Pelestarian Lingkungan',
    sourceUrl: 'https://emodul.kemdikbud.go.id/B-IPA-2',
    pages: [
      {
        pageNumber: 1,
        heading: 'KOMPONEN PENYUSUN EKOSISTEM',
        content: 'Ekosistem merupakan suatu sistem ekologi yang terbentuk oleh hubungan timbal balik tak terpisahkan antara makhluk hidup (biotik) dengan lingkungannya (abiotik).\n\nKomponen biotik meliputi produsen (tumbuhan hijau), konsumen (herbivora, karnivora, omnivora), serta pengurai (bakteri dan jamur).',
        highlight: 'Keseimbangan ekosistem bergantung pada kelestarian rantai makanan.'
      },
      {
        pageNumber: 2,
        heading: 'INTERAKSI ANTARMAKHLUK HIDUP',
        content: '• Simbiosis Mutualisme: Hubungan saling menguntungkan (contoh: lebah dan bunga).\n• Simbiosis Komensalisme: Satu untung, satu tidak dirugikan (contoh: anggrek pada pohon mangga).\n• Simbiosis Parasitisme: Satu untung, satu dirugikan (contoh: benalu pada pohon inang).',
        highlight: 'Jaga keanekaragaman hayati di lingkungan sekitar kita!'
      }
    ]
  },
  {
    id: 'pdf-3',
    level: 'Paket A',
    subject: 'Matematika Dasar',
    title: 'e-Modul Paket A: Mengenal Bangun Datar & Pengukuran',
    sourceUrl: 'https://emodul.kemdikbud.go.id/A-Matematika-1',
    pages: [
      {
        pageNumber: 1,
        heading: 'MENGENAL PERSEGI & PERSEGI PANJANG',
        content: 'Persegi adalah bangun datar dua dimensi yang dibentuk oleh empat buah rusuk yang sama panjang dan memiliki empat buah sudut siku-siku (90 derajat).\n\nKeliling Persegi = 4 × sisi\nLuas Persegi = sisi × sisi',
        highlight: 'Contoh benda berbentuk persegi: ubin lantai, papan catur.'
      },
      {
        pageNumber: 2,
        heading: 'LATIHAN MENGHITUNG KELILING',
        content: 'Sebuah taman kecil di halaman PKBM berbentuk persegi dengan panjang sisi 5 meter. Berapakah keliling taman tersebut?\n\nJawaban: Keliling = 4 × 5 meter = 20 meter.',
        highlight: 'Hebat! Terus berlatih menghitung benda di sekitar rumah.'
      }
    ]
  }
];

const INITIAL_QUIZZES = [
  {
    id: 'quiz-1',
    level: 'Paket C',
    subject: 'Matematika Wajib',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'q1',
        question: 'Perhatikan grafik fungsi linear berikut. Jika nilai x = 4 pada persamaan f(x) = 3x - 5, berapakah nilai f(4)?',
        image: createDocPlaceholder('ILUSTRASI GRAFIK f(x) = 3x - 5', 'Titik potong sumbu Y di (0, -5)', '#0f172a', '#1e3a8a'),
        options: ['5', '7', '9', '12'],
        correctIndex: 1
      },
      {
        id: 'q2',
        question: 'Nilai x yang memenuhi persamaan 2(x + 3) = 18 adalah...',
        image: '',
        options: ['4', '5', '6', '7'],
        correctIndex: 2
      }
    ]
  },
  {
    id: 'quiz-2',
    level: 'Paket C',
    subject: 'Matematika Wajib',
    category: 'Asesmen Sumatif Akhir Semester (ASAS)',
    questions: [
      {
        id: 'q1',
        question: 'Himpunan penyelesaian dari |2x - 1| = 5 adalah...',
        image: '',
        options: ['{-2, 3}', '{-3, 2}', '{2, 3}', '{-2, -3}'],
        correctIndex: 0
      }
    ]
  },
  {
    id: 'quiz-3',
    level: 'Paket B',
    subject: 'Ilmu Pengetahuan Alam',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'q1',
        question: 'Perhatikan bagan rantai makanan berikut. Organisme yang berperan sebagai konsumen tingkat I adalah...',
        image: createDocPlaceholder('RANTAI MAKANAN SAWAH', 'Padi -> Belalang -> Katak -> Ular -> Elang', '#064e3b', '#065f46'),
        options: ['Padi', 'Belalang', 'Katak', 'Ular'],
        correctIndex: 1
      }
    ]
  },
  {
    id: 'quiz-4',
    level: 'Paket A',
    subject: 'Matematika Dasar',
    category: 'Penilaian Harian (PH)',
    questions: [
      {
        id: 'q1',
        question: 'Sebuah persegi memiliki panjang sisi 8 cm. Berapakah luas persegi tersebut?',
        image: '',
        options: ['16 cm²', '32 cm²', '64 cm²', '48 cm²'],
        correctIndex: 2
      }
    ]
  }
];

const INITIAL_LOGS = {
  visits: [
    { id: 'v1', studentId: 'std-1', studentName: 'Ahmad Rizky Pratama', level: 'Paket C', timestamp: '2026-12-04 08:15:10', activity: 'Login & Membuka Ruang Belajar' },
    { id: 'v2', studentId: 'std-2', studentName: 'Nadia Putri Dewanti', level: 'Paket B', timestamp: '2026-12-04 09:40:22', activity: 'Membaca e-Modul IPA Paket B' },
    { id: 'v3', studentId: 'std-3', studentName: 'Bima Fajar Nugroho', level: 'Paket A', timestamp: '2026-12-04 10:05:45', activity: 'Menonton Video Matematika Dasar' },
    { id: 'v4', studentId: 'std-1', studentName: 'Ahmad Rizky Pratama', level: 'Paket C', timestamp: '2026-12-04 13:20:05', activity: 'Mengerjakan Penilaian Harian (PH)' }
  ],
  pdfReads: [
    { id: 'pr1', studentId: 'std-1', studentName: 'Ahmad Rizky Pratama', pdfId: 'pdf-1', title: 'e-Modul Setara Daring: Logika Matematika & Aljabar', subject: 'Matematika Wajib', durationSeconds: 845, lastRead: '2026-12-04 08:30' },
    { id: 'pr2', studentId: 'std-2', studentName: 'Nadia Putri Dewanti', pdfId: 'pdf-2', title: 'e-Modul IPA Paket B: Ekosistem & Pelestarian Lingkungan', subject: 'Ilmu Pengetahuan Alam', durationSeconds: 620, lastRead: '2026-12-04 09:52' },
    { id: 'pr3', studentId: 'std-3', studentName: 'Bima Fajar Nugroho', pdfId: 'pdf-3', title: 'e-Modul Paket A: Mengenal Bangun Datar & Pengukuran', subject: 'Matematika Dasar', durationSeconds: 410, lastRead: '2026-12-04 10:20' }
  ],
  videoWatches: [
    { id: 'vw1', studentId: 'std-1', studentName: 'Ahmad Rizky Pratama', videoId: 'vid-1', title: 'Modul 1: Konsep Persamaan & Pertidaksamaan Nilai Mutlak', subject: 'Matematika Wajib', durationSeconds: 1120, playCount: 3, lastWatched: '2026-12-04 08:55' },
    { id: 'vw2', studentId: 'std-2', studentName: 'Nadia Putri Dewanti', videoId: 'vid-3', title: 'Sistem Peredaran Darah Manusia & Kesehatan Jantung', subject: 'Ilmu Pengetahuan Alam', durationSeconds: 930, playCount: 2, lastWatched: '2026-12-04 10:15' },
    { id: 'vw3', studentId: 'std-3', studentName: 'Bima Fajar Nugroho', videoId: 'vid-4', title: 'Operasi Hitung Bilangan Bulat & Pecahan Sederhana', subject: 'Matematika Dasar', durationSeconds: 540, playCount: 2, lastWatched: '2026-12-04 10:35' }
  ],
  quizResults: [
    { id: 'qr1', studentId: 'std-1', studentName: 'Ahmad Rizky Pratama', quizId: 'quiz-1', subject: 'Matematika Wajib', category: 'Penilaian Harian (PH)', score: 100, date: '2026-12-04 13:25' },
    { id: 'qr2', studentId: 'std-2', studentName: 'Nadia Putri Dewanti', quizId: 'quiz-3', subject: 'Ilmu Pengetahuan Alam', category: 'Penilaian Harian (PH)', score: 100, date: '2026-12-04 10:40' }
  ]
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
function calculateExactAge(birthDateStr) {
  if (!birthDateStr) return '';
  const birth = new Date(birthDateStr);
  const now = new Date();
  if (isNaN(birth.getTime()) || birth > now) return '0 Tahun 0 Bulan';

  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  if (now.getDate() < birth.getDate()) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  return `${years} Tahun ${months} Bulan`;
}

function formatDuration(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hrs > 0) return `${hrs}j ${mins}m ${secs}d`;
  if (mins > 0) return `${mins} menit ${secs} detik`;
  return `${secs} detik`;
}

function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// ============================================================================
// KOMPONEN ILUSTRASI SVG INTERAKTIF SEKOLAH ONLINE
// ============================================================================
const OnlineSchoolIllustration = () => (
  <div className="relative w-full max-w-md mx-auto select-none">
    <div className="absolute -inset-4 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-fuchsia-500/20 rounded-full blur-2xl animate-pulse" />
    <svg viewBox="0 0 500 400" className="relative w-full h-auto drop-shadow-[0_20px_35px_rgba(56,189,248,0.25)]">
      <defs>
        <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#e879f9" />
        </linearGradient>
        <linearGradient id="cardFloat" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.04)" />
        </linearGradient>
      </defs>

      {/* Orbit Rings */}
      <ellipse cx="250" cy="210" rx="210" ry="75" fill="none" stroke="rgba(56,189,248,0.25)" strokeWidth="1.5" strokeDasharray="8 6" transform="rotate(-12 250 210)" />
      <ellipse cx="250" cy="210" rx="185" ry="60" fill="none" stroke="rgba(232,121,249,0.2)" strokeWidth="1.5" transform="rotate(14 250 210)" />

      {/* Main Futuristic Laptop / Hologram Screen */}
      <rect x="105" y="85" width="290" height="190" rx="18" fill="url(#screenGrad)" stroke="url(#accentGrad)" strokeWidth="3" />
      <rect x="120" y="102" width="260" height="156" rx="10" fill="#090d16" />

      {/* Header bar inside screen */}
      <circle cx="136" cy="116" r="4" fill="#f43f5e" />
      <circle cx="149" cy="116" r="4" fill="#f59e0b" />
      <circle cx="162" cy="116" r="4" fill="#10b981" />
      <rect x="180" y="112" width="120" height="8" rx="4" fill="rgba(255,255,255,0.15)" />

      {/* Video & Book UI inside screen */}
      <rect x="132" y="132" width="145" height="85" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1" />
      <polygon points="196,162 196,188 218,175" fill="#38bdf8" />
      <rect x="132" y="226" width="145" height="8" rx="4" fill="#334155" />
      <rect x="132" y="226" width="95" height="8" rx="4" fill="url(#accentGrad)" />

      {/* Right side modules inside screen */}
      <rect x="288" y="132" width="80" height="32" rx="6" fill="rgba(99,102,241,0.25)" stroke="#818cf8" strokeWidth="1" />
      <rect x="296" y="141" width="48" height="5" rx="2.5" fill="#c7d2fe" />
      <rect x="296" y="151" width="62" height="4" rx="2" fill="#818cf8" />

      <rect x="288" y="172" width="80" height="32" rx="6" fill="rgba(16,185,129,0.2)" stroke="#34d399" strokeWidth="1" />
      <rect x="296" y="181" width="52" height="5" rx="2.5" fill="#a7f3d0" />
      <rect x="296" y="191" width="40" height="4" rx="2" fill="#34d399" />

      <rect x="288" y="212" width="80" height="32" rx="6" fill="rgba(232,121,249,0.2)" stroke="#e879f9" strokeWidth="1" />
      <rect x="296" y="221" width="45" height="5" rx="2.5" fill="#f5d0fe" />
      <rect x="296" y="231" width="58" height="4" rx="2" fill="#e879f9" />

      {/* Laptop Base */}
      <path d="M75 275 L425 275 L405 295 L95 295 Z" fill="url(#accentGrad)" opacity="0.9" />
      <rect x="215" y="275" width="70" height="6" rx="3" fill="#0f172a" />

      {/* Floating 3D Badge Left: Paket A B C */}
      <g className="animate-bounce" style={{ animationDuration: '4s' }}>
        <rect x="35" y="120" width="96" height="56" rx="14" fill="url(#cardFloat)" stroke="rgba(56,189,248,0.6)" strokeWidth="1.5" />
        <text x="83" y="144" fontFamily="sans-serif" fontSize="11" fontWeight="bold" fill="#38bdf8" textAnchor="middle">KESETARAAN</text>
        <text x="83" y="163" fontFamily="sans-serif" fontSize="13" fontWeight="bold" fill="#ffffff" textAnchor="middle">Paket A • B • C</text>
      </g>

      {/* Floating 3D Badge Right: Graduation Cap */}
      <g className="animate-bounce" style={{ animationDuration: '5s' }}>
        <rect x="368" y="65" width="92" height="64" rx="14" fill="url(#cardFloat)" stroke="rgba(232,121,249,0.6)" strokeWidth="1.5" />
        <polygon points="414,80 386,92 414,104 442,92" fill="#e879f9" />
        <path d="M396 97 L396 109 C396 114, 432 114, 432 109 L432 97" fill="none" stroke="#f0abfc" strokeWidth="2.5" />
        <text x="414" y="122" fontFamily="sans-serif" fontSize="10" fontWeight="bold" fill="#f5d0fe" textAnchor="middle">PKBM YBTI</text>
      </g>

      {/* Floating 3D Badge Bottom Right: Digital Flipbook */}
      <g className="animate-pulse">
        <rect x="352" y="215" width="108" height="48" rx="12" fill="url(#cardFloat)" stroke="rgba(52,211,153,0.6)" strokeWidth="1.5" />
        <text x="406" y="236" fontFamily="sans-serif" fontSize="11" fontWeight="bold" fill="#34d399" textAnchor="middle">e-MODUL FLIP</text>
        <text x="406" y="252" fontFamily="sans-serif" fontSize="10" fill="#cbd5e1" textAnchor="middle">Interaktif 3D</text>
      </g>
    </svg>
  </div>
);

// ============================================================================
// KOMPONEN VIDEO PLAYER TERPROTEKSI (ANTI-REDIRECT & ANTI-KLIK KANAN)
// ============================================================================
const ProtectedVideoPlayer = ({ video, onTickSecond, onIncrementPlay }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [simulatedProgress, setSimulatedProgress] = useState(0);
  const videoRef = useRef(null);
  const hasCountedInitialPlay = useRef(false);

  const ytId = extractYouTubeId(video?.url);

  useEffect(() => {
    setIsPlaying(true);
    setSimulatedProgress(0);
    if (video && !hasCountedInitialPlay.current) {
      hasCountedInitialPlay.current = true;
      onIncrementPlay?.(video);
    }
    return () => {
      hasCountedInitialPlay.current = false;
    };
  }, [video?.id]);

  // Real-time watch duration tracker
  useEffect(() => {
    if (!isPlaying || !video) return;
    const interval = setInterval(() => {
      onTickSecond?.(video);
      setSimulatedProgress((prev) => (prev >= 100 ? 0 : prev + 0.5));
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, video]);

  const handleTogglePlay = () => {
    if (!isPlaying) {
      onIncrementPlay?.(video);
    }
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    }
    setIsPlaying(!isPlaying);
  };

  if (!video) return null;

  return (
    <div
      className="relative rounded-2xl overflow-hidden bg-slate-950 border border-cyan-500/40 shadow-[0_0_35px_rgba(6,182,212,0.2)] select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Top Security Watermark Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-2 text-cyan-400 font-semibold">
          <Lock className="w-3.5 h-3.5" />
          <span>PKBM YBTI Secure Stream Player • Tautan Sumber Terproteksi</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
          ● Merekam Durasi Belajar
        </span>
      </div>

      {/* Video Viewport with Transparent Shield Overlay */}
      <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
        {ytId ? (
          <>
            <iframe
              className="w-full h-full pointer-events-none scale-[1.03]"
              src={`https://www.youtube.com/embed/${ytId}?autoplay=${isPlaying ? 1 : 0}&controls=0&modestbranding=1&rel=0&showinfo=0&iv_load_policy=3&disablekb=1`}
              title="Materi Video Terproteksi"
              allow="autoplay; encrypted-media"
            />
            {/* Shield overlay: memblokir semua klik ke iframe YouTube sehingga siswa tidak pernah bisa membuka youtube.com */}
            <div
              onClick={handleTogglePlay}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-20 cursor-pointer bg-transparent flex items-center justify-center group"
            >
              {!isPlaying && (
                <div className="w-16 h-16 rounded-full bg-cyan-500/90 text-slate-950 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.8)] transition-transform group-hover:scale-110">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              src={video.url}
              autoPlay
              loop
              playsInline
              controlsList="nodownload nofullscreen noremoteplayback"
              disablePictureInPicture
              onContextMenu={(e) => e.preventDefault()}
              onClick={handleTogglePlay}
              className="w-full h-full object-contain cursor-pointer"
            />
            <div
              onClick={handleTogglePlay}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 cursor-pointer"
            />
          </div>
        )}
      </div>

      {/* Custom Player Control Bar */}
      <div className="p-3 bg-slate-900/95 border-t border-slate-800 flex items-center gap-4">
        <button
          onClick={handleTogglePlay}
          className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-lg hover:brightness-110 transition"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          {isPlaying ? 'Jeda' : 'Putar Lagi'}
        </button>
        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500 transition-all duration-500"
            style={{ width: `${simulatedProgress}%` }}
          />
        </div>
        <span className="text-xs text-slate-400 font-mono">{video.durationEstimate}</span>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN INTERACTIVE PDF FLIPBOOK (EFEK BUKU DIGITAL 2 HALAMAN)
// ============================================================================
const InteractiveFlipbook = ({ pdf, onTickSecond }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [isFlipping, setIsFlipping] = useState(false);
  const [flipDirection, setFlipDirection] = useState('next');
  const [zoom, setZoom] = useState(1);

  const pages = pdf?.pages || [];

  useEffect(() => {
    setPageIndex(0);
  }, [pdf?.id]);

  // Real-time reading duration tracker
  useEffect(() => {
    if (!pdf) return;
    const timer = setInterval(() => {
      onTickSecond?.(pdf);
    }, 1000);
    return () => clearInterval(timer);
  }, [pdf?.id]);

  const handleTurnPage = (dir) => {
    if (dir === 'next' && pageIndex + 2 < pages.length) {
      setFlipDirection('next');
      setIsFlipping(true);
      setTimeout(() => {
        setPageIndex((p) => p + 2);
        setIsFlipping(false);
      }, 320);
    } else if (dir === 'prev' && pageIndex - 2 >= 0) {
      setFlipDirection('prev');
      setIsFlipping(true);
      setTimeout(() => {
        setPageIndex((p) => Math.max(0, p - 2));
        setIsFlipping(false);
      }, 320);
    }
  };

  if (!pdf) return null;

  const leftPage = pages[pageIndex];
  const rightPage = pages[pageIndex + 1];

  return (
    <div
      className="rounded-2xl bg-slate-900/90 border border-indigo-500/40 p-4 md:p-6 shadow-[0_0_40px_rgba(99,102,241,0.2)] select-none"
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Toolbar Flipbook */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Mode Baca Flipbook HTML • Tanpa Unduh Eksternal
          </span>
          <h3 className="text-base md:text-lg font-bold text-white mt-0.5">{pdf.title}</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(0.85, z - 0.1))}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
            title="Perkecil Teks"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono text-slate-300 px-2">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(1.25, z + 0.1))}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700"
            title="Perbesar Teks"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3D Book Spread Container */}
      <div className="relative perspective-[1600px] my-2">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-1 rounded-xl overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.65)] transition-transform duration-300 ${
            isFlipping
              ? flipDirection === 'next'
                ? 'scale-[0.98] -rotate-y-6 opacity-80'
                : 'scale-[0.98] rotate-y-6 opacity-80'
              : 'scale-100 rotate-y-0 opacity-100'
          }`}
          style={{ fontSize: `${zoom}rem` }}
        >
          {/* Halaman Kiri */}
          <div className="relative min-h-[340px] bg-gradient-to-br from-amber-50 via-stone-50 to-amber-100/80 text-slate-800 p-6 md:p-8 border-r border-stone-300 shadow-inner flex flex-col justify-between">
            <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-l from-black/10 to-transparent pointer-events-none hidden md:block" />
            {leftPage ? (
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700 uppercase tracking-wider pb-2 mb-3 border-b border-stone-300">
                  <span>PKBM YBTI • {pdf.level}</span>
                  <span>Halaman {leftPage.pageNumber}</span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-base mb-3">{leftPage.heading}</h4>
                <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{leftPage.content}</p>
                {leftPage.highlight && (
                  <div className="mt-4 p-3 rounded-lg bg-indigo-600/10 border-l-4 border-indigo-600 text-xs font-semibold text-indigo-950">
                    {leftPage.highlight}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400 italic">Halaman Kosong</div>
            )}
            <div className="text-[11px] text-slate-400 mt-4 font-mono">— {leftPage?.pageNumber || ''} —</div>
          </div>

          {/* Halaman Kanan */}
          <div className="relative min-h-[340px] bg-gradient-to-bl from-amber-50 via-stone-50 to-amber-100/80 text-slate-800 p-6 md:p-8 flex flex-col justify-between">
            <div className="absolute top-0 left-0 bottom-0 w-8 bg-gradient-to-r from-black/10 to-transparent pointer-events-none hidden md:block" />
            {rightPage ? (
              <div>
                <div className="flex items-center justify-between text-[11px] font-bold text-indigo-700 uppercase tracking-wider pb-2 mb-3 border-b border-stone-300">
                  <span>{pdf.subject}</span>
                  <span>Halaman {rightPage.pageNumber}</span>
                </div>
                <h4 className="font-extrabold text-slate-900 text-base mb-3">{rightPage.heading}</h4>
                <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{rightPage.content}</p>
                {rightPage.highlight && (
                  <div className="mt-4 p-3 rounded-lg bg-emerald-600/10 border-l-4 border-emerald-600 text-xs font-semibold text-emerald-950">
                    {rightPage.highlight}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <Award className="w-12 h-12 text-indigo-500 mb-2" />
                <p className="font-bold text-slate-700">Akhir Modul Pembelajaran</p>
                <p className="text-xs text-slate-500 mt-1">Anda telah mencapai halaman terakhir modul digital ini.</p>
              </div>
            )}
            <div className="text-[11px] text-slate-400 mt-4 text-right font-mono">— {rightPage?.pageNumber || 'Selesai'} —</div>
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-800">
        <button
          onClick={() => handleTurnPage('prev')}
          disabled={pageIndex === 0}
          className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 hover:bg-indigo-600 transition"
        >
          <ChevronLeft className="w-4 h-4" /> Balik Halaman Sebelumnya
        </button>
        <span className="text-xs text-slate-300 font-medium">
          Lembar {Math.floor(pageIndex / 2) + 1} dari {Math.ceil(pages.length / 2)} ({pages.length} Halaman)
        </span>
        <button
          onClick={() => handleTurnPage('next')}
          disabled={pageIndex + 2 >= pages.length}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 hover:brightness-110 transition shadow-lg"
        >
          Balik Halaman Berikutnya <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// KOMPONEN UTAMA APLIKASI (APP)
// ============================================================================
export default function App() {
  // --- Persistent Storage State (Fallback instan untuk Supabase) ---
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
  const [quizzes, setQuizzes] = useState(() => {
    const saved = localStorage.getItem('ybti_quizzes');
    return saved ? JSON.parse(saved) : INITIAL_QUIZZES;
  });
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem('ybti_logs');
    return saved ? JSON.parse(saved) : INITIAL_LOGS;
  });

  // Konfigurasi Supabase Opsional
  const [supabaseConfig, setSupabaseConfig] = useState(() => {
    const saved = localStorage.getItem('ybti_supabase');
    return saved ? JSON.parse(saved) : { url: '', anonKey: '', connected: false };
  });
  const [showSupabaseModal, setShowSupabaseModal] = useState(false);

  // Sync ke localStorage setiap ada perubahan data
  useEffect(() => { localStorage.setItem('ybti_students', JSON.stringify(students)); }, [students]);
  useEffect(() => { localStorage.setItem('ybti_videos', JSON.stringify(videos)); }, [videos]);
  useEffect(() => { localStorage.setItem('ybti_pdfs', JSON.stringify(pdfs)); }, [pdfs]);
  useEffect(() => { localStorage.setItem('ybti_quizzes', JSON.stringify(quizzes)); }, [quizzes]);
  useEffect(() => { localStorage.setItem('ybti_logs', JSON.stringify(logs)); }, [logs]);
  useEffect(() => { localStorage.setItem('ybti_supabase', JSON.stringify(supabaseConfig)); }, [supabaseConfig]);

  // --- Session Auth State (sessionStorage: bertahan saat refresh, hilang saat tab close) ---
  const [authSession, setAuthSession] = useState(() => {
    const raw = sessionStorage.getItem('ybti_active_session');
    return raw ? JSON.parse(raw) : null;
  });

  // Login Form States
  const [loginRole, setLoginRole] = useState('student'); // 'student' | 'admin'
  const [adminTokenInput, setAdminTokenInput] = useState('');
  const [studentUserInput, setStudentUserInput] = useState('siswa_ybti01');
  const [studentPassInput, setStudentPassInput] = useState('123');
  const [loginError, setLoginError] = useState('');
  const [toastMsg, setToastMsg] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToastMsg({ msg, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  // --- Idle Timeout Tracker Khusus Siswa (Maksimal 3 Jam = 180 Menit tanpa klik) ---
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

  // Handler Login Admin
  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminTokenInput.trim() === ADMIN_TOKEN) {
      const session = { role: 'admin', loginAt: Date.now() };
      sessionStorage.setItem('ybti_active_session', JSON.stringify(session));
      setAuthSession(session);
      setLoginError('');
      showToast('Selamat datang di Command Center Admin PKBM YBTI!');
    } else {
      setLoginError('Token Admin tidak valid! Gunakan token resmi PKBM YBTI.');
    }
  };

  // Handler Login Siswa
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

      // Catat kunjungan siswa
      setLogs((prev) => ({
        ...prev,
        visits: [
          {
            id: `v-${Date.now()}`,
            studentId: found.id,
            studentName: found.profile.namaLengkap || found.username,
            level: found.level,
            timestamp: nowStr,
            activity: 'Login ke Portal Pembelajaran'
          },
          ...prev.visits
        ]
      }));
      showToast(`Halo, ${found.profile.namaLengkap || found.username}! Selamat belajar.`);
    } else {
      setLoginError('Username atau Password siswa tidak ditemukan.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('ybti_active_session');
    setAuthSession(null);
    setAdminTokenInput('');
  };

  // ============================================================================
  // RENDER HALAMAN LOGIN FUTURISTIK 3D
  // ============================================================================
  if (!authSession) {
    return (
      <div className="min-h-screen bg-[#060913] text-white relative overflow-hidden flex items-center justify-center p-4">
        {/* Background Animated Ambient Glow */}
        <div className="absolute top-[-10%] left-[-10%] w-[45vw] h-[45vw] rounded-full bg-indigo-600/20 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[45vw] h-[45vw] rounded-full bg-cyan-500/20 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] rounded-full bg-fuchsia-600/10 blur-[150px] pointer-events-none" />

        <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero & Interactive Online School Illustration */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-cyan-400/30 text-cyan-300 text-xs font-semibold shadow-[0_0_20px_rgba(34,211,238,0.2)]">
              <Sparkles className="w-4 h-4" />
              <span>DIGITAL LEARNING ECOSYSTEM • PKBM YBTI</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Pendidikan Kesetaraan{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-fuchsia-400 bg-clip-text text-transparent">
                Paket A, B & C
              </span>{' '}
              Masa Depan
            </h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Platform pembelajaran digital terpadu dengan e-Modul Flipbook interaktif, streaming video terproteksi, dan evaluasi asesmen berbasis cloud.
            </p>

            <OnlineSchoolIllustration />
          </div>

          {/* Right 3D Glassmorphism Login Card */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-slate-900/70 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.75),inset_0_1px_1px_rgba(255,255,255,0.2)]">
              {/* Switcher Tab Siswa / Admin */}
              <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950/80 border border-white/10 mb-6">
                <button
                  type="button"
                  onClick={() => { setLoginRole('student'); setLoginError(''); }}
                  className={`py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    loginRole === 'student'
                      ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" /> Masuk Siswa
                </button>
                <button
                  type="button"
                  onClick={() => { setLoginRole('admin'); setLoginError(''); }}
                  className={`py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    loginRole === 'admin'
                      ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(217,70,239,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Shield className="w-4 h-4" /> Masuk Admin
                </button>
              </div>

              {loginError && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{loginError}</span>
                </div>
              )}

              {loginRole === 'student' ? (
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
                      placeholder="Contoh: siswa_ybti01"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.25)] transition"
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
                      placeholder="••••••••"
                      className="w-full px-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(34,211,238,0.25)] transition"
                    />
                  </div>

                  {/* Quick Demo Account Selector Pills */}
                  <div className="pt-1">
                    <p className="text-[11px] text-slate-400 mb-2">Klik cepat akun demo untuk pengujian instan:</p>
                    <div className="flex flex-wrap gap-2">
                      {students.slice(0, 3).map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => { setStudentUserInput(st.username); setStudentPassInput(st.password); }}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-[11px] text-cyan-300 transition"
                        >
                          {st.level}: {st.username}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 text-white font-bold text-sm shadow-[0_10px_25px_rgba(79,70,229,0.5)] hover:brightness-110 active:scale-[0.99] transition"
                  >
                    Masuk Ruang Belajar Siswa
                  </button>
                  <p className="text-[11px] text-center text-slate-400">
                    Sesi tetap aktif saat halaman di-refresh. Auto-logout jika tidak ada aktivitas klik selama 3 jam.
                  </p>
                </form>
              ) : (
                <form onSubmit={handleAdminLogin} className="space-y-5">
                  <div className="p-4 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/30 text-xs text-fuchsia-200 leading-relaxed">
                    Akses khusus Operator & Tutor <strong>PKBM YBTI</strong>. Masukkan Token Otorisasi untuk mengelola akun siswa, berkas pendaftaran, materi, dan analitik.
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Token Akses Admin
                    </label>
                    <input
                      type="password"
                      required
                      value={adminTokenInput}
                      onChange={(e) => setAdminTokenInput(e.target.value)}
                      placeholder="Masukkan token rahasia admin..."
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-950/90 border border-slate-700/80 text-white text-sm tracking-widest focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_15px_rgba(232,121,249,0.25)] transition"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 text-white font-bold text-sm shadow-[0_10px_25px_rgba(192,38,211,0.45)] hover:brightness-110 active:scale-[0.99] transition"
                  >
                    Otorisasi Masuk Dashboard Admin
                  </button>
                  <p className="text-[11px] text-center text-slate-400">
                    Sesi Admin bertahan selama tab browser tidak ditutup (aman di-refresh).
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // RENDER DASHBOARD ADMIN ATAU DASHBOARD SISWA
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Global Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-[100] px-4 py-3 rounded-2xl bg-slate-900/95 border border-cyan-400/50 text-white text-xs font-semibold shadow-[0_10px_30px_rgba(6,182,212,0.35)] flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg.msg}</span>
        </div>
      )}

      {authSession.role === 'admin' ? (
        <AdminDashboard
          students={students}
          setStudents={setStudents}
          videos={videos}
          setVideos={setVideos}
          pdfs={pdfs}
          setPdfs={setPdfs}
          quizzes={quizzes}
          setQuizzes={setQuizzes}
          logs={logs}
          onLogout={handleLogout}
          showToast={showToast}
          supabaseConfig={supabaseConfig}
          setSupabaseConfig={setSupabaseConfig}
          showSupabaseModal={showSupabaseModal}
          setShowSupabaseModal={setShowSupabaseModal}
        />
      ) : (
        <StudentDashboard
          student={students.find((s) => s.id === authSession.studentId) || students[0]}
          updateStudent={(updated) =>
            setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
          }
          videos={videos}
          pdfs={pdfs}
          quizzes={quizzes}
          logs={logs}
          setLogs={setLogs}
          remainingIdleSec={remainingIdleSec}
          onLogout={handleLogout}
          showToast={showToast}
        />
      )}
    </div>
  );
}

// ============================================================================
// DASHBOARD ADMIN (ZERO-TYPING, HOVER PREVIEW BERKAS, ANALITIK, KONTEN)
// ============================================================================
function AdminDashboard({
  students, setStudents, videos, setVideos, pdfs, setPdfs, quizzes, setQuizzes,
  logs, onLogout, showToast, supabaseConfig, setSupabaseConfig, showSupabaseModal, setShowSupabaseModal
}) {
  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics' | 'students' | 'videos' | 'pdfs' | 'quizzes' | 'sources'

  // --- Hover Preview Berkas State ---
  const [hoverPreview, setHoverPreview] = useState(null); // { title, imageUrl, studentName, x, y }

  const handleDocMouseEnter = (e, title, imageUrl, studentName) => {
    if (!imageUrl) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(window.innerWidth - 360, Math.max(16, rect.left - 120));
    const y = rect.top > 300 ? rect.top - 255 : rect.bottom + 10;
    setHoverPreview({ title, imageUrl, studentName, x, y });
  };

  // --- Auto Generate Akun State (Zero-Typing) ---
  const [genLevel, setGenLevel] = useState('Paket C');
  const [genCount, setGenCount] = useState(1);
  const [copiedId, setCopiedId] = useState(null);

  const handleGenerateAccounts = () => {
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
    showToast(`Berhasil membuat ${genCount} akun baru untuk ${genLevel}!`);
  };

  const handleCopyAccount = (st) => {
    const text = `Akun LMS PKBM YBTI (${st.level})\nUsername: ${st.username}\nPassword: ${st.password}`;
    navigator.clipboard?.writeText(text);
    setCopiedId(st.id);
    showToast('Username & Password disalin ke clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // --- Video Management State (Dropdown + Paste URL) ---
  const [vidLevel, setVidLevel] = useState('Paket C');
  const [vidSubject, setVidSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [vidTitleChoice, setVidTitleChoice] = useState('Modul Pertemuan 1 - Pengantar Materi');
  const [vidUrl, setVidUrl] = useState('');

  useEffect(() => {
    setVidSubject(SUBJECTS_BY_LEVEL[vidLevel][0]);
  }, [vidLevel]);

  const handleAddVideo = (e) => {
    e.preventDefault();
    if (!vidUrl.trim()) return;
    const newVid = {
      id: `vid-${Date.now()}`,
      level: vidLevel,
      subject: vidSubject,
      title: `${vidSubject} — ${vidTitleChoice}`,
      url: vidUrl.trim(),
      durationEstimate: '15 Menit'
    };
    setVideos((prev) => [newVid, ...prev]);
    setVidUrl('');
    showToast('Video pembelajaran berhasil ditambahkan & diproteksi!');
  };

  // --- PDF Flipbook Management State (Dropdown + Paste URL / Upload) ---
  const [pdfLevel, setPdfLevel] = useState('Paket C');
  const [pdfSubject, setPdfSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [pdfModuleChoice, setPdfModuleChoice] = useState('e-Modul 1: Konsep Dasar & Pemahaman');
  const [pdfUrlInput, setPdfUrlInput] = useState('');

  useEffect(() => {
    setPdfSubject(SUBJECTS_BY_LEVEL[pdfLevel][0]);
  }, [pdfLevel]);

  const handleAddPdf = (e) => {
    e.preventDefault();
    const newPdf = {
      id: `pdf-${Date.now()}`,
      level: pdfLevel,
      subject: pdfSubject,
      title: `${pdfModuleChoice} (${pdfSubject})`,
      sourceUrl: pdfUrlInput || 'https://emodul.kemdikbud.go.id',
      pages: [
        {
          pageNumber: 1,
          heading: `${pdfSubject.toUpperCase()} — ${pdfModuleChoice.toUpperCase()}`,
          content: `Materi digital ini disusun untuk warga belajar ${pdfLevel} PKBM YBTI.\n\nSumber referensi terhubung: ${pdfUrlInput || 'e-Modul Kemendikbud Kesetaraan'}.\n\nBacalah setiap halaman secara saksama sebelum mengerjakan soal evaluasi.`,
          highlight: 'Mode Baca Flipbook Aktif • Durasi baca otomatis tercatat.'
        },
        {
          pageNumber: 2,
          heading: 'POIN UTAMA & PENERAPAN KOMPETENSI',
          content: '1. Memahami konsep inti sesuai capaian pembelajaran kesetaraan.\n2. Mampu menerapkan materi dalam pemecahan masalah sehari-hari.\n3. Menyelesaikan asesmen harian, akhir semester, dan akhir tahun.',
          highlight: 'PKBM YBTI — Cerdas, Mandiri, Berdaya Saing'
        }
      ]
    };
    setPdfs((prev) => [newPdf, ...prev]);
    setPdfUrlInput('');
    showToast('Modul PDF Flipbook berhasil dipublikasikan ke siswa!');
  };

  // --- Quiz Management State (3 Kategori + Paste Spreadsheet/JSON/Teks + Gambar) ---
  const [quizLevel, setQuizLevel] = useState('Paket C');
  const [quizSubject, setQuizSubject] = useState(SUBJECTS_BY_LEVEL['Paket C'][0]);
  const [quizCategory, setQuizCategory] = useState('Penilaian Harian (PH)');
  const [rawQuizPaste, setRawQuizPaste] = useState('');

  useEffect(() => {
    setQuizSubject(SUBJECTS_BY_LEVEL[quizLevel][0]);
  }, [quizLevel]);

  const handleParseAndSaveQuiz = (e) => {
    e.preventDefault();
    if (!rawQuizPaste.trim()) return;

    let parsedQuestions = [];
    const trimmed = rawQuizPaste.trim();

    try {
      // Cek format JSON
      if (trimmed.startsWith('[')) {
        const arr = JSON.parse(trimmed);
        parsedQuestions = arr.map((item, idx) => ({
          id: `q-${Date.now()}-${idx}`,
          question: item.question || item.soal || 'Pertanyaan',
          image: item.image || item.gambar || '',
          options: item.options || [item.a, item.b, item.c, item.d],
          correctIndex: Number(item.correctIndex ?? 0)
        }));
      } else {
        // Parse format Spreadsheet (TSV) atau Pipa (|)
        // Format baris: Pertanyaan | URL_Gambar_Opsional | OpsiA | OpsiB | OpsiC | OpsiD | Jawaban(A/B/C/D)
        const lines = trimmed.split('\n').filter((l) => l.trim());
        parsedQuestions = lines.map((line, idx) => {
          const cols = line.includes('\t') ? line.split('\t') : line.split('|');
          const clean = cols.map((c) => c.trim());
          const ansLetter = (clean[6] || 'A').toUpperCase();
          const ansMap = { A: 0, B: 1, C: 2, D: 3 };
          return {
            id: `q-${Date.now()}-${idx}`,
            question: clean[0] || `Soal ke-${idx + 1}`,
            image: clean[1] && clean[1] !== '-' ? clean[1] : '',
            options: [clean[2] || 'Opsi A', clean[3] || 'Opsi B', clean[4] || 'Opsi C', clean[5] || 'Opsi D'],
            correctIndex: ansMap[ansLetter] ?? 0
          };
        });
      }

      if (parsedQuestions.length === 0) throw new Error('Format kosong');

      const newQuiz = {
        id: `quiz-${Date.now()}`,
        level: quizLevel,
        subject: quizSubject,
        category: quizCategory,
        questions: parsedQuestions
      };

      setQuizzes((prev) => [newQuiz, ...prev]);
      setRawQuizPaste('');
      showToast(`Berhasil mengimpor ${parsedQuestions.length} soal (${quizCategory})!`);
    } catch (err) {
      showToast('Format paste belum sesuai contoh. Cek panduan format di bawah.', 'error');
    }
  };

  // --- Data Grafik Analitik Admin ---
  const chartVideoData = useMemo(() => {
    return logs.videoWatches.map((v) => ({
      name: v.subject.slice(0, 14),
      menit: Math.round(v.durationSeconds / 60),
      putaran: v.playCount
    }));
  }, [logs.videoWatches]);

  const chartLevelDistribution = useMemo(() => {
    const counts = { 'Paket A': 0, 'Paket B': 0, 'Paket C': 0 };
    students.forEach((s) => { if (counts[s.level] !== undefined) counts[s.level]++; });
    return [
      { name: 'Paket A', value: counts['Paket A'], color: '#f59e0b' },
      { name: 'Paket B', value: counts['Paket B'], color: '#06b6d4' },
      { name: 'Paket C', value: counts['Paket C'], color: '#8b5cf6' }
    ];
  }, [students]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Floating Instant Hover Preview Card untuk Berkas Siswa */}
      {hoverPreview && (
        <div
          style={{ left: hoverPreview.x, top: hoverPreview.y }}
          className="fixed z-[999] w-[340px] rounded-2xl bg-slate-900/95 backdrop-blur-xl border-2 border-cyan-400 p-3 shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_25px_rgba(34,211,238,0.4)] pointer-events-none transition-all duration-150"
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-cyan-300 mb-1.5">
            <span>{hoverPreview.title}</span>
            <span className="text-slate-400 truncate max-w-[140px]">{hoverPreview.studentName}</span>
          </div>
          <img
            src={hoverPreview.imageUrl}
            alt={hoverPreview.title}
            className="w-full h-48 object-cover rounded-xl border border-white/10 bg-slate-950"
          />
        </div>
      )}

      {/* Top Glass Header */}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-600 to-indigo-600 flex items-center justify-center shadow-[0_0_20px_rgba(192,38,211,0.5)]">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-extrabold text-base md:text-lg tracking-tight text-white">
              ADMIN COMMAND CENTER <span className="text-fuchsia-400">PKBM YBTI</span>
            </h1>
            <p className="text-[11px] text-slate-400">Sistem Manajemen Pembelajaran Kesetaraan Paket A, B & C</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowSupabaseModal(true)}
            className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{supabaseConfig.connected ? 'Supabase Cloud Aktif' : 'Serverless Local + Supabase Ready'}</span>
          </button>
          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" /> Keluar
          </button>
        </div>
      </header>

      {/* Zero-Typing Navigation Bar */}
      <nav className="bg-slate-900/50 border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {[
          { id: 'analytics', label: 'Analitik & Log Belajar', icon: BarChart2 },
          { id: 'students', label: 'Akun & Verifikasi Berkas', icon: Users },
          { id: 'videos', label: 'Video Pembelajaran', icon: Video },
          { id: 'pdfs', label: 'e-Modul Flipbook PDF', icon: BookOpen },
          { id: 'quizzes', label: 'Bank Soal (PH/ASAS/ASAT)', icon: Award },
          { id: 'sources', label: 'Rekomendasi Sumber Gratis', icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all ${
                active
                  ? 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-6">
        {/* TAB 1: ANALITIK & MONITORING AKTIVITAS SISWA */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/60 border border-indigo-500/30 shadow-lg">
                <div className="flex items-center justify-between text-indigo-400 mb-2">
                  <span className="text-xs font-bold uppercase">Total Warga Belajar</span>
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-3xl font-extrabold text-white">{students.length} Siswa</div>
                <p className="text-xs text-slate-400 mt-1">Paket A, B, dan C Aktif</p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-cyan-950/60 border border-cyan-500/30 shadow-lg">
                <div className="flex items-center justify-between text-cyan-400 mb-2">
                  <span className="text-xs font-bold uppercase">Total Durasi Tonton Video</span>
                  <Video className="w-5 h-5" />
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {Math.round(logs.videoWatches.reduce((a, b) => a + b.durationSeconds, 0) / 60)} Menit
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {logs.videoWatches.reduce((a, b) => a + b.playCount, 0)}x total pemutaran video
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-emerald-950/60 border border-emerald-500/30 shadow-lg">
                <div className="flex items-center justify-between text-emerald-400 mb-2">
                  <span className="text-xs font-bold uppercase">Total Durasi Baca e-Modul</span>
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {Math.round(logs.pdfReads.reduce((a, b) => a + b.durationSeconds, 0) / 60)} Menit
                </div>
                <p className="text-xs text-slate-400 mt-1">{logs.pdfReads.length} sesi baca Flipbook</p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-fuchsia-950/60 border border-fuchsia-500/30 shadow-lg">
                <div className="flex items-center justify-between text-fuchsia-400 mb-2">
                  <span className="text-xs font-bold uppercase">Kunjungan & Evaluasi</span>
                  <Activity className="w-5 h-5" />
                </div>
                <div className="text-3xl font-extrabold text-white">{logs.visits.length} Kunjungan</div>
                <p className="text-xs text-slate-400 mt-1">{logs.quizResults.length} hasil kuis tercatat</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                <h3 className="font-bold text-sm text-white mb-4 flex items-center gap-2">
                  <BarChart2 className="w-4 h-4 text-cyan-400" /> Statistik Durasi Menonton (Menit) & Frekuensi Putar per Mapel
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartVideoData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
                      <YAxis stroke="#94a3b8" fontSize={11} />
                      <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                      <Legend />
                      <Bar dataKey="menit" name="Durasi (Menit)" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="putaran" name="Jumlah Diputar (Kali)" fill="#e879f9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                <h3 className="font-bold text-sm text-white mb-4 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-fuchsia-400" /> Sebaran Jenjang Kesetaraan
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={chartLevelDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={48} outerRadius={80} paddingAngle={5}>
                        {chartLevelDistribution.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Detailed Logs: Video Watches & PDF Reads */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Log Menonton Video */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                <h3 className="font-bold text-sm text-cyan-300 mb-3 flex items-center gap-2">
                  <Video className="w-4 h-4" /> Detail Aktivitas Menonton Video Siswa
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase">
                      <tr>
                        <th className="p-2.5 rounded-l-lg">Siswa</th>
                        <th className="p-2.5">Mapel & Video</th>
                        <th className="p-2.5">Durasi</th>
                        <th className="p-2.5 rounded-r-lg text-center">Diputar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {logs.videoWatches.map((item) => (
                        <tr key={item.id} className="hover:bg-white/5">
                          <td className="p-2.5 font-semibold text-white">{item.studentName}</td>
                          <td className="p-2.5">
                            <div className="text-cyan-400 font-medium">{item.subject}</div>
                            <div className="text-slate-400 truncate max-w-[180px]">{item.title}</div>
                          </td>
                          <td className="p-2.5 font-mono text-emerald-300">{formatDuration(item.durationSeconds)}</td>
                          <td className="p-2.5 text-center">
                            <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 font-bold">
                              {item.playCount}x
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Log Membaca PDF Flipbook */}
              <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
                <h3 className="font-bold text-sm text-emerald-300 mb-3 flex items-center gap-2">
                  <BookOpen className="w-4 h-4" /> Detail Aktivitas Membaca Buku / PDF
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950 text-slate-400 uppercase">
                      <tr>
                        <th className="p-2.5 rounded-l-lg">Siswa</th>
                        <th className="p-2.5">Judul Modul PDF</th>
                        <th className="p-2.5 rounded-r-lg">Lama Baca</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {logs.pdfReads.map((item) => (
                        <tr key={item.id} className="hover:bg-white/5">
                          <td className="p-2.5 font-semibold text-white">{item.studentName}</td>
                          <td className="p-2.5">
                            <div className="text-indigo-400 font-medium">{item.subject}</div>
                            <div className="text-slate-300 truncate max-w-[210px]">{item.title}</div>
                          </td>
                          <td className="p-2.5 font-mono text-emerald-300">{formatDuration(item.durationSeconds)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Riwayat Kunjungan Web */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
              <h3 className="font-bold text-sm text-indigo-300 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Log Riwayat Kunjungan Web Terkini
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {logs.visits.slice(0, 8).map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white truncate">{v.studentName}</span>
                      <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px]">{v.level}</span>
                    </div>
                    <p className="text-slate-400 truncate">{v.activity}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-1">{v.timestamp}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANAJEMEN AKUN OTOMATIS & VERIFIKASI BERKAS (HOVER PREVIEW) */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            {/* Generator Akun Zero-Typing */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/50 to-slate-900 border border-indigo-500/40 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400" /> Generator Akun Siswa Otomatis (Tanpa Ketik)
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Pilih jenjang kesetaraan dan jumlah akun, sistem langsung membuat username & password unik.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={genLevel}
                  onChange={(e) => setGenLevel(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-cyan-300 focus:outline-none"
                >
                  <option value="Paket A">Jenjang: Paket A (Setara SD)</option>
                  <option value="Paket B">Jenjang: Paket B (Setara SMP)</option>
                  <option value="Paket C">Jenjang: Paket C (Setara SMA)</option>
                </select>

                <select
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white focus:outline-none"
                >
                  <option value={1}>Buat 1 Akun</option>
                  <option value={5}>Buat 5 Akun Sekaligus</option>
                  <option value={10}>Buat 10 Akun Sekaligus</option>
                </select>

                <button
                  onClick={handleGenerateAccounts}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:brightness-110 transition"
                >
                  <Plus className="w-4 h-4" /> Generate Akun Otomatis
                </button>
              </div>
            </div>

            {/* Tabel Data Siswa & Hover Preview Berkas */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="font-bold text-base text-white">Daftar Warga Belajar & Verifikasi Berkas Pendaftaran</h3>
                  <p className="text-xs text-cyan-400 mt-0.5">
                    💡 Arahkan kursor (hover) ke badge berkas (Foto, KTP, KK, Akte, Ijazah) untuk melihat preview dokumen secara instan tanpa klik!
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-300 uppercase">
                    <tr>
                      <th className="p-3 rounded-l-xl">Akun & Jenjang</th>
                      <th className="p-3">Biodata Utama</th>
                      <th className="p-3">TTL & Umur</th>
                      <th className="p-3">Domisili & Kelulusan</th>
                      <th className="p-3 rounded-r-xl">Berkas (Arahkan Kursor untuk Preview)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {students.map((st) => {
                      const p = st.profile;
                      const docs = [
                        { label: 'Pas Foto', url: p.pasFoto },
                        { label: 'KTP', url: p.berkasKtp },
                        { label: 'KK*', url: p.berkasKk },
                        { label: 'Akte', url: p.berkasAkte, note: p.alasanTanpaAkte },
                        { label: 'Ijazah SD', url: p.berkasIjazahSd },
                        { label: 'Ijazah SMP', url: p.berkasIjazahSmp }
                      ];

                      return (
                        <tr key={st.id} className="hover:bg-white/[0.03] transition">
                          <td className="p-3 align-top">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={p.pasFoto || createAvatarPlaceholder('YB')}
                                alt="Avatar"
                                onMouseEnter={(e) => handleDocMouseEnter(e, 'Pas Foto Siswa', p.pasFoto, p.namaLengkap || st.username)}
                                onMouseLeave={() => setHoverPreview(null)}
                                className="w-10 h-10 rounded-xl object-cover border border-cyan-500/40 cursor-zoom-in"
                              />
                              <div>
                                <span className="px-2 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 font-bold text-[10px]">
                                  {st.level}
                                </span>
                                <div className="font-mono font-bold text-white mt-1">{st.username}</div>
                                <div className="font-mono text-slate-400">Pass: {st.password}</div>
                                <button
                                  onClick={() => handleCopyAccount(st)}
                                  className="mt-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-cyan-600 text-[10px] text-cyan-300 hover:text-white flex items-center gap-1 transition"
                                >
                                  {copiedId === st.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                  Salin Akun
                                </button>
                              </div>
                            </div>
                          </td>

                          <td className="p-3 align-top space-y-1">
                            <div className="font-bold text-white text-sm">{p.namaLengkap || <span className="italic text-amber-400">Belum dilengkapi siswa</span>}</div>
                            <div className="text-slate-400">NIK: <span className="text-slate-200 font-mono">{p.nik || '-'}</span></div>
                            <div className="text-slate-400">Gender: <span className="text-slate-200">{p.gender || '-'}</span></div>
                            <div className="text-slate-400">Ibu Kandung: <span className="text-slate-200">{p.namaIbu || '-'}</span></div>
                          </td>

                          <td className="p-3 align-top space-y-1">
                            <div className="text-slate-200">{p.tempatLahir || '-'}, {p.tanggalLahir || '-'}</div>
                            {p.umur && (
                              <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-semibold">
                                {p.umur}
                              </span>
                            )}
                          </td>

                          <td className="p-3 align-top space-y-1 max-w-[220px]">
                            <div className="text-slate-300">
                              {p.domisili?.desa ? `No.${p.domisili.noRumah} RT ${p.domisili.rtRw}, ${p.domisili.desa}, Kec. ${p.domisili.kecamatan}, ${p.domisili.kotaKab}` : (p.alamatKtp || '-')}
                            </div>
                            {st.level !== 'Paket A' && (
                              <div className="text-[11px] text-cyan-300">Lulus SD: {p.tahunLulusSd || 'Belum diisi'}</div>
                            )}
                            {st.level === 'Paket C' && (
                              <div className="text-[11px] text-fuchsia-300">Lulus SMP: {p.tahunLulusSmp || 'Belum diisi'}</div>
                            )}
                          </td>

                          <td className="p-3 align-top">
                            <div className="flex flex-wrap gap-1.5 max-w-[250px]">
                              {docs.map((d) => (
                                <div key={d.label} className="relative">
                                  {d.url ? (
                                    <span
                                      onMouseEnter={(e) => handleDocMouseEnter(e, `Berkas ${d.label}`, d.url, p.namaLengkap || st.username)}
                                      onMouseLeave={() => setHoverPreview(null)}
                                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-semibold cursor-zoom-in inline-flex items-center gap-1 hover:bg-emerald-500 hover:text-slate-950 transition"
                                    >
                                      <Eye className="w-3 h-3" /> {d.label}
                                    </span>
                                  ) : (
                                    <span
                                      title={d.note || 'Belum diunggah'}
                                      className="px-2 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-500 inline-flex items-center gap-1"
                                    >
                                      {d.label}: Kosong
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                            {p.alasanTanpaAkte && (
                              <div className="mt-1.5 text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/30 px-2 py-1 rounded">
                                Alasan tanpa akte: {p.alasanTanpaAkte}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MANAJEMEN VIDEO PEMBELAJARAN (ZERO-TYPING DROPDOWN + PASTE URL + PREVIEW) */}
        {activeTab === 'videos' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/85 border border-cyan-500/30 space-y-4 h-fit">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" /> Tambah Video Pembelajaran Terproteksi
              </h3>
              <p className="text-xs text-slate-400">
                Pilih jenjang, mapel, dan topik modul lewat pilihan, lalu tempel (paste) link video YouTube atau MP4.
              </p>

              <form onSubmit={handleAddVideo} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">1. Pilih Jenjang Kesetaraan</label>
                  <select
                    value={vidLevel}
                    onChange={(e) => setVidLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-white"
                  >
                    <option value="Paket A">Paket A (Setara SD)</option>
                    <option value="Paket B">Paket B (Setara SMP)</option>
                    <option value="Paket C">Paket C (Setara SMA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">2. Pilih Mata Pelajaran</label>
                  <select
                    value={vidSubject}
                    onChange={(e) => setVidSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-cyan-300"
                  >
                    {SUBJECTS_BY_LEVEL[vidLevel].map((subj) => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">3. Pilih Sesi / Topik Pertemuan</label>
                  <select
                    value={vidTitleChoice}
                    onChange={(e) => setVidTitleChoice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="Modul Pertemuan 1 - Pengantar Materi">Modul Pertemuan 1 - Pengantar Materi</option>
                    <option value="Modul Pertemuan 2 - Pendalaman Konsep">Modul Pertemuan 2 - Pendalaman Konsep</option>
                    <option value="Modul Pertemuan 3 - Studi Kasus & Pembahasan">Modul Pertemuan 3 - Studi Kasus & Pembahasan</option>
                    <option value="Persiapan Asesmen Sumatif">Persiapan Asesmen Sumatif</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">4. Paste Link Video (YouTube / MP4)</label>
                  <input
                    type="url"
                    required
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="Tempel (Ctrl+V) link video di sini..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>

                {vidUrl && (
                  <div className="pt-2">
                    <p className="text-[11px] font-bold text-emerald-400 mb-1.5">Live Preview Otomatis:</p>
                    <ProtectedVideoPlayer
                      video={{ id: 'preview', url: vidUrl, durationEstimate: 'Preview Mode' }}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                >
                  Simpan & Publikasikan ke Siswa
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-bold text-base text-white">Daftar Video Aktif di Ruang Belajar ({videos.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {videos.map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[11px] font-bold">
                          {v.level} • {v.subject}
                        </span>
                        <button
                          onClick={() => setVideos((prev) => prev.filter((item) => item.id !== v.id))}
                          className="text-slate-500 hover:text-rose-400"
                          title="Hapus Video"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-sm text-white">{v.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                        <Lock className="w-3 h-3 text-emerald-400" /> Link sumber disembunyikan dari siswa
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MANAJEMEN MATERI PDF (INTERACTIVE FLIPBOOK) */}
        {activeTab === 'pdfs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/85 border border-indigo-500/30 space-y-4 h-fit">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Tambah e-Modul PDF (Tampilan Flipbook)
              </h3>
              <p className="text-xs text-slate-400">
                Di halaman siswa, PDF akan dirender menjadi buku digital interaktif yang bisa dibalik halamannya tanpa keluar aplikasi.
              </p>

              <form onSubmit={handleAddPdf} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">1. Pilih Jenjang</label>
                  <select
                    value={pdfLevel}
                    onChange={(e) => setPdfLevel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-white"
                  >
                    <option value="Paket A">Paket A (Setara SD)</option>
                    <option value="Paket B">Paket B (Setara SMP)</option>
                    <option value="Paket C">Paket C (Setara SMA)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">2. Pilih Mata Pelajaran</label>
                  <select
                    value={pdfSubject}
                    onChange={(e) => setPdfSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-semibold text-indigo-300"
                  >
                    {SUBJECTS_BY_LEVEL[pdfLevel].map((subj) => (
                      <option key={subj} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">3. Pilih Jenis Modul</label>
                  <select
                    value={pdfModuleChoice}
                    onChange={(e) => setPdfModuleChoice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="e-Modul 1: Konsep Dasar & Pemahaman">e-Modul 1: Konsep Dasar & Pemahaman</option>
                    <option value="e-Modul 2: Pendalaman & Aplikasi">e-Modul 2: Pendalaman & Aplikasi</option>
                    <option value="e-Modul 3: Rangkuman Semester">e-Modul 3: Rangkuman Semester</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">4. Paste Link PDF e-Modul / Google Drive</label>
                  <input
                    type="url"
                    required
                    value={pdfUrlInput}
                    onChange={(e) => setPdfUrlInput(e.target.value)}
                    placeholder="Paste link PDF dari emodul.kemdikbud.go.id..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                >
                  Konversi ke Flipbook & Publikasikan
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <h3 className="font-bold text-base text-white">Daftar e-Modul Flipbook Aktif ({pdfs.length})</h3>
              <div className="space-y-3">
                {pdfs.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between gap-4">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold">
                        {p.level} • {p.subject}
                      </span>
                      <h4 className="font-bold text-sm text-white mt-1.5">{p.title}</h4>
                      <p className="text-xs text-slate-400 mt-0.5">{p.pages.length} Halaman Digital Interaktif</p>
                    </div>
                    <button
                      onClick={() => setPdfs((prev) => prev.filter((item) => item.id !== p.id))}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: BANK SOAL ONLINE (PH, ASAS, ASAT + MULTI-FORMAT PASTE + GAMBAR) */}
        {activeTab === 'quizzes' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30 space-y-4">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-fuchsia-400" /> Tambah Paket Soal (Copy-Paste Spreadsheet / JSON)
              </h3>

              <form onSubmit={handleParseAndSaveQuiz} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Jenjang</label>
                    <select
                      value={quizLevel}
                      onChange={(e) => setQuizLevel(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white"
                    >
                      <option value="Paket A">Paket A</option>
                      <option value="Paket B">Paket B</option>
                      <option value="Paket C">Paket C</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Mata Pelajaran</label>
                    <select
                      value={quizSubject}
                      onChange={(e) => setQuizSubject(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-cyan-300"
                    >
                      {SUBJECTS_BY_LEVEL[quizLevel].map((subj) => (
                        <option key={subj} value={subj}>{subj}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-400 mb-1">Kategori Ujian</label>
                    <select
                      value={quizCategory}
                      onChange={(e) => setQuizCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-fuchsia-300"
                    >
                      <option value="Penilaian Harian (PH)">Penilaian Harian (PH)</option>
                      <option value="Asesmen Sumatif Akhir Semester (ASAS)">Asesmen Sumatif Akhir Semester (ASAS)</option>
                      <option value="Asesmen Sumatif Akhir Tahun (ASAT)">Asesmen Sumatif Akhir Tahun (ASAT)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-slate-300">
                      Tempel (Paste) Soal dari Excel / Google Sheets / JSON:
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setRawQuizPaste(
                          `Perhatikan gambar bangun ruang berikut. Berapa jumlah rusuk kubus? | https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Hexahedron.svg/240px-Hexahedron.svg.png | 6 rusuk | 8 rusuk | 12 rusuk | 16 rusuk | C\nIbukota Provinsi Jawa Barat adalah... | - | Bogor | Bandung | Bekasi | Cirebon | B`
                        )
                      }
                      className="text-[11px] text-cyan-400 hover:underline font-semibold"
                    >
                      + Isi Contoh Format Bergambar
                    </button>
                  </div>
                  <textarea
                    rows={6}
                    required
                    value={rawQuizPaste}
                    onChange={(e) => setRawQuizPaste(e.target.value)}
                    placeholder="Format per baris (pisahkan dengan TAB dari Excel atau tanda | ):&#10;Pertanyaan | URL_Gambar_Atau_Strip(-) | Opsi A | Opsi B | Opsi C | Opsi D | Kunci(A/B/C/D)"
                    className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 focus:border-fuchsia-400 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">
                    Mendukung copy-paste langsung 7 kolom dari Spreadsheet (Soal, Link Gambar, Opsi A-D, Kunci) maupun format JSON array.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-sm shadow-lg hover:brightness-110 transition"
                >
                  Proses & Simpan Paket Soal
                </button>
              </form>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-bold text-base text-white">Bank Soal Aktif ({quizzes.length} Paket Ujian)</h3>
              <div className="space-y-3">
                {quizzes.map((qz) => (
                  <div key={qz.id} className="p-4 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold">
                          {qz.level} • {qz.subject}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-bold">
                          {qz.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2">
                        Jumlah Butir Soal: <strong>{qz.questions.length} Soal</strong>{' '}
                        {qz.questions.some((q) => q.image) && (
                          <span className="ml-2 text-emerald-400 inline-flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5" /> Termasuk Soal Bergambar
                          </span>
                        )}
                      </p>
                    </div>
                    <button
                      onClick={() => setQuizzes((prev) => prev.filter((item) => item.id !== qz.id))}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: REKOMENDASI SUMBER KONTEN GRATIS KEMENDIKBUD */}
        {activeTab === 'sources' && (
          <div className="p-6 rounded-2xl bg-slate-900/85 border border-cyan-500/30 space-y-5">
            <div>
              <h3 className="font-bold text-lg text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" /> Direktori Sumber Materi Gratis Pendidikan Kesetaraan (Paket A, B & C)
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Anda tidak perlu membuat modul PDF atau video dari nol. Gunakan tautan resmi pemerintah berikut untuk di-copy dan ditempelkan ke menu Video & Flipbook PDF:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  title: 'e-Modul Kesetaraan Kemendikbudristek (Paket A, B, C)',
                  desc: 'Portal resmi modul digital PDF gratis seluruh mata pelajaran Kejar Paket A, B, dan C kurikulum merdeka & K13.',
                  url: 'https://emodul.kemdikbud.go.id',
                  tag: 'PDF e-Modul Gratis'
                },
                {
                  title: 'Rumah Belajar Kemendikbud (Sumber Belajar Video)',
                  desc: 'Ribuan video pembelajaran interaktif resmi terkurasi untuk jenjang SD/Paket A, SMP/Paket B, dan SMA/Paket C.',
                  url: 'https://belajar.kemdikbud.go.id',
                  tag: 'Video Pembelajaran Gratis'
                },
                {
                  title: 'Platform Merdeka Mengajar / Perangkat Ajar',
                  desc: 'Kumpulan modul ajar, bahan bacaan siswa, dan soal asesmen formatif/sumatif siap pakai.',
                  url: 'https://guru.kemdikbud.go.id',
                  tag: 'Bank Soal & Modul'
                },
                {
                  title: 'TV Edukasi & YouTube Pendidikan Kesetaraan',
                  desc: 'Kanal video pembelajaran audio-visual resmi Kementerian Pendidikan untuk disematkan di player terproteksi.',
                  url: 'https://tve.kemdikbud.go.id',
                  tag: 'Streaming Edukasi'
                }
              ].map((src, i) => (
                <div key={i} className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 flex flex-col justify-between gap-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                      {src.tag}
                    </span>
                    <h4 className="font-bold text-sm text-white mt-2">{src.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{src.desc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <span className="text-xs font-mono text-indigo-300 truncate">{src.url}</span>
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(src.url);
                        showToast(`Link ${src.url} berhasil disalin!`);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1"
                    >
                      <Copy className="w-3.5 h-3.5" /> Salin Link
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modal Konfigurasi Supabase Cloud (Opsional) */}
      {showSupabaseModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-slate-900 border border-emerald-500/40 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" /> Koneksi Supabase Cloud (Gratis)
              </h3>
              <button onClick={() => setShowSupabaseModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Secara default aplikasi berjalan 100% instan dengan penyimpanan lokal persisten. Masukkan kredensial proyek <strong>Supabase</strong> Anda di bawah ini jika ingin menyinkronkan ke PostgreSQL & Storage Cloud:
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Supabase Project URL</label>
                <input
                  type="url"
                  value={supabaseConfig.url}
                  onChange={(e) => setSupabaseConfig({ ...supabaseConfig, url: e.target.value })}
                  placeholder="https://xxxxx.supabase.co"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Supabase Anon Public Key</label>
                <input
                  type="password"
                  value={supabaseConfig.anonKey}
                  onChange={(e) => setSupabaseConfig({ ...supabaseConfig, anonKey: e.target.value })}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowSupabaseModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setSupabaseConfig({ ...supabaseConfig, connected: Boolean(supabaseConfig.url && supabaseConfig.anonKey) });
                  setShowSupabaseModal(false);
                  showToast('Konfigurasi Supabase disimpan!');
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-xs font-bold text-white"
              >
                Simpan Konfigurasi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// DASHBOARD SISWA (RUANG BELAJAR, FLIPBOOK, KUIS, LAPORAN, PROFIL & BERKAS)
// ============================================================================
function StudentDashboard({
  student, updateStudent, videos, pdfs, quizzes, logs, setLogs, remainingIdleSec, onLogout, showToast
}) {
  const [activeTab, setActiveTab] = useState('learn'); // 'learn' | 'report' | 'profile'
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [activeVideo, setActiveVideo] = useState(null);
  const [activePdf, setActivePdf] = useState(null);
  const [activeQuiz, setActiveQuiz] = useState(null);

  // Filter materi sesuai jenjang siswa (Paket A / B / C)
  const levelSubjects = SUBJECTS_BY_LEVEL[student.level] || [];
  const levelVideos = videos.filter(
    (v) => v.level === student.level && (selectedSubject === 'ALL' || v.subject === selectedSubject)
  );
  const levelPdfs = pdfs.filter(
    (p) => p.level === student.level && (selectedSubject === 'ALL' || p.subject === selectedSubject)
  );
  const levelQuizzes = quizzes.filter(
    (q) => q.level === student.level && (selectedSubject === 'ALL' || q.subject === selectedSubject)
  );

  // Real-time Video Watch Tracker Callback
  const handleTickVideo = (video) => {
    if (!video || video.id === 'preview') return;
    setLogs((prev) => {
      const idx = prev.videoWatches.findIndex((item) => item.studentId === student.id && item.videoId === video.id);
      const updated = [...prev.videoWatches];
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], durationSeconds: updated[idx].durationSeconds + 1 };
      } else {
        updated.unshift({
          id: `vw-${Date.now()}`,
          studentId: student.id,
          studentName: student.profile.namaLengkap || student.username,
          videoId: video.id,
          title: video.title,
          subject: video.subject,
          durationSeconds: 1,
          playCount: 1,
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
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], playCount: updated[idx].playCount + 1 };
      } else {
        updated.unshift({
          id: `vw-${Date.now()}`,
          studentId: student.id,
          studentName: student.profile.namaLengkap || student.username,
          videoId: video.id,
          title: video.title,
          subject: video.subject,
          durationSeconds: 0,
          playCount: 1,
          lastWatched: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
      }
      return { ...prev, videoWatches: updated };
    });
  };

  // Real-time PDF Read Tracker Callback
  const handleTickPdf = (pdf) => {
    if (!pdf) return;
    setLogs((prev) => {
      const idx = prev.pdfReads.findIndex((item) => item.studentId === student.id && item.pdfId === pdf.id);
      const updated = [...prev.pdfReads];
      if (idx >= 0) {
        updated[idx] = { ...updated[idx], durationSeconds: updated[idx].durationSeconds + 1 };
      } else {
        updated.unshift({
          id: `pr-${Date.now()}`,
          studentId: student.id,
          studentName: student.profile.namaLengkap || student.username,
          pdfId: pdf.id,
          title: pdf.title,
          subject: pdf.subject,
          durationSeconds: 1,
          lastRead: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
      }
      return { ...prev, pdfReads: updated };
    });
  };

  // Statistik Pribadi Siswa
  const myVideos = logs.videoWatches.filter((v) => v.studentId === student.id);
  const myPdfs = logs.pdfReads.filter((p) => p.studentId === student.id);
  const myQuizzes = logs.quizResults.filter((q) => q.studentId === student.id);
  const myVisits = logs.visits.filter((v) => v.studentId === student.id);

  // Format sisa waktu idle 3 jam
  const idleHours = Math.floor(remainingIdleSec / 3600);
  const idleMins = Math.floor((remainingIdleSec % 3600) / 60);

  return (
    <div className="flex-1 flex flex-col">
      {/* Header Siswa dengan Pas Foto Otomatis & Sesi Countdown */}
      <header className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-xl border-b border-white/10 px-4 md:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="relative">
            <img
              src={student.profile.pasFoto || createAvatarPlaceholder('YB')}
              alt="Pas Foto Siswa"
              className="w-11 h-11 rounded-2xl object-cover border-2 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.45)]"
            />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm md:text-base text-white">
                {student.profile.namaLengkap || student.username}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-indigo-500/20 border border-cyan-400/40 text-cyan-300 text-[11px] font-bold">
                {student.level}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">PKBM YBTI • Warga Belajar Aktif</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Batas Idle: {idleHours}j {idleMins}m</span>
          </div>
          <button
            onClick={onLogout}
            className="px-3.5 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 text-xs font-bold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      {/* Navigation Tabs Siswa */}
      <nav className="bg-slate-900/50 border-b border-white/10 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
        {[
          { id: 'learn', label: 'Ruang Belajar (Video, Flipbook & Kuis)', icon: BookOpen },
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
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]'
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
        {/* TAB 1: RUANG BELAJAR TERPADU */}
        {activeTab === 'learn' && (
          <div className="space-y-6">
            {/* Filter Mata Pelajaran */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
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
                      ? 'bg-indigo-500/20 border-indigo-400 text-indigo-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>

            {/* Active Player / Reader / Quiz Modal Area */}
            {activeVideo && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-cyan-300">Sedang Menonton: {activeVideo.title}</h3>
                  <button
                    onClick={() => setActiveVideo(null)}
                    className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Tutup Pemutar
                  </button>
                </div>
                <ProtectedVideoPlayer
                  video={activeVideo}
                  onTickSecond={handleTickVideo}
                  onIncrementPlay={handleIncrementVideoPlay}
                />
              </div>
            )}

            {activePdf && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-400 font-semibold">● Waktu baca otomatis tercatat di laporan</span>
                  <button
                    onClick={() => setActivePdf(null)}
                    className="px-3 py-1 rounded-lg bg-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-1"
                  >
                    <X className="w-3.5 h-3.5" /> Tutup Flipbook
                  </button>
                </div>
                <InteractiveFlipbook pdf={activePdf} onTickSecond={handleTickPdf} />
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
                        id: `qr-${Date.now()}`,
                        studentId: student.id,
                        studentName: student.profile.namaLengkap || student.username,
                        quizId: activeQuiz.id,
                        subject: activeQuiz.subject,
                        category: activeQuiz.category,
                        score,
                        date: new Date().toISOString().slice(0, 16).replace('T', ' ')
                      },
                      ...prev.quizResults
                    ]
                  }));
                  showToast(`Ujian selesai! Nilai Anda: ${score}`);
                }}
              />
            )}

            {/* Section 1: Video Pembelajaran */}
            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-cyan-400" /> Video Pembelajaran ({levelVideos.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelVideos.map((v) => {
                  const stat = myVideos.find((item) => item.videoId === v.id);
                  return (
                    <div
                      key={v.id}
                      onClick={() => { setActiveVideo(v); setActivePdf(null); setActiveQuiz(null); }}
                      className="group cursor-pointer rounded-2xl bg-slate-900/80 border border-white/10 hover:border-cyan-400/60 p-4 transition-all hover:-translate-y-1 shadow-lg"
                    >
                      <div className="aspect-video rounded-xl bg-gradient-to-br from-slate-800 to-indigo-950 mb-3 flex items-center justify-center relative overflow-hidden">
                        <div className="w-12 h-12 rounded-full bg-cyan-500/90 text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.7)] group-hover:scale-110 transition">
                          <Play className="w-6 h-6 fill-current ml-0.5" />
                        </div>
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-[10px] font-mono text-slate-200">
                          {v.durationEstimate}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-cyan-400">{v.subject}</span>
                      <h4 className="font-bold text-sm text-white mt-0.5 line-clamp-2">{v.title}</h4>
                      <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{stat ? `Ditonton ${stat.playCount}x (${formatDuration(stat.durationSeconds)})` : 'Belum ditonton'}</span>
                        <span className="text-cyan-300 font-semibold">Tonton →</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 2: e-Modul PDF Flipbook */}
            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-400" /> Materi Buku Digital Flipbook ({levelPdfs.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelPdfs.map((p) => {
                  const stat = myPdfs.find((item) => item.pdfId === p.id);
                  return (
                    <div
                      key={p.id}
                      onClick={() => { setActivePdf(p); setActiveVideo(null); setActiveQuiz(null); }}
                      className="group cursor-pointer rounded-2xl bg-slate-900/80 border border-white/10 hover:border-indigo-400/60 p-5 transition-all hover:-translate-y-1 shadow-lg flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[11px] font-bold">
                            {p.subject}
                          </span>
                          <span className="text-[11px] text-slate-400">{p.pages.length} Hal</span>
                        </div>
                        <h4 className="font-bold text-sm text-white mt-1">{p.title}</h4>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
                        <span className="text-slate-400">
                          {stat ? `Dibaca: ${formatDuration(stat.durationSeconds)}` : 'Belum dibaca'}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold group-hover:bg-indigo-500">
                          Buka Flipbook
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Section 3: Evaluasi & Kuis Online (PH, ASAS, ASAT) */}
            <section className="space-y-3">
              <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-fuchsia-400" /> Evaluasi & Asesmen Online ({levelQuizzes.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {levelQuizzes.map((qz) => {
                  const bestResult = myQuizzes.find((r) => r.quizId === qz.id);
                  return (
                    <div
                      key={qz.id}
                      className="rounded-2xl bg-slate-900/80 border border-white/10 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-bold">
                          {qz.category}
                        </span>
                        <h4 className="font-bold text-sm text-white mt-2">{qz.subject}</h4>
                        <p className="text-xs text-slate-400 mt-1">{qz.questions.length} Butir Soal Pilihan Ganda</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-slate-800">
                        {bestResult ? (
                          <span className="text-xs font-bold text-emerald-400">Nilai Terakhir: {bestResult.score}</span>
                        ) : (
                          <span className="text-xs text-slate-500">Belum dikerjakan</span>
                        )}
                        <button
                          onClick={() => { setActiveQuiz(qz); setActiveVideo(null); setActivePdf(null); }}
                          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white text-xs font-bold hover:brightness-110 transition"
                        >
                          Kerjakan Soal
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: LAPORAN HASIL BELAJAR PRIBADI SISWA */}
        {activeTab === 'report' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-slate-900/85 border border-cyan-500/30">
                <p className="text-xs text-slate-400">Total Waktu Menonton Video</p>
                <p className="text-2xl font-extrabold text-cyan-400 mt-1">
                  {formatDuration(myVideos.reduce((a, b) => a + b.durationSeconds, 0))}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/85 border border-indigo-500/30">
                <p className="text-xs text-slate-400">Total Waktu Membaca Modul PDF</p>
                <p className="text-2xl font-extrabold text-indigo-400 mt-1">
                  {formatDuration(myPdfs.reduce((a, b) => a + b.durationSeconds, 0))}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/85 border border-fuchsia-500/30">
                <p className="text-xs text-slate-400">Rata-rata Nilai Ujian</p>
                <p className="text-2xl font-extrabold text-fuchsia-400 mt-1">
                  {myQuizzes.length ? Math.round(myQuizzes.reduce((a, b) => a + b.score, 0) / myQuizzes.length) : 0}
                </p>
              </div>
              <div className="p-5 rounded-2xl bg-slate-900/85 border border-emerald-500/30">
                <p className="text-xs text-slate-400">Total Kehadiran / Kunjungan</p>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1">{myVisits.length} Kali</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                <h3 className="font-bold text-sm text-white">Riwayat Video yang Ditonton</h3>
                {myVideos.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada aktivitas menonton video.</p>
                ) : (
                  myVideos.map((v) => (
                    <div key={v.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-cyan-300">{v.subject}</p>
                        <p className="text-slate-300">{v.title}</p>
                      </div>
                      <div className="text-right font-mono">
                        <p className="text-emerald-400">{formatDuration(v.durationSeconds)}</p>
                        <p className="text-slate-400">Diputar {v.playCount}x</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/85 border border-white/10 space-y-3">
                <h3 className="font-bold text-sm text-white">Riwayat Nilai PH, ASAS & ASAT</h3>
                {myQuizzes.length === 0 ? (
                  <p className="text-xs text-slate-400">Belum ada hasil evaluasi yang dikerjakan.</p>
                ) : (
                  myQuizzes.map((q) => (
                    <div key={q.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-fuchsia-300">{q.category}</p>
                        <p className="text-slate-300">{q.subject}</p>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-sm">
                        {q.score}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROFIL SISWA, BIODATA LENGKAP & UPLOAD BERKAS SESUAI JENJANG */}
        {activeTab === 'profile' && (
          <StudentProfileForm student={student} updateStudent={updateStudent} showToast={showToast} />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// KOMPONEN KUIS INTERAKTIF SISWA (MENDUKUNG GAMBAR SOAL)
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
        <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {submittedScore !== null ? (
        <div className="text-center py-8 space-y-3">
          <Award className="w-16 h-16 text-emerald-400 mx-auto animate-bounce" />
          <h4 className="text-2xl font-extrabold text-white">Nilai Anda: {submittedScore} / 100</h4>
          <p className="text-xs text-slate-400">Hasil ujian telah otomatis tersimpan ke Dashboard Admin dan Laporan Belajar Anda.</p>
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold"
          >
            Kembali ke Ruang Belajar
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {quiz.questions.map((q, idx) => (
            <div key={q.id} className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-3">
              <p className="text-sm font-semibold text-white">
                {idx + 1}. {q.question}
              </p>
              {q.image && (
                <img
                  src={q.image}
                  alt={`Gambar Soal ${idx + 1}`}
                  className="max-h-52 rounded-xl border border-slate-700 object-contain bg-slate-900 p-2"
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[idx] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers({ ...answers, [idx]: optIdx })}
                      className={`p-3 rounded-xl text-left text-xs font-medium border transition ${
                        selected
                          ? 'bg-fuchsia-600/25 border-fuchsia-400 text-white font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span className="font-bold mr-2 text-fuchsia-400">{String.fromCharCode(65 + optIdx)}.</span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="flex justify-end">
            <button
              onClick={handleFinish}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 text-white font-bold text-sm shadow-lg hover:brightness-110"
            >
              Kumpulkan Jawaban & Lihat Nilai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN FORM PROFIL & PEMBERKASAN LENGKAP SISWA (VALIDASI PER JENJANG)
// ============================================================================
function StudentProfileForm({ student, updateStudent, showToast }) {
  const [form, setForm] = useState(student.profile);
  const isPaketBOrC = student.level === 'Paket B' || student.level === 'Paket C';
  const isPaketC = student.level === 'Paket C';

  // Hitung umur otomatis setiap tanggal lahir berubah
  const handleBirthDateChange = (val) => {
    const computedAge = calculateExactAge(val);
    setForm((prev) => ({ ...prev, tanggalLahir: val, umur: computedAge }));
  };

  // Konversi upload file gambar/PDF ke DataURL & langsung update avatar jika Pas Foto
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
          showToast('Pas foto berhasil diperbarui & otomatis terpasang di profil!');
        } else {
          showToast(`Berkas berhasil diunggah!`);
        }
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!form.berkasKk) {
      showToast('Kartu Keluarga (KK) wajib diunggah!', 'error');
      return;
    }
    if (!form.berkasAkte && !form.alasanTanpaAkte.trim()) {
      showToast('Jika Akte Kelahiran tidak diunggah, wajib menuliskan alasannya!', 'error');
      return;
    }
    if (isPaketBOrC && !form.berkasIjazahSd) {
      showToast(`Ijazah SD/Sederajat wajib diunggah untuk peserta ${student.level}!`, 'error');
      return;
    }
    if (isPaketC && !form.berkasIjazahSmp) {
      showToast('Ijazah SMP/Sederajat wajib diunggah untuk peserta Paket C!', 'error');
      return;
    }

    updateStudent({ ...student, profile: form });
    showToast('Biodata & Berkas Pendaftaran berhasil disimpan ke database!');
  };

  return (
    <form onSubmit={handleSaveProfile} className="space-y-6">
      {/* Header Kartu Pas Foto Otomatis */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-cyan-500/30 flex flex-wrap items-center gap-6">
        <img
          src={form.pasFoto || createAvatarPlaceholder('YB')}
          alt="Pas Foto"
          className="w-24 h-28 rounded-2xl object-cover border-2 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.35)]"
        />
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold">
            Jenjang Terdaftar: {student.level}
          </span>
          <h3 className="text-lg font-extrabold text-white">Pas Foto Resmi Warga Belajar</h3>
          <p className="text-xs text-slate-300 max-w-lg">
            Unggah pas foto terbaru Anda. Foto akan otomatis langsung terpasang sebagai foto profil di header dashboard saat sesi aktif.
          </p>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer transition">
            <Upload className="w-4 h-4" /> Pilih & Upload Pas Foto
            <input type="file" accept="image/*" onChange={(e) => handleFileUpload('pasFoto', e)} className="hidden" />
          </label>
        </div>
      </div>

      {/* Bagian A: Data Identitas Kependudukan */}
      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-cyan-300 border-b border-slate-800 pb-2">
          A. Biodata Pribadi (Sesuai KTP & Kartu Keluarga)
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Lengkap * (Sesuai KK & KTP)</label>
            <input
              type="text"
              required
              value={form.namaLengkap}
              onChange={(e) => setForm({ ...form, namaLengkap: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Gender / Jenis Kelamin *</label>
            <select
              required
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            >
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">NIK * (16 Digit Sesuai KTP & KK)</label>
            <input
              type="text"
              required
              maxLength={16}
              value={form.nik}
              onChange={(e) => setForm({ ...form, nik: e.target.value.replace(/\D/g, '') })}
              placeholder="3201xxxxxxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-mono text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Tempat Lahir *</label>
            <input
              type="text"
              required
              value={form.tempatLahir}
              onChange={(e) => setForm({ ...form, tempatLahir: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Tanggal Lahir *</label>
            <input
              type="date"
              required
              value={form.tanggalLahir}
              onChange={(e) => handleBirthDateChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-emerald-400 mb-1">Umur (Terhitung Otomatis)</label>
            <input
              type="text"
              readOnly
              value={form.umur}
              placeholder="Otomatis terisi saat pilih tanggal lahir"
              className="w-full px-3.5 py-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-sm font-bold text-emerald-300"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Nama Ibu Kandung * (Sesuai KTP & KK)</label>
            <input
              type="text"
              required
              value={form.namaIbu}
              onChange={(e) => setForm({ ...form, namaIbu: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
            />
          </div>

          {isPaketBOrC && (
            <div>
              <label className="block text-xs font-semibold text-amber-300 mb-1">
                Tahun Lulus SD / Sederajat * (Wajib {student.level})
              </label>
              <input
                type="number"
                required
                min="1970"
                max="2026"
                value={form.tahunLulusSd}
                onChange={(e) => setForm({ ...form, tahunLulusSd: e.target.value })}
                placeholder="Contoh: 2019"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-amber-500/40 text-sm text-white"
              />
            </div>
          )}

          {isPaketC && (
            <div>
              <label className="block text-xs font-semibold text-fuchsia-300 mb-1">
                Tahun Lulus SMP / Sederajat * (Wajib Paket C)
              </label>
              <input
                type="number"
                required
                min="1970"
                max="2026"
                value={form.tahunLulusSmp}
                onChange={(e) => setForm({ ...form, tahunLulusSmp: e.target.value })}
                placeholder="Contoh: 2022"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-fuchsia-500/40 text-sm text-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* Bagian B: Alamat KTP & Domisili Lengkap */}
      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-indigo-300 border-b border-slate-800 pb-2">
          B. Alamat KTP & Alamat Domisili Sekarang
        </h4>
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Alamat Lengkap Sesuai KTP *</label>
          <input
            type="text"
            required
            value={form.alamatKtp}
            onChange={(e) => setForm({ ...form, alamatKtp: e.target.value })}
            placeholder="Tuliskan alamat lengkap sesuai tertera di KTP"
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
          />
        </div>

        <p className="text-xs font-bold text-cyan-400 pt-1">Rincian Alamat Domisili / Tempat Tinggal Sekarang *:</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Nomor Rumah *</label>
            <input
              type="text"
              required
              value={form.domisili.noRumah}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, noRumah: e.target.value } })}
              placeholder="No. 12A"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">RT / RW *</label>
            <input
              type="text"
              required
              value={form.domisili.rtRw}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, rtRw: e.target.value } })}
              placeholder="001/002"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Desa / Kelurahan *</label>
            <input
              type="text"
              required
              value={form.domisili.desa}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, desa: e.target.value } })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Kecamatan *</label>
            <input
              type="text"
              required
              value={form.domisili.kecamatan}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kecamatan: e.target.value } })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Kotamadya / Kota / Kabupaten *</label>
            <input
              type="text"
              required
              value={form.domisili.kotaKab}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kotaKab: e.target.value } })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Provinsi *</label>
            <input
              type="text"
              required
              value={form.domisili.provinsi}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, provinsi: e.target.value } })}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Kode Pos *</label>
            <input
              type="text"
              required
              maxLength={5}
              value={form.domisili.kodePos}
              onChange={(e) => setForm({ ...form, domisili: { ...form.domisili, kodePos: e.target.value.replace(/\D/g, '') } })}
              placeholder="16320"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white"
            />
          </div>
        </div>
      </div>

      {/* Bagian C: Upload Berkas Dokumen Persyaratan */}
      <div className="p-6 rounded-2xl bg-slate-900/85 border border-white/10 space-y-4">
        <h4 className="font-bold text-base text-fuchsia-300 border-b border-slate-800 pb-2">
          C. Unggah Berkas Dokumen Persyaratan ({student.level})
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* KTP */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">1. KTP (Terbitan Terbaru)</span>
              {form.berkasKtp && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            {form.berkasKtp && <img src={form.berkasKtp} alt="KTP" className="w-full h-24 object-cover rounded-lg" />}
            <label className="block text-center py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 cursor-pointer">
              Upload Foto KTP
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasKtp', e)} className="hidden" />
            </label>
          </div>

          {/* Kartu Keluarga (Wajib) */}
          <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-300">2. Kartu Keluarga (KK) * Wajib</span>
              {form.berkasKk && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            {form.berkasKk && <img src={form.berkasKk} alt="KK" className="w-full h-24 object-cover rounded-lg" />}
            <label className="block text-center py-2 rounded-lg bg-emerald-600/25 hover:bg-emerald-600/40 text-xs font-bold text-emerald-200 cursor-pointer">
              Upload Kartu Keluarga
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasKk', e)} className="hidden" />
            </label>
          </div>

          {/* Akte Kelahiran (Opsional + Alasan jika kosong) */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">3. Akte Kelahiran (Opsional)</span>
              {form.berkasAkte && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            {form.berkasAkte && <img src={form.berkasAkte} alt="Akte" className="w-full h-24 object-cover rounded-lg" />}
            <label className="block text-center py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 cursor-pointer">
              Upload Akte Kelahiran
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasAkte', e)} className="hidden" />
            </label>
            {!form.berkasAkte && (
              <input
                type="text"
                required
                value={form.alasanTanpaAkte}
                onChange={(e) => setForm({ ...form, alasanTanpaAkte: e.target.value })}
                placeholder="Wajib isi alasan jika tidak upload akte..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-amber-950/30 border border-amber-500/40 text-[11px] text-amber-200"
              />
            )}
          </div>

          {/* Ijazah SD */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                4. Ijazah SD {isPaketBOrC ? '* (Wajib Paket B & C)' : '(Opsional Paket A)'}
              </span>
              {form.berkasIjazahSd && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
            </div>
            {form.berkasIjazahSd && <img src={form.berkasIjazahSd} alt="Ijazah SD" className="w-full h-24 object-cover rounded-lg" />}
            <label className="block text-center py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 cursor-pointer">
              Upload Ijazah SD
              <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasIjazahSd', e)} className="hidden" />
            </label>
          </div>

          {/* Ijazah SMP (Khusus Paket C) */}
          {isPaketC && (
            <div className="p-4 rounded-xl bg-slate-950 border border-fuchsia-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-fuchsia-300">5. Ijazah SMP * (Wajib Paket C)</span>
                {form.berkasIjazahSmp && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              </div>
              {form.berkasIjazahSmp && <img src={form.berkasIjazahSmp} alt="Ijazah SMP" className="w-full h-24 object-cover rounded-lg" />}
              <label className="block text-center py-2 rounded-lg bg-fuchsia-600/25 hover:bg-fuchsia-600/40 text-xs font-bold text-fuchsia-200 cursor-pointer">
                Upload Ijazah SMP
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload('berkasIjazahSmp', e)} className="hidden" />
              </label>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-fuchsia-600 text-white font-extrabold text-sm shadow-[0_10px_30px_rgba(79,70,229,0.5)] hover:brightness-110 transition"
        >
          Simpan Biodata & Berkas Pendaftaran
        </button>
      </div>
    </form>
  );
}