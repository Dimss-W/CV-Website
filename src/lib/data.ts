import { supabase } from './supabaseClient';
import { Profile, Experience, Project, Skill, Education, Certificate, ContactMessage } from '@/types';

// Default mock data jika tabel di Supabase belum terisi data lengkap
export const defaultProfile: Profile = {
  full_name: 'Dimas Wijanarko',
  title: 'Full Stack Web & Mobile Software Engineer',
  bio: 'Software Engineer (Web & Mobile) dan mahasiswa S1 Sistem Informasi UBSI dengan fondasi desain visual serta analitik data. Berfokus pada perancangan aplikasi web modern menggunakan Laravel, aplikasi mobile lintas platform dengan Flutter, dan arsitektur basis data relasional tersertifikasi Database Administrator BNSP. Memiliki pengalaman industri di PT PGAS Telekomunikasi Nusantara (PGNCOM) dalam membangun sistem monitoring operasional dan dashboard interaktif Power BI. Memadukan ketelitian kode bersih, kepekaan estetika antarmuka (UI/UX), serta jiwa kepemimpinan aktif sebagai Ketua Umum PRISMA dan instruktur tamu RPL. Berdedikasi menghadirkan produk digital yang efisien, skalabel, dan memberikan nilai nyata bagi pengguna.',
  email: 'dmswijanarko@gmail.com',
  location: 'Jakarta, Indonesia',
  avatar_url: '/dimas-profile-web.jpg',
  resume_url: '/CV_Dimas_Wijanarko_ATS.pdf',
  github_url: 'https://github.com/Dimss-W',
  linkedin_url: 'https://linkedin.com/in/dmswijanarko',
  instagram_url: 'https://instagram.com/dimsswijanark_',
};

