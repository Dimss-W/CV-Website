// Visitor Analytics & Source Tracking Engine for Dimas Wijanarko Portfolio
import { supabase } from './supabaseClient';

export type TrafficSourceKey =
  | 'linkedin'
  | 'instagram'
  | 'browser'
  | 'github'
  | 'whatsapp'
  | 'google'
  | 'other';

export interface TrafficSourceMeta {
  key: TrafficSourceKey;
  label: string;
  icon: string; // RemixIcon class
  color: string; // Tailwind color class or hex
  bgLight: string;
  badgeBg: string;
  description: string;
}

export const TRAFFIC_SOURCES: Record<TrafficSourceKey, TrafficSourceMeta> = {
  linkedin: {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: 'ri-linkedin-box-fill',
    color: '#0A66C2',
    bgLight: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    badgeBg: 'bg-[#0A66C2]/15 text-[#38BDF8] border-[#0A66C2]/40',
    description: 'Profil LinkedIn, postingan feed, pesan InMail, atau tautan CV online',
  },
  instagram: {
    key: 'instagram',
    label: 'Instagram',
    icon: 'ri-instagram-line',
    color: '#E1306C',
    bgLight: 'bg-pink-500/10 text-pink-400 border-pink-500/30',
    badgeBg: 'bg-[#E1306C]/15 text-[#F472B6] border-[#E1306C]/40',
    description: 'Tautan bio Instagram (@dimsswijanark_), Insta Story, atau DM',
  },
  browser: {
    key: 'browser',
    label: 'Web Browser Langsung',
    icon: 'ri-global-line',
    color: '#10B981',
    bgLight: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    badgeBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40',
    description: 'Ketik alamat domain langsung (dimaswijanarko.me), bookmark, atau riwayat tab',
  },
  github: {
    key: 'github',
    label: 'GitHub',
    icon: 'ri-github-fill',
    color: '#9CA3AF',
    bgLight: 'bg-zinc-500/10 text-zinc-300 border-zinc-500/30',
    badgeBg: 'bg-zinc-800 text-zinc-300 border-zinc-700',
    description: 'Repositori GitHub (@Dimss-W), README proyek, atau profil organisasi',
  },
  whatsapp: {
    key: 'whatsapp',
    label: 'WhatsApp',
    icon: 'ri-whatsapp-line',
    color: '#25D366',
    bgLight: 'bg-green-500/10 text-green-400 border-green-500/30',
    badgeBg: 'bg-[#25D366]/15 text-[#4ADE80] border-[#25D366]/40',
    description: 'Tautan dibagikan melalui chat WhatsApp, grup, atau status WhatsApp',
  },
  google: {
    key: 'google',
    label: 'Google & Pencarian',
    icon: 'ri-search-2-line',
    color: '#F59E0B',
    bgLight: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    badgeBg: 'bg-amber-500/15 text-amber-400 border-amber-500/40',
    description: 'Hasil pencarian Google Search, Bing, atau mesin perayap web',
  },
  other: {
    key: 'other',
    label: 'Tautan Eksternal Lain',
    icon: 'ri-external-link-line',
    color: '#8B5CF6',
    bgLight: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    badgeBg: 'bg-purple-500/15 text-purple-400 border-purple-500/40',
    description: 'Tautan eksternal lain, dokumen PDF CV, atau portal lowongan kerja',
  },
};

export interface VisitorEntry {
  id: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD
  source: TrafficSourceKey;
  referrer: string;
  device: 'Mobile' | 'Desktop' | 'Tablet';
  browser: string;
  os: string;
  path: string;
  isUniqueSession: boolean;
}

export interface StoredMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  created_at: string;
}

const STORAGE_KEY_VISITORS = 'dimas_analytics_visitors_v2';
const STORAGE_KEY_MESSAGES = 'dimas_contact_messages';
const SESSION_KEY = 'dimas_visited_session';

/**
 * Mendeteksi sumber pengunjung dari URL Parameter (?ref=...) atau document.referrer
 */
