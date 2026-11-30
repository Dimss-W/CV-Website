'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  getAnalyticsSummary,
  getSavedContactMessages,
  deleteSavedMessage,
  resetAnalyticsData,
  setAnalyticsMode,
  StoredMessage,
} from '@/lib/analytics';

export default function AnalyticsDashboardPage() {
  const [data, setData] = useState<ReturnType<typeof getAnalyticsSummary> | null>(null);
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'traffic' | 'messages'>('traffic');

  const loadData = () => {
    setIsRefreshing(true);
    const summary = getAnalyticsSummary();
    const msgs = getSavedContactMessages();
    setData(summary);
    setMessages(msgs);
    setTimeout(() => setIsRefreshing(false), 300);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDeleteMsg = (id: string) => {
    deleteSavedMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetData = () => {
    if (confirm('Apakah Anda yakin ingin mereset data statistik kunjungan?')) {
      resetAnalyticsData();
      loadData();
    }
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#07090E] text-white flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <i className="ri-loader-4-line animate-spin text-3xl text-emerald-400" />
          <p className="text-sm font-mono text-zinc-400">Memuat Pemantauan Trafik dimaswijanarko.me...</p>
        </div>
      </div>
    );
  }

  // Perhitungan SVG Area/Line Chart Tren Harian (14 Hari Terakhir)
  const maxTrendView = Math.max(...data.dailyTrends.map((d) => d.views), 10);
  const chartWidth = 720;
  const chartHeight = 230;
  const paddingX = 42;
  const paddingY = 32;
  const stepX = (chartWidth - paddingX * 2) / Math.max(data.dailyTrends.length - 1, 1);

  const points = data.dailyTrends.map((item, index) => {
    const x = paddingX + index * stepX;
    const y = chartHeight - paddingY - (item.views / maxTrendView) * (chartHeight - paddingY * 2);
    return { x, y, ...item };
  });

  const pathD = points.reduce((acc, curr, index) => {
    return `${acc} ${index === 0 ? 'M' : 'L'} ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }, '');

  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(chartHeight - paddingY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(chartHeight - paddingY).toFixed(1)} Z`
    : '';

  return (
    <div className="min-h-screen bg-[#07090E] text-zinc-100 font-sans antialiased selection:bg-emerald-500/20 selection:text-emerald-300">
      
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-30 bg-[#0B0F19]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center font-bold text-black text-sm shadow-lg shadow-emerald-500/10">
            DW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Monitoring Trafik Pengunjung Web
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                dimaswijanarko.me
              </span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400">
              Pemantauan jumlah orang yang mengakses tautan website Dimas Wijanarko
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mode Switcher */}
          <button
            onClick={() => {
              const newMode = data.isRealMode ? 'demo' : 'real';
              setAnalyticsMode(newMode);
              loadData();
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all flex items-center gap-1.5 ${
              data.isRealMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
                : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:bg-zinc-700'
            }`}
            title="Klik untuk beralih mode data"
          >
            <i className={data.isRealMode ? 'ri-shield-check-line text-emerald-400' : 'ri-flask-line text-amber-400'} />
            <span className="hidden md:inline">
              {data.isRealMode ? 'Mode: 100% Data Riil' : 'Mode: Baseline Demo'}
            </span>
            <span className="text-[10px] opacity-75 underline ml-0.5 hidden sm:inline">
              ({data.isRealMode ? 'Ganti ke Demo' : 'Ubah ke Data Riil / Mulai 0'})
            </span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-medium transition-all flex items-center gap-1.5"
            title="Segarkan Data"
          >
            <i className={`ri-refresh-line ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Back to CV */}
          <Link
            href="/"
            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
          >
            <i className="ri-arrow-left-line" />
            <span>Ke Portofolio CV</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Navigation Tabs (Grafik Kunjungan vs Pesan Masuk) */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
          <button
            onClick={() => setActiveTab('traffic')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'traffic'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-line-chart-line text-emerald-400" />
            <span>Grafik &amp; Statistik Kunjungan Web</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 relative ${
              activeTab === 'messages'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-mail-line text-amber-400" />
            <span>Kotak Masuk Form Kontak</span>
            {messages.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-black text-[10px] font-bold">
                {messages.length}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'traffic' && (
          <>
            {/* 4 Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              
              {/* Card 1: Total Kunjungan */}
              <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
                  <span>Total Kunjungan</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <i className="ri-eye-line" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {data.totalViews.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-mono text-zinc-400">kali dibuka</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Total pageview link dimaswijanarko.me</p>
              </div>

              {/* Card 2: Pengunjung Unik */}
              <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
                  <span>Pengunjung Unik</span>
                  <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <i className="ri-user-smile-line" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {data.uniqueVisitors.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-mono text-cyan-400">orang</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Estimasi individu berbeda yang mengakses</p>
              </div>

              {/* Card 3: Kunjungan Hari Ini */}
              <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
                  <span>Kunjungan Hari Ini</span>
                  <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <i className="ri-calendar-check-line" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {data.todayViews.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-mono text-amber-400">hari ini</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Aktivitas akses 24 jam terakhir</p>
              </div>

              {/* Card 4: Kunjungan 7 Hari Terakhir */}
              <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
                <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
                  <span>Akses 7 Hari Terakhir</span>
                  <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <i className="ri-bar-chart-grouped-line" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                    {data.weeklyViews.toLocaleString('id-ID')}
                  </span>
                  <span className="text-xs font-mono text-purple-400">minggu ini</span>
                </div>
                <p className="text-[11px] text-zinc-500 mt-1">Total orang mengakses 1 minggu ini</p>
              </div>

            </div>

            {/* Main Interactive Chart: Berapa Orang yang Akses dimaswijanarko.me per Hari */}
            <div className="p-6 sm:p-7 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <span>Grafik Kunjungan Harian ke dimaswijanarko.me</span>
                    <span className="text-xs font-mono font-normal text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                      14 Hari Terakhir
                    </span>
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1">
                    Memantau dinamika jumlah orang yang membuka link website Anda setiap harinya
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 inline-block"></span>
                    Jumlah Kunjungan
                  </span>
                </div>
              </div>

              {/* SVG Area & Curve Line Chart */}
              <div className="w-full overflow-x-auto no-scrollbar pt-3">
                <div className="min-w-[550px]">
                  <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                    <defs>
                      <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Horizontal Grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
                      const yVal = chartHeight - paddingY - pct * (chartHeight - paddingY * 2);
                      return (
                        <g key={i}>
                          <line
                            x1={paddingX}
                            y1={yVal}
                            x2={chartWidth - paddingX}
                            y2={yVal}
                            stroke="#27272A"
                            strokeDasharray="4 4"
                            strokeWidth="1"
                          />
                          <text
                            x={paddingX - 12}
                            y={yVal + 3.5}
                            fill="#71717A"
                            fontSize="10"
                            fontFamily="monospace"
                            textAnchor="end"
                          >
                            {Math.round(pct * maxTrendView)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Area Fill */}
                    <path d={areaD} fill="url(#trafficGradient)" />

                    {/* Curve Line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Interactive Points on Hover */}
                    {points.map((pt, i) => (
                      <g key={i} className="group cursor-pointer">
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="5"
                          className="fill-emerald-400 stroke-[#0D111A] stroke-2 group-hover:r-7 transition-all"
                        />
                        {/* Hover Tooltip Card */}
                        <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <rect
                            x={pt.x - 48}
                            y={pt.y - 44}
                            width="96"
                            height="32"
                            rx="8"
                            fill="#18181B"
                            stroke="#3F3F46"
                            strokeWidth="1"
                          />
                          <text
                            x={pt.x}
                            y={pt.y - 28}
                            fill="#A1A1AA"
                            fontSize="9"
                            fontFamily="sans-serif"
                            textAnchor="middle"
                          >
                            {pt.dayName}, {pt.formattedDate}
                          </text>
                          <text
                            x={pt.x}
                            y={pt.y - 16}
                            fill="#34D399"
                            fontSize="11"
                            fontWeight="bold"
                            textAnchor="middle"
                          >
                            {pt.views} Orang Akses
                          </text>
                        </g>

                        {/* Date & Day Label on X Axis */}
                        <text
                          x={pt.x}
                          y={chartHeight - 12}
                          fill="#A1A1AA"
                          fontSize="9"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          {pt.dayName}
                        </text>
                        <text
                          x={pt.x}
                          y={chartHeight - 1}
                          fill="#71717A"
                          fontSize="8"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          {pt.formattedDate.split(' ')[0]}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400 font-mono border-t border-zinc-800/80 pt-3 mt-3 gap-2">
                <span>💡 Arahkan kursor / sentuh titik grafik di atas untuk melihat detail per tanggal</span>
                <span>Domain Link: <strong className="text-white">dimaswijanarko.me</strong></span>
              </div>
            </div>

            {/* Split Section: Device & Recent Visits */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column (5 cols): Perangkat yang Mengakses */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Perangkat yang Digunakan Pengunjung
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Rasio orang yang membuka melalui HP smartphone vs Komputer Laptop
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {data.devices.map((dev) => (
                    <div key={dev.label} className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-sm">
                            <i className={dev.icon} />
                          </div>
                          <span className="font-semibold text-white">{dev.label}</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="text-zinc-400 text-xs">{dev.count} sesi</span>
                          <span className="font-bold text-white text-xs">{dev.percentage}%</span>
                        </div>
                      </div>

                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                          style={{ width: `${Math.max(dev.percentage, 3)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Browser list */}
                <div className="border-t border-zinc-800/80 pt-4 mt-2">
                  <span className="text-xs font-mono uppercase text-zinc-400 block mb-2">
                    Browser Populer
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {data.browsers.map((b) => (
                      <span
                        key={b.label}
                        className="px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-800 text-[11px] font-mono text-zinc-300 flex items-center gap-1.5"
                      >
                        <i className="ri-compass-3-line text-emerald-400" />
                        <span>{b.label} ({b.percentage}%)</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column (7 cols): Riwayat Akses Terkini */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Riwayat Orang yang Baru Mengakses
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Waktu dan perangkat saat tautan dimaswijanarko.me dibuka
                    </p>
                  </div>
                  <span className="text-xs font-mono text-zinc-400">
                    {data.recentLogs.length} Entri Terakhir
                  </span>
                </div>

                <div className="overflow-x-auto no-scrollbar border border-zinc-800 rounded-xl">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-zinc-900/80 text-zinc-400 uppercase text-[10px] border-b border-zinc-800">
                      <tr>
                        <th className="py-2.5 px-4">Waktu Akses (WIB)</th>
                        <th className="py-2.5 px-4">Perangkat</th>
                        <th className="py-2.5 px-4">Sistem Operasi</th>
                        <th className="py-2.5 px-4">Browser</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {data.recentLogs.slice(0, 15).map((log) => {
                        const visitDate = new Date(log.timestamp);
                        const timeStr = visitDate.toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        });
                        const dateStr = visitDate.toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                        });

                        return (
                          <tr key={log.id} className="hover:bg-zinc-800/30 transition-colors">
                            <td className="py-2.5 px-4 text-zinc-300 whitespace-nowrap">
                              <span className="text-white font-semibold">{timeStr}</span>
                              <span className="text-zinc-500 text-[10px] ml-1.5">{dateStr}</span>
                            </td>
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 text-zinc-200">
                                <i
                                  className={
                                    log.device === 'Mobile'
                                      ? 'ri-smartphone-line text-emerald-400'
                                      : log.device === 'Tablet'
                                      ? 'ri-tablet-line text-blue-400'
                                      : 'ri-computer-line text-purple-400'
                                  }
                                />
                                <span>{log.device}</span>
                              </span>
                            </td>
                            <td className="py-2.5 px-4 text-zinc-400 whitespace-nowrap">
                              {log.os}
                            </td>
                            <td className="py-2.5 px-4 text-zinc-300 whitespace-nowrap">
                              {log.browser}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between text-xs text-zinc-500 font-mono pt-1">
                  <span>Pencatatan berjalan otomatis di latar belakang</span>
                  <button
                    onClick={handleResetData}
                    className="text-zinc-500 hover:text-zinc-300 underline text-[11px] transition-colors"
                  >
                    Reset Hitungan
                  </button>
                </div>
              </div>

            </div>
          </>
        )}

        {/* Tab 2: Kotak Masuk Pesan Form */}
        {activeTab === 'messages' && (
          <div className="p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Kotak Masuk Pesan Formulir Website
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Daftar pesan yang dikirimkan pengunjung melalui formulir kontak portofolio Anda
                </p>
              </div>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                Total: {messages.length} Pesan
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-zinc-800 rounded-2xl">
                <i className="ri-inbox-line text-4xl text-zinc-600 block mb-2" />
                <p className="text-sm text-zinc-400">Belum ada pesan yang tersimpan di arsip formulir.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const dateStr = new Date(msg.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={msg.id}
                      className="p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 transition-all space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800/80 pb-3">
                        <div>
                          <h4 className="text-sm font-bold text-white flex items-center gap-2">
                            <span>{msg.sender_name}</span>
                            <span className="text-xs font-mono font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              {msg.sender_email}
                            </span>
                          </h4>
                          <span className="text-[11px] font-mono text-zinc-500">{dateStr}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${msg.sender_email}?subject=Re:%20${encodeURIComponent(msg.subject)}`}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs transition-colors flex items-center gap-1.5"
                          >
                            <i className="ri-reply-line" />
                            <span>Balas Email</span>
                          </a>

                          <button
                            onClick={() => handleDeleteMsg(msg.id)}
                            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-red-950 text-zinc-400 hover:text-red-400 border border-zinc-700 transition-colors"
                            title="Hapus Pesan"
                          >
                            <i className="ri-delete-bin-line text-sm" />
                          </button>
                        </div>
                      </div>

                      <div className="text-xs sm:text-sm text-zinc-300 leading-relaxed bg-black/40 p-3.5 rounded-xl border border-zinc-800/60 whitespace-pre-wrap">
                        {msg.message}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}