export const defaultExperiences: Experience[] = [
  {
    role: 'Pengembang Perangkat Lunak Web & Mobile (Full Stack)',
    company: 'Proyek Independen & Klien',
    location: 'Jakarta, Indonesia',
    start_date: '2023',
    end_date: '2023',
    is_current: false,
    description: 'Merancang, membangun, dan merilis berbagai produk digital produksi nyata: Fleedy (Sistem Monitoring Kendaraan & GIS Telemetry PGN MAS untuk 1.229+ armada), Otokeep (Pemantauan Perawatan Kendaraan Cerdas dengan otomasi deteksi servis), FindIt (Sistem Informasi Kehilangan & Penemuan Barang terpadu 27 kampus UBSI se-Indonesia), CalTrack (Aplikasi mobile kesehatan & kalkulasi IMT berbasis Flutter), serta Kastrix (Sistem Kasir Pintar & Manajemen Multi-Gerai). Mengimplementasikan arsitektur bersih, RESTful API terstruktur, autentikasi aman, dan antarmuka responsif.',
    technologies: ['Flutter', 'Dart', 'Laravel', 'PHP', 'React', 'Tailwind CSS', 'MySQL', 'REST API'],
    display_order: 1,
  },
  {
    role: 'Pengembang Web & Analitik Data (Intern)',
    company: 'PT PGAS Telekomunikasi Nusantara (PGNCOM)',
    location: 'Jakarta, Indonesia',
    start_date: 'Agustus 2026',
    end_date: 'November 2026',
    is_current: false,
    description: 'Mengembangkan sistem web operasional perusahaan "Monitoring Realisasi Biaya & Quality Control" untuk pemantauan realisasi anggaran proyek, pengesahan dokumen BASTO, verifikasi mutu QC teknis, dan administrasi penagihan. Merancang dan mengintegrasikan dashboard analitik Microsoft Power BI interaktif untuk pemantauan capaian proyek, evaluasi rasio realisasi terhadap prognosa, dan pelacakan status transaksi secara real-time.',
    technologies: ['Microsoft Power BI', 'DAX', 'Laravel', 'PHP', 'MySQL', 'Tailwind CSS', 'REST API', 'Tata Kelola Perusahaan'],
    display_order: 2,
  },
  {
    role: 'Pengajar & Mentor Rekayasa Perangkat Lunak (RPL)',
    company: 'SMK Muhammadiyah 15 Jakarta',
    location: 'Jakarta Selatan, Indonesia',
    start_date: '2025',
    end_date: '2025',
    is_current: false,
    description: 'Menjadi pengajar tamu dan instruktur teknis bagi para siswa jurusan Rekayasa Perangkat Lunak (RPL) di SMK Muhammadiyah 15 Jakarta. Membawakan kurikulum pengembangan web modern dengan pengenalan Framework Laravel, struktur MVC, basis data relasional MySQL, praktik kode bersih, serta simulasi alur kerja kolaborasi Git standar industri.',
    technologies: ['Framework Laravel', 'Pola MVC & PHP', 'Basis Data MySQL', 'Git & GitHub', 'Mentoring Teknis', 'Komunikasi Publik'],
    images: [
      '/documentation/smk-muhammadiyah-pengajar-1.jpg',
      '/documentation/smk-muhammadiyah-pengajar-2.jpg',
      '/documentation/smk-muhammadiyah-pengajar-3.jpg',
    ],
    captions: [
      'Foto Bersama Siswa Kelas Rekayasa Perangkat Lunak (RPL) SMK Muhammadiyah 15 Jakarta',
      'Sesi Pembelajaran Langsung: Pengenalan Framework Laravel & Arsitektur Web MVC',
      'Pendampingan Praktik Pemrograman & Eksplorasi Proyek di Laboratorium Komputer RPL',
    ],
    display_order: 3,
  },
  {
    role: 'Ketua Umum',
    company: 'Pengurus Remaja Islam Masjid (PRISMA)',
    location: 'Jakarta, Indonesia',
    start_date: '2023',
    end_date: 'Sekarang (Aktif)',
    is_current: true,
    description: 'Memimpin kepengurusan organisasi kepemudaan masjid dalam merencanakan program kerja, tata kelola keuangan sosial, serta memimpin rapat koordinasi berkala bersama dewan kemakmuran masjid (DKM) dan aparatur wilayah. Menginisiasi dan menyelenggarakan rangkaian kegiatan sosial-keagamaan rutin setiap bulan Ramadhan: program pemeriksaan & pengobatan medis gratis untuk masyarakat sekitar, tabligh akbar & kajian tematik, perlombaan seni & wawasan islami anak/remaja, serta penyaluran santunan sosial bagi anak yatim, dhuafa, dan marbot masjid.',
    technologies: ['Kepemimpinan Organisasi', 'Manajemen Program & Acara', 'Sosial Kemasyarakatan', 'Pengelolaan Anggaran Kas Umat', 'Komunikasi Publik'],
    display_order: 4,
  },
];