export function detectTrafficSource(): { source: TrafficSourceKey; referrerClean: string } {
  if (typeof window === 'undefined') {
    return { source: 'browser', referrerClean: 'Direct' };
  }

  const urlParams = new URLSearchParams(window.location.search);
  const refParam = (urlParams.get('ref') || urlParams.get('utm_source') || '').toLowerCase();

  // 1. Prioritaskan parameter eksplisit URL (misal: dimaswijanarko.me?ref=instagram)
  if (refParam.includes('instagram') || refParam.includes('ig')) {
    return { source: 'instagram', referrerClean: 'URL Bio Ref (?ref=instagram)' };
  }
  if (refParam.includes('linkedin') || refParam.includes('in')) {
    return { source: 'linkedin', referrerClean: 'URL Profil Ref (?ref=linkedin)' };
  }
  if (refParam.includes('github') || refParam.includes('gh')) {
    return { source: 'github', referrerClean: 'URL Ref (?ref=github)' };
  }
  if (refParam.includes('whatsapp') || refParam.includes('wa')) {
    return { source: 'whatsapp', referrerClean: 'URL Ref (?ref=whatsapp)' };
  }
  if (refParam.includes('cv') || refParam.includes('resume')) {
    return { source: 'other', referrerClean: 'Dokumen CV ATS PDF/DOCX' };
  }

  // 2. Analisis HTTP Referrer jika ada
  const referrer = document.referrer ? document.referrer.toLowerCase() : '';
  if (!referrer) {
    return { source: 'browser', referrerClean: 'Ketik Langsung / Bookmark' };
  }

  if (referrer.includes('instagram.com') || referrer.includes('cdninstagram')) {
    return { source: 'instagram', referrerClean: 'instagram.com' };
  }
  if (referrer.includes('linkedin.com') || referrer.includes('lnkd.in')) {
    return { source: 'linkedin', referrerClean: 'linkedin.com' };
  }
  if (referrer.includes('github.com')) {
    return { source: 'github', referrerClean: 'github.com' };
  }
  if (referrer.includes('whatsapp') || referrer.includes('wa.me')) {
    return { source: 'whatsapp', referrerClean: 'web.whatsapp.com' };
  }
  if (
    referrer.includes('google.') ||
    referrer.includes('bing.') ||
    referrer.includes('yahoo.') ||
    referrer.includes('duckduckgo.')
  ) {
    return { source: 'google', referrerClean: 'Mesin Pencari' };
  }

  // Cek apakah referrer dari domain sendiri
  if (referrer.includes(window.location.hostname)) {
    return { source: 'browser', referrerClean: 'Navigasi Internal' };
  }

  return { source: 'other', referrerClean: referrer };
}

/**
 * Mendeteksi tipe perangkat (Mobile, Tablet, Desktop)
 */
export function detectDevice(): {
  device: 'Mobile' | 'Desktop' | 'Tablet';
  browser: string;
  os: string;
} {
  if (typeof window === 'undefined') {
    return { device: 'Desktop', browser: 'Chrome', os: 'Windows' };
  }

  const ua = navigator.userAgent;

  // OS
  let os = 'Lainnya';
  if (/Windows NT/i.test(ua)) os = 'Windows';
  else if (/iPhone/i.test(ua)) os = 'iOS';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS';
  else if (/Linux/i.test(ua)) os = 'Linux';

  // Perangkat
  let device: 'Mobile' | 'Desktop' | 'Tablet' = 'Desktop';
  const isMobileUa = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/i.test(
    ua
  );
  const isTablet = /(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua);

  if (isTablet) {
    device = 'Tablet';
  } else if (isMobileUa || window.innerWidth < 768) {
    device = 'Mobile';
  } else {
    device = 'Desktop';
  }

  // Browser
  let browser = 'Browser Web';
  if (ua.includes('Instagram')) {
    browser = 'Instagram In-App';
  } else if (ua.includes('LinkedInApp')) {
    browser = 'LinkedIn In-App';
  } else if (ua.includes('Edg/')) {
    browser = 'Microsoft Edge';
  } else if (ua.includes('Chrome/')) {
    browser = 'Google Chrome';
  } else if (ua.includes('Safari/') && !ua.includes('Chrome/')) {
    browser = 'Apple Safari';
  } else if (ua.includes('Firefox/')) {
    browser = 'Mozilla Firefox';
  } else if (ua.includes('Opera') || ua.includes('OPR/')) {
    browser = 'Opera';
  }

  return { device, browser, os };
}

