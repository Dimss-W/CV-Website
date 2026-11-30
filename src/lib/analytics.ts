// Real-Time Visitor Traffic & Analytics Engine for dimaswijanarko.me
// 100% Data Nyata (Zero Dummy Data)
import { supabase } from './supabaseClient';

export interface RealtimeVisitLog {
  id: string;
  timestamp: string; // ISO string
  timeWIB: string; // Format: "14:05:32 WIB"
  dateWIB: string; // Format: "30 Nov 2026"
  dateKey: string; // Format: "YYYY-MM-DD"
  device: 'Smartphone / HP' | 'Laptop / PC Komputer' | 'Tablet / iPad';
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
  timeWIB: string;
  dateWIB: string;
}

const STORAGE_KEY_VISITS = 'dimas_realtime_traffic_v3';
const STORAGE_KEY_MESSAGES = 'dimas_contact_messages';
const SESSION_LOCK_KEY = 'dimas_session_visit_recorded_v1';
const LAST_VISIT_TIME_KEY = 'dimas_last_visit_timestamp_v1';
const BROADCAST_CHANNEL_NAME = 'dimas_traffic_sync_channel';
const VISIT_COOLDOWN_MS = 30 * 60 * 1000; // 30 menit sesi aktif per perangkat

/**
 * Mendapatkan format waktu dalam Zona Waktu Indonesia Barat (WIB / Asia/Jakarta)
 */
export function getWIBDateTime(dateObj: Date = new Date()): {
  timeWIB: string;
  dateWIB: string;
  dateKey: string;
} {
  try {
    const timeFormatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const dateFormatter = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const timeStr = timeFormatter.format(dateObj).replace(/\./g, ':');
    const dateStr = dateFormatter.format(dateObj);

    // Format YYYY-MM-DD untuk perbandingan harian
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;

    return {
      timeWIB: `${timeStr} WIB`,
      dateWIB: dateStr,
      dateKey,
    };
  } catch {
    const timeStr = dateObj.toTimeString().split(' ')[0];
    return {
      timeWIB: `${timeStr} WIB`,
      dateWIB: dateObj.toDateString(),
      dateKey: dateObj.toISOString().split('T')[0],
    };
  }
}

/**
 * Mendeteksi detail Perangkat, Sistem Operasi, dan Browser secara presisi
 */
export function detectVisitorDetails(): {
  device: 'Smartphone / HP' | 'Laptop / PC Komputer' | 'Tablet / iPad';
  browser: string;
  os: string;
} {
  if (typeof window === 'undefined') {
    return {
      device: 'Laptop / PC Komputer',
      browser: 'Google Chrome',
      os: 'Windows',
    };
  }

  const ua = navigator.userAgent;

  // 1. Deteksi Sistem Operasi (OS)
  let os = 'Lainnya';
  if (/iPhone/i.test(ua)) os = 'iOS (iPhone)';
  else if (/iPad/i.test(ua)) os = 'iPadOS (iPad)';
  else if (/Android/i.test(ua)) os = 'Android';
  else if (/Windows NT 10.0/i.test(ua)) os = 'Windows 10/11';
  else if (/Windows NT/i.test(ua)) os = 'Windows PC';
  else if (/Macintosh|Mac OS X/i.test(ua)) os = 'macOS (Apple Mac)';
  else if (/Linux/i.test(ua)) os = 'Linux';

  // 2. Deteksi Perangkat (Device)
  let device: 'Smartphone / HP' | 'Laptop / PC Komputer' | 'Tablet / iPad' = 'Laptop / PC Komputer';
  const isTablet = /(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua);
  const isMobile = /Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Opera M(obi|ini)/i.test(ua) || window.innerWidth < 768;

  if (isTablet) {
    device = 'Tablet / iPad';
  } else if (isMobile) {
    device = 'Smartphone / HP';
  } else {
    device = 'Laptop / PC Komputer';
  }

  // 3. Deteksi Browser
  let browser = 'Browser Web';
  if (ua.includes('Instagram')) {
    browser = 'Instagram Browser';
  } else if (ua.includes('LinkedInApp')) {
    browser = 'LinkedIn Browser';
  } else if (ua.includes('Edg/')) {
    browser = 'Microsoft Edge';
  } else if (ua.includes('Chrome/') && !ua.includes('Edg/')) {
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
 * Mencatat kunjungan baru secara REAL-TIME (Zero Dummy Data)
 * Dilengkapi proteksi anti-spam refresh: jika 1 perangkat me-refresh halaman,
 * kunjungan TIDAK akan terus bertambah.
 */
export function recordVisitorHit(): void {
  if (typeof window === 'undefined') return;

  try {
    const currentPath = window.location.pathname || '/';
    // 1. HANYA rekam jika membuka halaman utama CV (dimaswijanarko.me / path '/')
    // JANGAN PERNAH rekam jika yang dibuka adalah halaman /dashboard atau /analytics!
    if (currentPath.startsWith('/dashboard') || currentPath.startsWith('/analytics')) {
      return;
    }

    const isSessionActive = sessionStorage.getItem(SESSION_LOCK_KEY);
    const lastVisitStr = localStorage.getItem(LAST_VISIT_TIME_KEY);
    const nowTime = Date.now();

    // 2. Jika pengguna me-refresh halaman di tab/sesi yang sama -> ABAIKAN, JANGAN TAMBAH
    if (isSessionActive) {
      return;
    }

    // 3. Jika perangkat yang sama berkunjung kembali dalam jeda < 30 menit -> ABAIKAN
    if (lastVisitStr) {
      const lastVisitTime = parseInt(lastVisitStr, 10);
      if (!isNaN(lastVisitTime) && nowTime - lastVisitTime < VISIT_COOLDOWN_MS) {
        sessionStorage.setItem(SESSION_LOCK_KEY, 'true');
        return;
      }
    }

    // Kunci sesi peramban dan tandai waktu kunjungan perangkat
    sessionStorage.setItem(SESSION_LOCK_KEY, 'true');
    localStorage.setItem(LAST_VISIT_TIME_KEY, nowTime.toString());

    const { device, browser, os } = detectVisitorDetails();
    const now = new Date(nowTime);
    const { timeWIB, dateWIB, dateKey } = getWIBDateTime(now);

    const newEntry: RealtimeVisitLog = {
      id: 'visit_' + nowTime + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: now.toISOString(),
      timeWIB,
      dateWIB,
      dateKey,
      device,
      browser,
      os,
      path: window.location.pathname || '/',
      isUniqueSession: true,
    };

    // Ambil data murni (tanpa dummy baseline sama sekali)
    const existingRaw = localStorage.getItem(STORAGE_KEY_VISITS);
    const visitors: RealtimeVisitLog[] = existingRaw ? JSON.parse(existingRaw) : [];

    // Sisipkan kunjungan nyata baru di urutan paling awal
    visitors.unshift(newEntry);

    // Batasi 300 riwayat terbaru
    if (visitors.length > 300) {
      visitors.length = 300;
    }

    localStorage.setItem(STORAGE_KEY_VISITS, JSON.stringify(visitors));

    // Sinkronisasi realtime antar tab/halaman via BroadcastChannel
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const bc = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        bc.postMessage({ type: 'NEW_VISIT', data: newEntry });
        bc.close();
      }
    } catch {}

    // Kirim event custom di window
    window.dispatchEvent(new CustomEvent('dimas_realtime_visit', { detail: newEntry }));

    // Simpan juga ke database Supabase tabel 'visitor_analytics' (jika Supabase aktif)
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
    console.warn('Gagal mencatat kunjungan realtime:', err);
  }
}