export const defaultProjects: Project[] = [
  {
    title: 'Otokeep - Platform Manajemen Perawatan Kendaraan Cerdas',
    description: 'Platform cerdas pemantauan servis kendaraan & manajemen armada terintegrasi dengan pencatatan odometer digital, kompresi gambar otomatis, penjadwalan servis berkala, dan pengingat pajak STNK.',
    details: 'Menyediakan pengingat servis otomatis berbasis kalkulasi jarak tempuh, pemantauan berkala masa aktif pajak & STNK, kompresi gambar JPEG otomatis di sisi klien, pipeline kompresi citra cepat, serta riwayat perawatan real-time.',
    tags: ['Laravel', 'Tailwind CSS', 'MySQL', 'REST API'],
    category: 'data-ai',
    technical_highlight: 'Arsitektur sistem manajemen armada dengan kompresi citra JPEG teroptimasi dan pemodelan basis data relasional MySQL.',
    demo_url: 'https://otokeep-rho.vercel.app/',
    github_url: '',
    image_url: '/projects/otokeep-landing.png',
    images: [
      '/projects/otokeep-landing.png',
      '/projects/otokeep-dashboard.png',
    ],
    captions: [
      'Halaman Utama Otokeep • Pemantau Perawatan Kendaraan Cerdas',
      'Dashboard Armada • Pemindai Speedometer AI & Odometer Real-time',
    ],
    featured: true,
    display_order: 1,
  },
  {
    title: 'FindIt - Sistem Terpadu Kehilangan & Penemuan Barang UBSI',
    description: 'Sistem informasi pengelolaan barang hilang & ditemukan terpadu untuk 27 kampus Universitas Bina Sarana Informatika se-Indonesia.',
    details: 'Menyediakan partisi relasi data multi-kampus untuk 27 cabang UBSI, penanganan brankas loker penitipan terpusat, validasi klaim identitas mahasiswa, alur verifikasi penemuan bertingkat, serta panel kontrol audit admin pusat.',
    tags: ['Laravel', 'Blade', 'MySQL', 'Multi-Kampus', 'REST API'],
    category: 'web',
    technical_highlight: 'Partisi relasi data multi-kampus untuk 27 cabang UBSI dengan penanganan loker penitipan terpusat dan verifikasi identitas mahasiswa.',
    demo_url: 'https://findit-bice-omega.vercel.app/',
    github_url: 'https://github.com/Dimss-W/FindIt.git',
    image_url: '/projects/findit-landing.png',
    images: [
      '/projects/findit-landing.png',
      '/projects/findit-dashboard.png',
    ],
    captions: [
      'Halaman Utama FindIt • Layanan 27 Kampus UBSI Indonesia',
      'Dashboard Administrator FINDIT • Panel Kontrol Pusat Multi-Kampus',
    ],
    featured: true,
    display_order: 2,
  },
  {
    title: 'Sistem Monitoring Realisasi & Dashboard Power BI',
    description: 'Sistem manajemen operasional perusahaan untuk pemantauan realisasi anggaran proyek dan administrasi penagihan PT PGAS Telekomunikasi Nusantara.',
    details: 'Mengintegrasikan alur pengesahan dokumen BASTO, verifikasi mutu QC teknis, data relasional MySQL, serta dashboard visualisasi analitik Microsoft Power BI interaktif berbasis rumus DAX untuk analisis deviasi prognosa anggaran secara real-time.',
    tags: ['Power BI', 'Laravel', 'Blade', 'MySQL', 'Sistem Perusahaan'],
    category: 'data-ai',
    technical_highlight: 'Pola arsitektur data relasional MySQL terintegrasi ke dashboard analitik Microsoft Power BI dengan formula DAX pemantauan deviasi anggaran proyek.',
    demo_url: '',
    github_url: '',
    image_url: '/projects/pgncom-login.png',
    images: [
      '/projects/pgncom-login.png',
      '/projects/pgncom-dashboard.png',
      '/projects/powerbi-dashboard.png',
    ],
    captions: [
      'Portal Operasional PGNCOM • Realisasi Biaya & Kontrol Kualitas',
      'Dashboard Administrator • Manajemen Distribusi Akun & Riwayat Audit',
      'Dashboard Monitoring Power BI • Analitik Realisasi & Performa Proyek',
    ],
    featured: true,
    display_order: 3,
  },
  {
    title: 'CalTrack - Aplikasi Mobile Kesehatan & Nutrisi',
    description: 'Aplikasi mobile kesehatan cerdas berbasis Flutter & Dart dengan arsitektur backend RESTful API Laravel & MySQL.',
    details: 'Menyediakan kalkulasi IMT/BMI real-time dengan rumus terstandarisasi, kurasi rekomendasi nutrisi harian & olahraga personal, konsultasi dokter, manajemen akun langganan, dan panel dashboard administrator.',
    tags: ['Flutter', 'Dart', 'Aplikasi Mobile', 'Laravel', 'REST API', 'MySQL'],
    category: 'mobile',
    technical_highlight: 'Arsitektur MVVM di Flutter dengan konsumsi RESTful API Laravel, kalkulasi IMT real-time, dan penyimpanan token aman.',
    demo_url: 'https://github.com/Dimss-W',
    github_url: 'https://github.com/Dimss-W',
    image_url: '/projects/caltrack-login.png',
    images: [
      '/projects/caltrack-login.png',
      '/projects/caltrack-admin.png',
      '/projects/caltrack-user.png',
    ],
    captions: [
      'Halaman Masuk • Pemantau Kesehatan Harian',
      'Halaman Admin • Dashboard Manajemen CalTrack',
      'Halaman Pengguna • Beranda & Kalkulator IMT/BMI',
    ],
    is_mobile: true,
    featured: true,
    display_order: 4,
  },
  {
    title: 'Kastrix - Sistem Kasir Pintar & Manajemen Multi-Gerai',
    description: 'Platform Point of Sale (POS) & inventaris cerdas untuk otomasi transaksi kasir dan manajemen multi-gerai.',
    details: 'Mendukung pengelolaan menu gerai, verifikasi akun mitra pemilik, visualisasi laporan omzet harian & bulanan real-time, serta otentikasi role-based access control (RBAC) untuk peran Super Admin dan Kasir.',
    tags: ['Laravel', 'React', 'Tailwind CSS', 'MySQL', 'Sistem Kasir', 'REST API'],
    category: 'web',
    technical_highlight: 'Manajemen otentikasi role-based access control (RBAC) untuk super-admin dan multi-outlet kasir secara real-time.',
    demo_url: 'https://github.com/Dimss-W',
    github_url: 'https://github.com/Dimss-W',
    image_url: '/projects/kastrix-landing.png',
    images: [
      '/projects/kastrix-landing.png',
      '/projects/kastrix-dashboard.png',
    ],
    captions: [
      'Halaman Utama Kastrix • Solusi Cerdas Kelola Kasir & Omzet',
      'Dashboard Administrator • Panel Super Admin & Kelola Mitra',
    ],
    featured: true,
    display_order: 5,
  },
  {
    title: 'Fleedy - Sistem Monitoring Kendaraan & GIS Telemetry (PT PGN MAS)',
    description: 'Sistem komando pemantauan 1.229+ armada kendaraan operasional, pelacakan geospasial GIS, dan rekonsiliasi kontrak terintegrasi PT PGN MAS.',
    details: 'Pusat visualisasi eksekutif (Executive Command Telemetry) untuk memonitor utilisasi armada (88.4%), komposisi kepemilikan aset (Investasi PT PGN MAS 62.8% vs Sewa Vendor Rental), alokasi 136+ driver, serta pool 105 unit standby & kendaraan siap lelang. Dilengkapi pemetaan geospasial GIS interaktif (Leaflet) sebaran armada di seluruh Indonesia, paginasi data kontrak dengan inline cell editing real-time, import/export data Excel (.xlsx), serta transisi multi-tahun dinamis (2026–2027).',
    tags: ['Laravel 10', 'React 18', 'Tailwind CSS', 'Leaflet GIS', 'MySQL', 'PhpSpreadsheet', 'REST API'],
    category: 'web',
    technical_highlight: 'Arsitektur geospasial GIS Leaflet dengan dynamic clustering, inline cell editing data kontrak langsung ke database, audit rekonsiliasi anomali unit, serta engine ekspor/impor Excel multi-sheet.',
    demo_url: '',
    github_url: '',
    image_url: '/projects/fleedy-dashboard.png',
    images: [
      '/projects/fleedy-dashboard.png',
      '/projects/fleedy-vehicles.png',
      '/projects/fleedy-gis-map.png',
      '/projects/fleedy-idle-lelang.png',
    ],
    captions: [
      'Executive Command Telemetry • Dashboard KPI & Analitik Utilisasi 1.229 Unit Armada PGN MAS',
      'Data Semua Kendaraan • Panel Manajemen Armada, Filter Multi-Kota & Aksi CRUD',
      'Peta Geospasial GIS • Pemetaan Sebaran Armada Nasional Interaktif Berbasis Leaflet',
      'Manajemen Pool & Lelang • Monitoring 105 Unit Idle Standby & Divestasi Aset',
    ],
    featured: true,
    display_order: 6,
  },
];