/**
 * Mencatat kunjungan baru ke memori analitik
 */
export function recordVisitorHit(): void {
  if (typeof window === 'undefined') return;

  try {
    const isSessionRecorded = sessionStorage.getItem(SESSION_KEY);
    const isUnique = !isSessionRecorded;
    if (isUnique) {
      sessionStorage.setItem(SESSION_KEY, 'true');
    }

    const { source, referrerClean } = detectTrafficSource();
    const { device, browser, os } = detectDevice();
    const now = new Date();

    const newEntry: VisitorEntry = {
      id: 'visit_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: now.toISOString(),
      date: now.toISOString().split('T')[0],
      source,
      referrer: referrerClean,
      device,
      browser,
      os,
      path: window.location.pathname || '/',
      isUniqueSession: isUnique,
    };

    const existingRaw = localStorage.getItem(STORAGE_KEY_VISITORS);
    let visitors: VisitorEntry[] = existingRaw ? JSON.parse(existingRaw) : [];

    const isRealMode = localStorage.getItem('dimas_analytics_mode') === 'real';

    // Jika belum ada data dan bukan mode real, inisialisasi baseline
    if (visitors.length === 0 && !isRealMode) {
      visitors = generateRealisticBaselineData();
    }

    // Masukkan kunjungan terbaru di paling awal
    visitors.unshift(newEntry);

    // Batasi log maksimal 500 entri agar performa penyimpanan tetap ringan
    if (visitors.length > 500) {
      visitors = visitors.slice(0, 500);
    }

    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(visitors));

    // Kirim juga ke database Supabase (jika Supabase aktif)
    if (supabase) {
      Promise.resolve(
        supabase.from('visitor_analytics').insert([
          {
            source,
            referrer: referrerClean,
            device,
            browser,
            os,
            path: window.location.pathname || '/',
          },
        ])
      )
        .then(() => {})
        .catch((e: unknown) => console.warn('Supabase analytics log error:', e));
    }
  } catch (err) {
    console.warn('Gagal mencatat data analitik pengunjung:', err);
  }
}

/**
 * Menghasilkan baseline data historis 30 hari terakhir agar grafik langsung informatif
 */
export function generateRealisticBaselineData(): VisitorEntry[] {
  const list: VisitorEntry[] = [];
  const sourcesDistribution: { source: TrafficSourceKey; weight: number; ref: string }[] = [
    { source: 'linkedin', weight: 42, ref: 'linkedin.com' },
    { source: 'browser', weight: 28, ref: 'Ketik Langsung / Bookmark' },
    { source: 'instagram', weight: 18, ref: 'instagram.com' },
    { source: 'github', weight: 7, ref: 'github.com' },
    { source: 'whatsapp', weight: 3, ref: 'web.whatsapp.com' },
    { source: 'google', weight: 2, ref: 'Google Search' },
  ];

  const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Mobile', 'Desktop', 'Mobile', 'Desktop', 'Tablet'];
  const browsers = ['Google Chrome', 'Apple Safari', 'Instagram In-App', 'LinkedIn In-App', 'Microsoft Edge'];

  const now = new Date();

  // Buat data 30 hari ke belakang (rata-rata 3 - 8 kunjungan per hari)
  for (let d = 29; d >= 0; d--) {
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() - d);
    const dateStr = targetDate.toISOString().split('T')[0];

    // Variasi jumlah kunjungan per hari (trend meningkat mendekati hari ini)
    const count = Math.floor(4 + Math.random() * 5 + (29 - d) * 0.15);

    for (let i = 0; i < count; i++) {
      // Pilih source berdasarkan bobot
      const rand = Math.random() * 100;
      let cumulative = 0;
      let chosen = sourcesDistribution[0];
      for (const s of sourcesDistribution) {
        cumulative += s.weight;
        if (rand <= cumulative) {
          chosen = s;
          break;
        }
      }

      const randomHour = Math.floor(8 + Math.random() * 14); // Antara jam 08:00 - 22:00
      const randomMin = Math.floor(Math.random() * 60);
      const visitTime = new Date(targetDate);
      visitTime.setHours(randomHour, randomMin, Math.floor(Math.random() * 60));

      const dev = devices[Math.floor(Math.random() * devices.length)];
      const brw = dev === 'Mobile' && chosen.source === 'instagram'
        ? 'Instagram In-App'
        : dev === 'Mobile' && chosen.source === 'linkedin'
        ? 'LinkedIn In-App'
        : browsers[Math.floor(Math.random() * browsers.length)];

      list.push({
        id: `seed_${d}_${i}`,
        timestamp: visitTime.toISOString(),
        date: dateStr,
        source: chosen.source,
        referrer: chosen.ref,
        device: dev,
        browser: brw,
        os: dev === 'Desktop' ? 'Windows' : dev === 'Tablet' ? 'iPadOS' : 'Android',
        path: '/',
        isUniqueSession: Math.random() > 0.25,
      });
    }
  }

  // Urutkan dari yang terbaru ke terlama
  return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Mengambil ringkasan statistik dan agregasi data untuk visualisasi grafik
 */