/**
 * Mengambil ringkasan statistik dan agregasi data murni (100% REAL)
 * Otomatis mengambil data dari Cloud Database Supabase (agar HP Android & iOS terdeteksi)
 * dengan fallback ke penyimpanan lokal browser.
 */
export async function fetchRealtimeAnalyticsSummary(): Promise<{
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  dailyTrends: {
    date: string;
    formattedDate: string;
    dayName: string;
    views: number;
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
  recentLogs: RealtimeVisitLog[];
}> {
  let visitors: RealtimeVisitLog[] = [];

  // 1. Ambil data dari Cloud Supabase jika terhubung (sehingga mencakup Android, iOS, Laptop dll)
  if (supabase) {
    try {
      const { data: cloudData, error } = await supabase
        .from('visitor_analytics')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(300);

      if (!error && cloudData && cloudData.length > 0) {
        visitors = cloudData.map((row: {
          id: string;
          created_at: string;
          device?: string;
          browser?: string;
          os?: string;
          path?: string;
        }) => {
          const dt = new Date(row.created_at);
          const { timeWIB, dateWIB, dateKey } = getWIBDateTime(dt);
          return {
            id: row.id,
            timestamp: row.created_at,
            timeWIB,
            dateWIB,
            dateKey,
            device: (row.device || 'Laptop / PC Komputer') as 'Smartphone / HP' | 'Laptop / PC Komputer' | 'Tablet / iPad',
            browser: row.browser || 'Browser Web',
            os: row.os || 'Lainnya',
            path: row.path || '/',
            isUniqueSession: true,
          };
        });

        // Simpan salinan di localStorage sebagai cadangan
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_VISITS, JSON.stringify(visitors));
        }
      }
    } catch (e) {
      console.warn('Supabase fetch visitors error:', e);
    }
  }

  // 2. Jika Supabase belum mengembalikan data, baca dari localStorage
  if (visitors.length === 0 && typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VISITS);
      visitors = raw ? JSON.parse(raw) : [];
    } catch {
      visitors = [];
    }
  }

  return computeAnalyticsSummary(visitors);
}

/**
 * Fungsi kalkulasi metrik analitik dari daftar pengunjung
 */
