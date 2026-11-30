// Visitor Traffic & Analytics Engine for dimaswijanarko.me
import { supabase } from './supabaseClient';

export interface WebVisitLog {
  id: string;
  timestamp: string; // ISO string
  date: string; // YYYY-MM-DD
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

const STORAGE_KEY_VISITORS = 'dimas_web_traffic_v2';
const STORAGE_KEY_MESSAGES = 'dimas_contact_messages';
const STORAGE_KEY_MODE = 'dimas_traffic_mode';
const SESSION_KEY = 'dimas_visited_session';

/**
 * Mendeteksi tipe perangkat (Mobile, Tablet, Desktop)
 */
export function detectDevice(): {
  device: 'Mobile' | 'Desktop' | 'Tablet';
  browser: string;
  os: string;
} {
  if (typeof window === 'undefined') {
    return { device: 'Desktop', browser: 'Google Chrome', os: 'Windows' };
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
  if (ua.includes('Edg/')) {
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
 * Mencatat kunjungan baru ke link website dimaswijanarko.me
 */
export function recordVisitorHit(): void {
  if (typeof window === 'undefined') return;

  try {
    const isSessionRecorded = sessionStorage.getItem(SESSION_KEY);
    const isUnique = !isSessionRecorded;
    if (isUnique) {
      sessionStorage.setItem(SESSION_KEY, 'true');
    }

    const { device, browser, os } = detectDevice();
    const now = new Date();

    const newEntry: WebVisitLog = {
      id: 'visit_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: now.toISOString(),
      date: now.toISOString().split('T')[0],
      device,
      browser,
      os,
      path: window.location.pathname || '/',
      isUniqueSession: isUnique,
    };

    const existingRaw = localStorage.getItem(STORAGE_KEY_VISITORS);
    let visitors: WebVisitLog[] = existingRaw ? JSON.parse(existingRaw) : [];

    const isRealMode = localStorage.getItem(STORAGE_KEY_MODE) === 'real';

    // Jika belum ada data dan bukan mode real murni, inisialisasi baseline
    if (visitors.length === 0 && !isRealMode) {
      visitors = generateRealisticBaselineData();
    }

    // Masukkan kunjungan terbaru di paling awal
    visitors.unshift(newEntry);

    // Batasi log maksimal 500 entri agar penyimpanan tetap ringan
    if (visitors.length > 500) {
      visitors = visitors.slice(0, 500);
    }

    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(visitors));

    // Kirim juga ke database Supabase (jika Supabase aktif)
    if (supabase) {
      Promise.resolve(
        supabase.from('visitor_analytics').insert([
          {
            source: 'web',
            referrer: 'dimaswijanarko.me',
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
    console.warn('Gagal mencatat kunjungan:', err);
  }
}

/**
 * Baseline data kunjungan 14 hari terakhir untuk visualisasi grafik awal
 */
export function generateRealisticBaselineData(): WebVisitLog[] {
  const list: WebVisitLog[] = [];
  const devices: ('Desktop' | 'Mobile' | 'Tablet')[] = ['Mobile', 'Desktop', 'Mobile', 'Desktop', 'Mobile'];
  const browsers = ['Google Chrome', 'Apple Safari', 'Google Chrome', 'Microsoft Edge', 'Mozilla Firefox'];

  const now = new Date();

  // Buat data 14 hari ke belakang
  for (let d = 13; d >= 0; d--) {
    const targetDate = new Date(now);
    targetDate.setDate(targetDate.getDate() - d);
    const dateStr = targetDate.toISOString().split('T')[0];

    // Rata-rata 5 - 12 kunjungan per hari
    const count = Math.floor(5 + Math.random() * 7 + (13 - d) * 0.2);

    for (let i = 0; i < count; i++) {
      const randomHour = Math.floor(7 + Math.random() * 15);
      const randomMin = Math.floor(Math.random() * 60);
      const visitTime = new Date(targetDate);
      visitTime.setHours(randomHour, randomMin, Math.floor(Math.random() * 60));

      const dev = devices[Math.floor(Math.random() * devices.length)];
      const brw = browsers[Math.floor(Math.random() * browsers.length)];

      list.push({
        id: `seed_${d}_${i}`,
        timestamp: visitTime.toISOString(),
        date: dateStr,
        device: dev,
        browser: brw,
        os: dev === 'Desktop' ? 'Windows' : dev === 'Tablet' ? 'iPadOS' : 'Android',
        path: '/',
        isUniqueSession: Math.random() > 0.3,
      });
    }
  }

  return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Mengambil ringkasan statistik dan agregasi data untuk visualisasi grafik
 */
export function getAnalyticsSummary(): {
  isRealMode: boolean;
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  weeklyViews: number;
  dailyTrends: {
    date: string;
    formattedDate: string;
    dayName: string;
    views: number;
    unique: number;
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
  recentLogs: WebVisitLog[];
} {
  if (typeof window === 'undefined') {
    return {
      isRealMode: false,
      totalViews: 0,
      uniqueVisitors: 0,
      todayViews: 0,
      weeklyViews: 0,
      dailyTrends: [],
      devices: [],
      browsers: [],
      recentLogs: [],
    };
  }

  const isRealMode = localStorage.getItem(STORAGE_KEY_MODE) === 'real';
  let visitors: WebVisitLog[] = [];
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
  const uniqueVisitors = visitors.filter((v) => v.isUniqueSession).length || Math.round(totalViews * 0.75);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayViews = visitors.filter((v) => v.date === todayStr).length;

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const sevenDaysAgoStr = sevenDaysAgo.toISOString().split('T')[0];
  const weeklyViews = visitors.filter((v) => v.date >= sevenDaysAgoStr).length;

  // 1. Agregasi Tren Kunjungan Harian (14 Hari Terakhir)
  const dailyMap: Record<string, { views: number; unique: number }> = {};
  const now = new Date();
  const dayNamesIndo = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNamesIndo = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    dailyMap[dateStr] = { views: 0, unique: 0 };
  }

  visitors.forEach((v) => {
    if (dailyMap[v.date]) {
      dailyMap[v.date].views++;
      if (v.isUniqueSession) dailyMap[v.date].unique++;
    }
  });

  const dailyTrends = Object.keys(dailyMap)
    .sort()
    .map((dateStr) => {
      const parts = dateStr.split('-');
      const dObj = new Date(dateStr + 'T00:00:00');
      const dayName = dayNamesIndo[dObj.getDay()] || '';
      const day = parts[2];
      const month = monthNamesIndo[parseInt(parts[1], 10) - 1] || parts[1];
      return {
        date: dateStr,
        formattedDate: `${day} ${month}`,
        dayName,
        views: dailyMap[dateStr].views,
        unique: dailyMap[dateStr].unique || Math.round(dailyMap[dateStr].views * 0.8),
      };
    });

  // 2. Agregasi Perangkat (Devices)
  const deviceMap: Record<string, number> = { Mobile: 0, Desktop: 0, Tablet: 0 };
  visitors.forEach((v) => {
    deviceMap[v.device] = (deviceMap[v.device] || 0) + 1;
  });

  const devices = [
    {
      label: 'Smartphone / HP',
      count: deviceMap.Mobile || 0,
      percentage: totalViews > 0 ? Math.round(((deviceMap.Mobile || 0) / totalViews) * 100) : 0,
      icon: 'ri-smartphone-line',
    },
    {
      label: 'Laptop / PC Komputer',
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

  // 3. Agregasi Browser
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
    todayViews,
    weeklyViews,
    dailyTrends,
    devices,
    browsers,
    recentLogs: visitors.slice(0, 30),
  };
}

/**
 * Mengatur mode analitik: 'real' (murni data nyata dari 0) atau 'demo' (baseline visual)
 */
export function setAnalyticsMode(mode: 'real' | 'demo'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_MODE, mode);
  if (mode === 'real') {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify([]));
  } else {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(generateRealisticBaselineData()));
  }
}

/**
 * Mereset hitungan kunjungan
 */
export function resetAnalyticsData(): void {
  if (typeof window === 'undefined') return;
  const isReal = localStorage.getItem(STORAGE_KEY_MODE) === 'real';
  if (isReal) {
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify([]));
  } else {
    const baseline = generateRealisticBaselineData();
    localStorage.setItem(STORAGE_KEY_VISITORS, JSON.stringify(baseline));
  }
}

/**
 * Mengambil daftar pesan formulir
 */
export function getSavedContactMessages(): StoredMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MESSAGES);
    if (!raw) return [];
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