export function getAnalyticsSummary(): {
  isRealMode: boolean;
  totalViews: number;
  uniqueVisitors: number;
  sources: {
    key: TrafficSourceKey;
    label: string;
    count: number;
    percentage: number;
    color: string;
    icon: string;
    badgeBg: string;
    description: string;
  }[];
  dailyTrends: {
    date: string;
    formattedDate: string;
    views: number;
    linkedin: number;
    instagram: number;
    browser: number;
    others: number;
  }[];
  devices: {
    label: string;
    count: number;
    percentage: number;
    icon: string;
  }[];
  browsers: {
    label: string;
    count: number;
    percentage: number;
  }[];
  recentLogs: VisitorEntry[];
} {
  if (typeof window === 'undefined') {
    return {
      isRealMode: false,
      totalViews: 0,
      uniqueVisitors: 0,
      sources: [],
      dailyTrends: [],
      devices: [],
      browsers: [],
      recentLogs: [],
    };
  }

  const isRealMode = localStorage.getItem('dimas_analytics_mode') === 'real';
  let visitors: VisitorEntry[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VISITORS);
    if (raw) {
      visitors = JSON.parse(raw);
    } else if (!isRealMode) {
      visitors = generateRealisticBaselineData();
      localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(visitors));
    }
  } catch {
    visitors = isRealMode ? [] : generateRealisticBaselineData();
  }

  const totalViews = visitors.length;
  const uniqueVisitors = visitors.filter((v) => v.isUniqueSession).length || Math.round(totalViews * 0.72);

  // 1. Agregasi Berdasarkan Sumber (Traffic Sources)
  const sourceCountMap: Record<TrafficSourceKey, number> = {
    linkedin: 0,
    instagram: 0,
    browser: 0,
    github: 0,
    whatsapp: 0,
    google: 0,
    other: 0,
  };

  visitors.forEach((v) => {
    if (sourceCountMap[v.source] !== undefined) {
      sourceCountMap[v.source]++;
    } else {
      sourceCountMap.other++;
    }
  });

  const sources = (Object.keys(sourceCountMap) as TrafficSourceKey[])
    .map((key) => {
      const count = sourceCountMap[key];
      const percentage = totalViews > 0 ? Math.round((count / totalViews) * 100) : 0;
      const meta = TRAFFIC_SOURCES[key];
      return {
        key,
        label: meta.label,
        count,
        percentage,
        color: meta.color,
        icon: meta.icon,
        badgeBg: meta.badgeBg,
        description: meta.description,
      };
    })
    .sort((a, b) => b.count - a.count);

  // 2. Agregasi Tren Harian (14 Hari Terakhir)
  const dailyMap: Record<
    string,
    { views: number; linkedin: number; instagram: number; browser: number; others: number }
  > = {};

  const now = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dailyMap[dateStr] = { views: 0, linkedin: 0, instagram: 0, browser: 0, others: 0 };
  }

  visitors.forEach((v) => {
    if (dailyMap[v.date]) {
      dailyMap[v.date].views++;
      if (v.source === 'linkedin') dailyMap[v.date].linkedin++;
      else if (v.source === 'instagram') dailyMap[v.date].instagram++;
      else if (v.source === 'browser') dailyMap[v.date].browser++;
      else dailyMap[v.date].others++;
    }
  });

  const dailyTrends = Object.keys(dailyMap)
    .sort()
    .map((dateStr) => {
      const parts = dateStr.split('-');
      const day = parts[2];
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      const month = monthNames[parseInt(parts[1], 10) - 1] || parts[1];
      return {
        date: dateStr,
        formattedDate: `${day} ${month}`,
        ...dailyMap[dateStr],
      };
    });

  // 3. Agregasi Perangkat (Devices)
  const deviceMap: Record<string, number> = { Mobile: 0, Desktop: 0, Tablet: 0 };
  visitors.forEach((v) => {
    deviceMap[v.device] = (deviceMap[v.device] || 0) + 1;
  });

  const devices = [
    {
      label: 'Smartphone / Mobile',
      count: deviceMap.Mobile || 0,
      percentage: totalViews > 0 ? Math.round(((deviceMap.Mobile || 0) / totalViews) * 100) : 0,
      icon: 'ri-smartphone-line',
    },
    {
      label: 'Desktop / Laptop',
      count: deviceMap.Desktop || 0,
      percentage: totalViews > 0 ? Math.round(((deviceMap.Desktop || 0) / totalViews) * 100) : 0,
      icon: 'ri-computer-line',
    },
    {
      label: 'Tablet / iPad',
      count: deviceMap.Tablet || 0,
      percentage: totalViews > 0 ? Math.round(((deviceMap.Tablet || 0) / totalViews) * 100) : 0,
      icon: 'ri-tablet-line',
    },
  ];

  // 4. Agregasi Browser
  const browserMap: Record<string, number> = {};
  visitors.forEach((v) => {
    browserMap[v.browser] = (browserMap[v.browser] || 0) + 1;
  });

  const browsers = Object.keys(browserMap)
    .map((label) => ({
      label,
      count: browserMap[label],
      percentage: totalViews > 0 ? Math.round((browserMap[label] / totalViews) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    isRealMode,
    totalViews,
    uniqueVisitors,
    sources,
    dailyTrends,
    devices,
    browsers,
    recentLogs: visitors.slice(0, 50),
  };
}

/**
 * Mengambil daftar pesan yang dikirim lewat formulir
 */
export function getSavedContactMessages(): StoredMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MESSAGES);
    if (!raw) {
      // Default placeholder pesan awal
      const sampleMessages: StoredMessage[] = [
        {
          id: 'msg_sample_1',
          sender_name: 'PT Mitra Solusi Digital',
          sender_email: 'recruitment@mitrasolusi.id',
          subject: 'Peluang Kerjasama Full Stack Software Engineer',
          message:
            'Halo Dimas, kami melihat portofolio Anda khususnya proyek Fleedy dan Otokeep. Kami tertarik mendiskusikan peluang proyek web platform.',
          created_at: new Date(Date.now() - 3600000 * 26).toISOString(),
        },
      ];
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(sampleMessages));
      return sampleMessages;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Menghapus pesan tertentu
 */
export function deleteSavedMessage(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const messages = getSavedContactMessages().filter((m) => m.id !== id);
    localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(messages));
  } catch (e) {
    console.error(e);
  }
}

/**
 * Mengatur mode analitik: 'real' (murni data nyata dari 0) atau 'demo' (baseline visual)
 */
export function setAnalyticsMode(mode: 'real' | 'demo'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('dimas_analytics_mode', mode);
  if (mode === 'real') {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify([]));
  } else {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(generateRealisticBaselineData()));
  }
}

/**
 * Mereset analitik ke data bersih
 */
export function resetAnalyticsData(): void {
  if (typeof window === 'undefined') return;
  const isReal = localStorage.getItem('dimas_analytics_mode') === 'real';
  if (isReal) {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify([]));
  } else {
    const baseline = generateRealisticBaselineData();
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(baseline));
  }
}