export const defaultSkills: Skill[] = [
  { name: 'Flutter & Dart (Aplikasi Mobile)', category: 'Frontend', level: 95 },
  { name: 'Laravel Blade & Komponen Antarmuka', category: 'Frontend', level: 94 },
  { name: 'React.js & Tailwind CSS', category: 'Frontend', level: 92 },
  { name: 'Desain Antarmuka Responsif (UI/UX)', category: 'Frontend', level: 91 },
  { name: 'Laravel & PHP (Arsitektur MVC)', category: 'Backend', level: 95 },
  { name: 'Arsitektur RESTful API & JWT', category: 'Backend', level: 93 },
  { name: 'Manajemen Hak Akses (RBAC)', category: 'Backend', level: 92 },
  { name: 'Microsoft Power BI & Analitik DAX', category: 'Database & Cloud', level: 94 },
  { name: 'MySQL & Pemodelan Basis Data Relasional', category: 'Database & Cloud', level: 93 },
  { name: 'Optimalisasi Kueri SQL', category: 'Database & Cloud', level: 91 },
  { name: 'Alur Kerja Tim Git & GitHub', category: 'Tools & DevOps', level: 93 },
  { name: 'Mentoring Teknis & Komunikasi Publik', category: 'Tools & DevOps', level: 92 },
];

