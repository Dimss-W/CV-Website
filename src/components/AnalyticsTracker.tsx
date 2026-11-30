'use client';

import { useEffect } from 'react';
import { recordVisitorHit } from '@/lib/analytics';

/**
 * Komponen tak terlihat untuk mencatat analitik trafik pengunjung portofolio
 * Otomatis mendeteksi sumber (Instagram, LinkedIn, Web Browser Langsung, WhatsApp, dll)
 */
export default function AnalyticsTracker() {
  useEffect(() => {
    // Jalankan pencatatan saat halaman dimuat di browser
    recordVisitorHit();
  }, []);

  return null;
}
