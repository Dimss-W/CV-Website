'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { recordVisitorHit } from '@/lib/analytics';

/**
 * Komponen pelacak kunjungan website.
 * HANYA mencatat jika pengunjung membuka link utama CV (dimaswijanarko.me).
 * TIDAK AKAN mencatat jika Anda membuka atau me-refresh halaman /dashboard atau /analytics!
 */
export default function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    // Pastikan hanya halaman utama portofolio CV yang dihitung
    if (pathname === '/' || pathname === '') {
      recordVisitorHit();
    }
  }, [pathname]);

  return null;
}