export function computeAnalyticsSummary(visitors: RealtimeVisitLog[]) {
  const totalViews = visitors.length;
  const uniqueVisitors = visitors.filter((v) => v.isUniqueSession).length;

  const { dateKey: todayKey } = getWIBDateTime(new Date());
  const todayViews = visitors.filter((v) => v.dateKey === todayKey).length;

  // Agregasi Tren Kunjungan Harian (7 Hari Terakhir Murni)
  const dailyMap: Record<string, number> = {};
  const dayNamesIndo = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const monthNamesIndo = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const { dateKey } = getWIBDateTime(d);
    dailyMap[dateKey] = 0;
  }

  visitors.forEach((v) => {
    if (dailyMap[v.dateKey] !== undefined) {
      dailyMap[v.dateKey]++;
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
        views: dailyMap[dateStr],
      };
    });

  // Agregasi Perangkat
  const deviceCounts: Record<string, number> = {
    'Smartphone / HP': 0,
    'Laptop / PC Komputer': 0,
    'Tablet / iPad': 0,
  };
  visitors.forEach((v) => {
    if (deviceCounts[v.device] !== undefined) {
      deviceCounts[v.device]++;
    }
  });

  const devices = [
    {
      label: 'Smartphone / HP',
      count: deviceCounts['Smartphone / HP'],
      percentage: totalViews > 0 ? Math.round((deviceCounts['Smartphone / HP'] / totalViews) * 100) : 0,
      icon: 'ri-smartphone-line',
    },
    {
      label: 'Laptop / PC Komputer',
      count: deviceCounts['Laptop / PC Komputer'],
      percentage: totalViews > 0 ? Math.round((deviceCounts['Laptop / PC Komputer'] / totalViews) * 100) : 0,
      icon: 'ri-computer-line',
    },
    {
      label: 'Tablet / iPad',
      count: deviceCounts['Tablet / iPad'],
      percentage: totalViews > 0 ? Math.round((deviceCounts['Tablet / iPad'] / totalViews) * 100) : 0,
      icon: 'ri-tablet-line',
    },
  ];

  // Agregasi Browser
  const browserCounts: Record<string, number> = {};
  visitors.forEach((v) => {
    browserCounts[v.browser] = (browserCounts[v.browser] || 0) + 1;
  });

  const browsers = Object.keys(browserCounts)
    .map((label) => ({
      label,
      count: browserCounts[label],
      percentage: totalViews > 0 ? Math.round((browserCounts[label] / totalViews) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalViews,
    uniqueVisitors,
    todayViews,
    dailyTrends,
    devices,
    browsers,
    recentLogs: visitors.slice(0, 50),
  };
}

/**
 * Mengambil ringkasan secara synchronous dari local memory/cache
 */
export function getRealtimeAnalyticsSummary() {
  if (typeof window === 'undefined') {
    return computeAnalyticsSummary([]);
  }
  let visitors: RealtimeVisitLog[] = [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_VISITS);
    visitors = raw ? JSON.parse(raw) : [];
  } catch {
    visitors = [];
  }
  return computeAnalyticsSummary(visitors);
}

/**
 * Mengambil daftar pesan formulir dari Supabase Cloud (dengan fallback lokal)
 */
export async function fetchRealtimeMessages(): Promise<StoredMessage[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (!error && data && data.length > 0) {
        const msgs = data.map((row: {
          id: string;
          sender_name: string;
          sender_email: string;
          subject?: string;
          message: string;
          created_at: string;
        }) => {
          const dt = new Date(row.created_at);
          const { timeWIB, dateWIB } = getWIBDateTime(dt);
          return {
            id: row.id,
            sender_name: row.sender_name,
            sender_email: row.sender_email,
            subject: row.subject || 'Pesan dari Form Portofolio',
            message: row.message,
            created_at: row.created_at,
            timeWIB,
            dateWIB,
          };
        });
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(msgs));
        }
        return msgs;
      }
    } catch (e) {
      console.warn('Supabase fetch messages error:', e);
    }
  }

  return getSavedContactMessages();
}

/**
 * Mengambil daftar pesan yang dikirim lewat formulir
 */
export function getSavedContactMessages(): StoredMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_MESSAGES);
    if (!raw) return [];
    const list: StoredMessage[] = JSON.parse(raw);
    // Bersihkan otomatis pesan contoh dummy awal (PT Mitra Solusi Digital) jika masih tersisa di browser
    const cleaned = list.filter((m) => m.id !== 'msg_sample_1' && m.sender_name !== 'PT Mitra Solusi Digital');
    if (cleaned.length !== list.length) {
      localStorage.setItem(STORAGE_KEY_MESSAGES, JSON.stringify(cleaned));
    }
    return cleaned;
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
    window.dispatchEvent(new Event('dimas_messages_updated'));

    if (supabase) {
      Promise.resolve(supabase.from('messages').delete().eq('id', id)).catch(() => {});
    }
  } catch (e) {
    console.error(e);
  }
}

/**
 * Mereset seluruh data analitik ke 0 murni
 */
export function clearAllAnalyticsData(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY_VISITS, JSON.stringify([]));
  localStorage.removeItem(LAST_VISIT_TIME_KEY);
  sessionStorage.removeItem(SESSION_LOCK_KEY);
  window.dispatchEvent(new Event('dimas_realtime_cleared'));

  if (supabase) {
    Promise.resolve(
      supabase.from('visitor_analytics').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    ).catch(() => {});
  }
}