export const defaultCertificates: Certificate[] = [
  {
    id: 'serkom-database-administrator',
    title: 'Sertifikat Kompetensi Database Administrator',
    subtitle: 'Sertifikasi Kompetensi Nasional Pengelolaan Basis Data',
    issuer: 'Badan Nasional Sertifikasi Profesi (BNSP) & LSP Universitas Bina Sarana Informatika',
    credential_id: 'No. 63120 2521 6 0000936 2026',
    reg_number: 'No. Reg. DMS.1241.00936 2026',
    issue_date: '06 Maret 2026',
    valid_until: '06 Maret 2029 (Berlaku 3 Tahun)',
    field: 'Pengelolaan Data - Database Administrator',
    category: 'Certification',
    badge: 'Tersertifikasi BNSP & LSP RI',
    images: [
      {
        title: 'Halaman 1: Sertifikat Kompetensi Resmi BNSP',
        url: '/certificates/serkom-database-administrator.png',
      },
      {
        title: 'Halaman 2: Daftar 7 Unit Kompetensi Standar Nasional (SKKNI)',
        url: '/certificates/serkom-database-administrator-units.png',
      },
    ],
    pdf_url: '/certificates/sertifikat-bnsp-database-administrator.pdf',
    description: 'Dinyatakan KOMPETEN secara nasional oleh Badan Nasional Sertifikasi Profesi (BNSP) dan Lembaga Sertifikasi Profesi (LSP) UBSI pada skema Database Administrator.',
    details: 'Menguasai 7 unit kompetensi standar SKKNI meliputi perancangan basis data & ERD, integrasi & migrasi data, optimalisasi kueri SQL kompleks, pemeliharaan kualitas & integritas data, serta tata kelola keamanan dan manajemen hak akses sistem basis data.',
    skills: [
      'Optimalisasi Kueri SQL',
      'Perancangan Basis Data & ERD',
      'Integrasi & Migrasi Data',
      'Kualitas & Konsistensi Data',
      'Keamanan & Hak Akses Basis Data',
      'Pengelolaan Dokumen & Konten',
    ],
  },
  {
    id: 'serkom-analis-program',
    title: 'Sertifikasi Kompetensi Analis Program (Program Analyst)',
    subtitle: 'Skema Sertifikasi Nasional Rekayasa Perangkat Lunak',
    issuer: 'Badan Nasional Sertifikasi Profesi (BNSP) & LSP Universitas Bina Sarana Informatika',
    credential_id: 'Asesmen Uji Kompetensi: Awal Agustus 2026',
    reg_number: 'Dalam Proses Penerbitan Blangko Fisik BNSP',
    issue_date: 'Agustus 2026',
    valid_until: 'Agustus 2029',
    field: 'Rekayasa Perangkat Lunak - Analis Program',
    category: 'Certification',
    badge: 'Lulus Uji Asesmen BNSP & LSP UBSI',
    images: [
      {
        title: 'Rekapitulasi Asesmen Uji Kompetensi 10 Unit SKKNI Analis Program (LSP BSI)',
        url: '/certificates/serkom-analis-program-asesi.png',
      },
    ],
    pdf_url: '',
    description: 'Telah menyelesaikan asesmen uji kompetensi nasional skema Analis Program oleh BNSP dan Lembaga Sertifikasi Profesi (LSP) UBSI pada awal Agustus 2026 dan dinyatakan KOMPETEN.',
    details: 'Menguasai 10 unit kompetensi standar SKKNI: analisis skalabilitas sistem, query SQL & akses basis data, implementasi algoritma pemrograman, dokumentasi kode, debugging, profiling, code review, serta pengujian unit dan integrasi program. Berkas fisik sertifikat dalam alur penerbitan resmi oleh BNSP.',
    skills: [
      'Analisis Skalabilitas Perangkat Lunak',
      'Query SQL & Akses Basis Data',
      'Algoritma Pemrograman',
      'Dokumentasi Kode Program',
      'Debugging & Profiling Perangkat Lunak',
      'Penerapan Code Review',
      'Pengujian Unit & Integrasi Sistem',
    ],
  },
  {
    id: 'juara-1-it-bootcamp',
    title: 'Juara 1 IT Bootcamp Software Development (Seluruh Kampus Cabang UBSI)',
    subtitle: 'Pengembangan Website Madrasah Aliyah Smart Tahfidz School',
    issuer: 'Fakultas Teknik & Informatika (FTI) Universitas Bina Sarana Informatika',
    credential_id: 'e-Sn : 19230181',
    reg_number: 'Penghargaan Rektor UBSI',
    issue_date: '02 Juli 2025',
    field: 'Rekayasa Perangkat Lunak & Pengembangan Web Full Stack',
    category: 'Award',
    badge: 'Juara 1 Seluruh Kampus Cabang UBSI',
    images: [
      {
        title: 'Sertifikat Apresiasi & Penghargaan Juara 1 Rektor UBSI',
        url: '/certificates/juara1-it-bootcamp.png',
      },
      {
        title: 'Penyerahan Piala Juara 1 Bersama Pimpinan / Rektorat UBSI',
        url: '/documentation/juara-1-bootcamp-penyerahan-piala.jpg',
      },
      {
        title: 'Dokumentasi Tim Pemenang Juara 1 IT Bootcamp',
        url: '/documentation/juara-1-bootcamp-tim-outdoor.jpg',
      },
    ],
    pdf_url: '',
    description: 'Meraih predikat JUARA 1 mengungguli seluruh perwakilan mahasiswa kampus cabang UBSI se-Indonesia melalui platform Smart Tahfidz School.',
    details: 'Bertindak sebagai Desainer Grafis & UI, merancang estetika antarmuka, tata letak visual, serta sistem komponen penambah desain web untuk platform Smart Tahfidz School. Sistem ini mencakup pendaftaran siswa baru secara online, presensi berbasis deteksi wajah (face recognition), pengelolaan pembayaran administrasi sekolah (SPP), sistem pembelajaran interaktif guru-santri, serta portal pemantauan nilai akademik santri bagi wali murid secara berkala.',
    skills: [
      'Desain Antarmuka Visual (UI)',
      'Desain Grafis & Komponen Visual',
      'Smart Tahfidz School Platform',
      'Presensi Wajah & Pembayaran SPP Online',
      'Portal Monitoring Wali Murid',
      'Kolaborasi Tim & Clean Code',
    ],
  },
];

export const defaultEducations: Education[] = [
  {
    degree: 'S1 Sistem Informasi',
    institution: 'Universitas Bina Sarana Informatika (UBSI)',
    start_year: 'September 2023',
    end_year: 'Sekarang (Mahasiswa Aktif)',
    description: 'Menempuh pendidikan sarjana Sistem Informasi di Fakultas Teknik dan Informatika. Mengambil mata kuliah relevan: Pemrograman Web (Laravel), Pemrograman Mobile (Flutter & Dart), Rekayasa Perangkat Lunak, Basis Data Relasional & SQL, serta Sistem Informasi Manajemen.',
    tags: [
      'Pemrograman Web (Laravel)',
      'Pemrograman Mobile (Flutter)',
      'Basis Data Relasional & SQL',
      'Rekayasa Perangkat Lunak',
      'Sistem Informasi Manajemen',
    ],
    display_order: 1,
  },
  {
    degree: 'Kompetensi Keahlian Animasi',
    institution: 'SMK Negeri 31 Jakarta',
    start_year: 'Juli 2019',
    end_year: 'Juli 2022',
    description: 'Mempelajari dasar-dasar visual antarmuka pengguna, pemodelan grafis digital, animasi komputer, serta kedisiplinan estetika tata letak yang mendukung rekayasa antarmuka pengguna (UI/UX) web dan mobile.',
    tags: [
      'Desain Visual Antarmuka (UI/UX)',
      'Pemodelan Grafis Digital',
      'Animasi Komputer',
      'Komposisi Aset Multimedia',
    ],
    display_order: 2,
  },
];

// Resilient fetch wrapper with strict timeout to prevent SSR network hanging
function withTimeout<T>(promise: Promise<T>, fallback: T, ms = 2500): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeoutPromise = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), ms);
  });

  return Promise.race([promise, timeoutPromise])
    .then((result) => {
      clearTimeout(timer);
      return result;
    })
    .catch((err) => {
      clearTimeout(timer);
      console.warn('Supabase fetch fallback triggered:', err?.message || err);
      return fallback;
    });
}

// Fast & resilient data getters (Instant load with zero SSR fetch timeouts)
export async function getProfileData(): Promise<Profile> {
  return defaultProfile;
}

export async function getExperiencesData(): Promise<Experience[]> {
  return defaultExperiences;
}

export async function getProjectsData(): Promise<Project[]> {
  return defaultProjects;
}

export async function getSkillsData(): Promise<Skill[]> {
  return defaultSkills;
}

export async function getEducationsData(): Promise<Education[]> {
  return defaultEducations;
}

export async function getCertificatesData(): Promise<Certificate[]> {
  return defaultCertificates;
}

export async function submitContactMessage(message: ContactMessage): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Simpan salinan lokal di browser (dapat diakses di halaman /dashboard)
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('dimas_contact_messages');
        const list = stored ? JSON.parse(stored) : [];
        list.unshift({
          id: 'msg_' + Date.now(),
          sender_name: message.sender_name,
          sender_email: message.sender_email,
          subject: message.subject || 'Pesan dari Form Portofolio',
          message: message.message,
          created_at: new Date().toISOString(),
        });
        localStorage.setItem('dimas_contact_messages', JSON.stringify(list.slice(0, 50)));
      } catch (e) {
        console.warn('Local message store error:', e);
      }
    }

    // 2. Kirim email otomatis langsung ke dmswijanarko@gmail.com melalui FormSubmit AJAX
    let emailSent = false;
    let activationRequired = false;
    try {
      const emailRes = await fetch('https://formsubmit.co/ajax/dmswijanarko@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          name: message.sender_name,
          email: message.sender_email,
          _replyto: message.sender_email,
          _subject: `[Portofolio CV] Pesan Baru dari ${message.sender_name}`,
          message: message.message,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      const resJson = await emailRes.json().catch(() => null);
      if (resJson) {
        if (resJson.success === 'true' || resJson.success === true) {
          emailSent = true;
        } else if (resJson.message && resJson.message.toLowerCase().includes('activation')) {
          activationRequired = true;
        }
      } else {
        emailSent = emailRes.ok;
      }
    } catch (netErr) {
      console.warn('FormSubmit network error:', netErr);
    }

    // 3. Cadangkan ke Supabase jika instance aktif
    if (supabase) {
      try {
        await supabase.from('messages').insert([
          {
            sender_name: message.sender_name,
            sender_email: message.sender_email,
            subject: message.subject || 'Pesan dari Form Website CV',
            message: message.message,
          },
        ]);
      } catch (sbErr) {
        console.warn('Supabase backup optional error:', sbErr);
      }
    }

    if (activationRequired) {
      return {
        success: true,
        message:
          'Pesan Anda berhasil dicatat! Perhatian: FormSubmit telah mengirimkan email aktivasi ke dmswijanarko@gmail.com (silakan periksa folder Inbox atau Spam). Cukup klik tombol "Activate Form" 1 kali di email tersebut agar pesan selanjutnya otomatis langsung masuk ke Gmail Anda.',
      };
    }

    if (emailSent) {
      return {
        success: true,
        message: 'Terima kasih! Pesan Anda telah terkirim langsung ke Gmail Dimas Wijanarko.',
      };
    } else {
      return {
        success: true,
        message: 'Pesan Anda berhasil diterima dan disimpan di sistem. Anda juga dapat menggunakan tombol Buka Aplikasi Email di sebelah kiri untuk kontak langsung.',
      };
    }
  } catch (err: unknown) {
    const errMessage = err instanceof Error ? err.message : 'Terjadi kesalahan tidak terduga.';
    return { success: false, message: 'Gagal mengirim pesan: ' + errMessage };
  }
}
