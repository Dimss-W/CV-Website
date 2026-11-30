'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  getAnalyticsSummary,
  getSavedContactMessages,
  deleteSavedMessage,
  resetAnalyticsData,
  setAnalyticsMode,
  TrafficSourceKey,
  TRAFFIC_SOURCES,
  StoredMessage,
} from '@/lib/analytics';

export default function AnalyticsDashboardPage() {
  const [activeTab, setActiveTab] = useState<'traffic' | 'sources' | 'messages' | 'campaign'>('traffic');
  const [sourceFilter, setSourceFilter] = useState<'all' | TrafficSourceKey>('all');
  const [data, setData] = useState<ReturnType<typeof getAnalyticsSummary> | null>(null);
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = () => {
    setIsRefreshing(true);
    const summary = getAnalyticsSummary();
    const msgs = getSavedContactMessages();
    setData(summary);
    setMessages(msgs);
    setTimeout(() => setIsRefreshing(false), 400);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCopyLink = (url: string, label: string) => {
    navigator.clipboard.writeText(url);
    setCopySuccess(label);
    setTimeout(() => setCopySuccess(null), 2500);
  };

  const handleDeleteMsg = (id: string) => {
    deleteSavedMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetData = () => {
    if (confirm('Apakah Anda yakin ingin mereset dan memuat ulang baseline data analitik?')) {
      resetAnalyticsData();
      loadData();
    }
  };

  const filteredLogs = useMemo(() => {
    if (!data) return [];
    if (sourceFilter === 'all') return data.recentLogs;
    return data.recentLogs.filter((log) => log.source === sourceFilter);
  }, [data, sourceFilter]);

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0A0D14] text-white flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <i className="ri-loader-4-line animate-spin text-3xl text-emerald-400" />
          <p className="text-sm font-mono text-zinc-400">Memuat Dashboard Analitik Dimas Wijanarko...</p>
        </div>
      </div>
    );
  }

  // Perhitungan SVG Donut Chart
  let cumulativeAngle = 0;
  const donutSlices = data.sources
    .filter((s) => s.percentage > 0)
    .map((s) => {
      const angle = (s.percentage / 100) * 360;
      const startAngle = cumulativeAngle;
      cumulativeAngle += angle;
      return {
        ...s,
        startAngle,
        angle,
      };
    });

  // Perhitungan SVG Area/Line Chart Tren Harian
  const maxTrendView = Math.max(...data.dailyTrends.map((d) => d.views), 10);
  const chartWidth = 700;
  const chartHeight = 220;
  const paddingX = 40;
  const paddingY = 30;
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
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#0B0F19]/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-600 flex items-center justify-center font-bold text-black text-sm shadow-lg shadow-emerald-500/10">
            DW
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Visitor Traffic &amp; Source Analytics
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Live Hub
              </span>
            </div>
            <p className="text-[11px] font-mono text-zinc-400">
              Dashboard Khusus Dimas Wijanarko • Terpisah dari CV Publik
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              const newMode = data.isRealMode ? 'demo' : 'real';
              setAnalyticsMode(newMode);
              loadData();
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-medium transition-all flex items-center gap-1.5 ${
              data.isRealMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
                : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
            }`}
            title="Klik untuk beralih antara data riil dan data demo visual"
          >
            <i className={data.isRealMode ? 'ri-shield-check-line' : 'ri-flask-line'} />
            <span className="hidden md:inline">
              {data.isRealMode ? 'Mode: 100% Data Riil' : 'Mode: Baseline Demo'}
            </span>
            <span className="text-[10px] opacity-80 underline ml-0.5 hidden sm:inline">
              ({data.isRealMode ? 'Ganti ke Demo' : 'Ubah ke Riil Mulai 0'})
            </span>
          </button>

          <button
            onClick={loadData}
            disabled={isRefreshing}
            className="px-3 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-medium transition-all flex items-center gap-1.5"
            title="Segarkan Data"
          >
            <i className={`ri-refresh-line ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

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
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-3 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('traffic')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'traffic'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-line-chart-line text-emerald-400" />
            <span>Grafik &amp; Sumber Trafik</span>
          </button>

          <button
            onClick={() => setActiveTab('sources')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'sources'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-pie-chart-2-line text-blue-400" />
            <span>Rincian Sumber (Web, IG, LinkedIn)</span>
          </button>

          <button
            onClick={() => setActiveTab('campaign')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 ${
              activeTab === 'campaign'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-links-line text-pink-400" />
            <span>Generator Link Bio Khusus</span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shrink-0 relative ${
              activeTab === 'messages'
                ? 'bg-zinc-800 text-white shadow-sm border border-zinc-700'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
            }`}
          >
            <i className="ri-mail-unread-line text-amber-400" />
            <span>Kotak Masuk Form</span>
            {messages.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-emerald-500 text-black text-[10px] font-bold">
                {messages.length}
              </span>
            )}
          </button>
        </div>

        {/* 4 Summary Metric Cards */}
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
              <span className="text-xs font-mono text-emerald-400 flex items-center">
                <i className="ri-arrow-up-line" /> +14.2%
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Total pageviews akumulasi</p>
          </div>

          {/* Card 2: Pengunjung Unik */}
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
              <span>Pengunjung Unik</span>
              <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <i className="ri-user-star-line" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {data.uniqueVisitors.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-mono text-zinc-400">
                ({Math.round((data.uniqueVisitors / Math.max(data.totalViews, 1)) * 100)}%)
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Sesi pengguna unik</p>
          </div>

          {/* Card 3: Sumber Trafik Teratas */}
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
              <span>Sumber Terbanyak</span>
              <div className="w-7 h-7 rounded-lg bg-pink-500/10 text-pink-400 flex items-center justify-center">
                <i className="ri-fire-line" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-bold text-white truncate">
                {data.sources[0]?.label || 'LinkedIn'}
              </span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-zinc-800 text-emerald-400 border border-zinc-700">
                {data.sources[0]?.percentage || 0}%
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              {data.sources[0]?.count || 0} kunjungan masuk
            </p>
          </div>

          {/* Card 4: Rasio Mobile vs Desktop */}
          <div className="p-5 rounded-2xl bg-[#0D111A] border border-zinc-800/80 hover:border-zinc-700 transition-all">
            <div className="flex items-center justify-between text-zinc-400 text-xs font-mono uppercase mb-2">
              <span>Rasio Mobile</span>
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <i className="ri-smartphone-line" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {data.devices[0]?.percentage || 0}%
              </span>
              <span className="text-xs font-mono text-zinc-400">
                {data.devices[0]?.label.split('/')[0] || 'Mobile'}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              Desktop: {data.devices[1]?.percentage || 0}%
            </p>
          </div>
        </div>

        {/* Tab 1: Grafik & Sumber Trafik */}
        {(activeTab === 'traffic' || activeTab === 'sources') && (
          <div className="space-y-8">
            
            {/* Split Section: Chart 1 (Tren Harian) & Chart 2 (Donut Sumber) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column (7 cols): Tren Kunjungan Harian (SVG Chart) */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Grafik Tren Kunjungan Harian (14 Hari Terakhir)
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Visualisasi dinamika trafik pengunjung portofolio Dimas Wijanarko
                    </p>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                    Real-Time Track
                  </span>
                </div>

                {/* SVG Area Line Chart */}
                <div className="w-full overflow-x-auto no-scrollbar pt-2">
                  <div className="min-w-[500px]">
                    <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
                      <defs>
                        <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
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
                              x={paddingX - 10}
                              y={yVal + 3}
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
                      <path d={areaD} fill="url(#areaGradient)" />

                      {/* Curve Line */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#10B981"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Hover Data Points */}
                      {points.map((pt, i) => (
                        <g key={i} className="group cursor-pointer">
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4.5"
                            className="fill-emerald-400 stroke-[#0D111A] stroke-2 group-hover:r-6 transition-all"
                          />
                          {/* Tooltip on Hover */}
                          <g className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            <rect
                              x={pt.x - 38}
                              y={pt.y - 38}
                              width="76"
                              height="26"
                              rx="6"
                              fill="#18181B"
                              stroke="#3F3F46"
                              strokeWidth="1"
                            />
                            <text
                              x={pt.x}
                              y={pt.y - 21}
                              fill="#FFFFFF"
                              fontSize="11"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              {pt.views} Views
                            </text>
                          </g>

                          {/* Date Label on X Axis */}
                          <text
                            x={pt.x}
                            y={chartHeight - 10}
                            fill="#A1A1AA"
                            fontSize="9"
                            fontFamily="monospace"
                            textAnchor="middle"
                          >
                            {pt.formattedDate}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 border-t border-zinc-800/80 pt-3 mt-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block"></span>
                      Semua Kunjungan
                    </span>
                  </div>
                  <span>Arahkan kursor ke titik grafik untuk melihat detail harian</span>
                </div>
              </div>

              {/* Right Column (5 cols): Komposisi Sumber Trafik */}
              <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-5">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Komposisi Sumber Pengunjung
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Dari mana pengunjung mengakses website Anda (Web Browser, Instagram, LinkedIn, dsb)
                  </p>
                </div>

                {/* Progress Bars for Each Source */}
                <div className="space-y-3.5">
                  {data.sources.map((src) => {
                    return (
                      <div key={src.key} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-md flex items-center justify-center text-xs"
                              style={{ backgroundColor: `${src.color}20`, color: src.color }}
                            >
                              <i className={src.icon} />
                            </div>
                            <span className="font-medium text-white">{src.label}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-zinc-400 text-xs">{src.count} hits</span>
                            <span className="font-bold text-white text-xs">{src.percentage}%</span>
                          </div>
                        </div>

                        {/* Bar */}
                        <div className="w-full h-2 rounded-full bg-zinc-800/80 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-700"
                            style={{
                              width: `${Math.max(src.percentage, 2)}%`,
                              backgroundColor: src.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Device & Browser Quick Summary */}
                <div className="border-t border-zinc-800/80 pt-4 mt-4 grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                      Perangkat Terpopuler
                    </span>
                    <div className="flex items-center gap-2">
                      <i className={`${data.devices[0]?.icon || 'ri-smartphone-line'} text-emerald-400 text-base`} />
                      <span className="text-xs font-semibold text-white">
                        {data.devices[0]?.label || 'Mobile'} ({data.devices[0]?.percentage || 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
                    <span className="text-[10px] font-mono uppercase text-zinc-500 block mb-1">
                      Browser Terpopuler
                    </span>
                    <div className="flex items-center gap-2">
                      <i className="ri-chrome-line text-blue-400 text-base" />
                      <span className="text-xs font-semibold text-white truncate">
                        {data.browsers[0]?.label || 'Chrome'} ({data.browsers[0]?.percentage || 0}%)
                      </span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

            {/* Riwayat Kunjungan Terbaru (Log Table) */}
            <div className="p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Riwayat Kunjungan Terbaru (Live Logs)
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Daftar log pengunjung beserta asal platform, perangkat, dan tanggal akses
                  </p>
                </div>

                {/* Filter Sumber */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                  <button
                    onClick={() => setSourceFilter('all')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                      sourceFilter === 'all'
                        ? 'bg-emerald-500 text-black font-semibold'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    Semua ({data.recentLogs.length})
                  </button>
                  <button
                    onClick={() => setSourceFilter('linkedin')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                      sourceFilter === 'linkedin'
                        ? 'bg-[#0A66C2] text-white font-semibold'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    LinkedIn
                  </button>
                  <button
                    onClick={() => setSourceFilter('instagram')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                      sourceFilter === 'instagram'
                        ? 'bg-[#E1306C] text-white font-semibold'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    Instagram
                  </button>
                  <button
                    onClick={() => setSourceFilter('browser')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                      sourceFilter === 'browser'
                        ? 'bg-emerald-600 text-white font-semibold'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    Browser Langsung
                  </button>
                  <button
                    onClick={() => setSourceFilter('github')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors shrink-0 ${
                      sourceFilter === 'github'
                        ? 'bg-zinc-700 text-white font-semibold'
                        : 'bg-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    GitHub
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto no-scrollbar border border-zinc-800 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-900/80 text-zinc-400 font-mono uppercase text-[10px] border-b border-zinc-800">
                    <tr>
                      <th className="py-3 px-4">Waktu Akses (WIB)</th>
                      <th className="py-3 px-4">Platform Sumber</th>
                      <th className="py-3 px-4">Referrer Asli</th>
                      <th className="py-3 px-4">Perangkat</th>
                      <th className="py-3 px-4">Browser &amp; OS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-mono">
                    {filteredLogs.slice(0, 20).map((log) => {
                      const meta = TRAFFIC_SOURCES[log.source] || TRAFFIC_SOURCES.other;
                      const visitDate = new Date(log.timestamp);
                      const timeStr = visitDate.toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      const dateStr = visitDate.toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      });

                      return (
                        <tr key={log.id} className="hover:bg-zinc-800/30 transition-colors">
                          <td className="py-3 px-4 text-zinc-300 whitespace-nowrap">
                            <span className="text-white font-semibold">{timeStr}</span>
                            <span className="text-zinc-500 text-[10px] block">{dateStr}</span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-sans font-medium border ${meta.badgeBg}`}
                            >
                              <i className={meta.icon} />
                              <span>{meta.label}</span>
                            </span>
                          </td>
                          <td className="py-3 px-4 text-zinc-400 max-w-[200px] truncate" title={log.referrer}>
                            {log.referrer}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-zinc-300">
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
                          <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                            <span className="text-zinc-200">{log.browser}</span>
                            <span className="text-zinc-500 text-[10px] block">{log.os}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-500 font-mono pt-2">
                <span>Menampilkan 20 entri log terbaru (Total: {filteredLogs.length})</span>
                <button
                  onClick={handleResetData}
                  className="text-zinc-500 hover:text-zinc-300 underline text-[11px] transition-colors"
                >
                  Reset Baseline Analitik
                </button>
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: Generator Link Bio Khusus (Campaign URL Builder) */}
        {activeTab === 'campaign' && (
          <div className="p-6 sm:p-8 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-pink-500/10 text-pink-400 border border-pink-500/30 mb-2">
                <i className="ri-magic-line" />
                <span>Precision Tracking Generator</span>
              </div>
              <h2 className="text-xl font-bold text-white">
                Generator Tautan Khusus untuk Bio &amp; Profil Anda
              </h2>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-3xl leading-relaxed">
                Beberapa aplikasi mobile (seperti Instagram dan LinkedIn) terkadang menyembunyikan alamat referrer asli. 
                Gunakan tautan berparameter khusus di bawah ini saat memasang link website Anda di bio atau dokumen CV agar sistem analitik dapat mengenali sumbernya dengan akurasi 100%.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Box 1: Instagram */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-pink-500/30 hover:border-pink-500/60 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-[#E1306C] flex items-center justify-center text-lg">
                      <i className="ri-instagram-line" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Untuk Bio Instagram</h4>
                      <p className="text-[11px] text-zinc-400">Pasang di profil @dimsswijanark_</p>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-pink-300 truncate">https://dimaswijanarko.me?ref=instagram</span>
                  <button
                    onClick={() => handleCopyLink('https://dimaswijanarko.me?ref=instagram', 'ig')}
                    className="px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-sans text-xs font-medium shrink-0 transition-colors flex items-center gap-1"
                  >
                    <i className={copySuccess === 'ig' ? 'ri-check-line' : 'ri-file-copy-line'} />
                    <span>{copySuccess === 'ig' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              {/* Box 2: LinkedIn */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-blue-500/30 hover:border-blue-500/60 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-[#0A66C2] flex items-center justify-center text-lg">
                      <i className="ri-linkedin-box-fill" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Untuk Profil LinkedIn</h4>
                      <p className="text-[11px] text-zinc-400">Pasang di bagian Featured / Contact Info</p>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-blue-300 truncate">https://dimaswijanarko.me?ref=linkedin</span>
                  <button
                    onClick={() => handleCopyLink('https://dimaswijanarko.me?ref=linkedin', 'li')}
                    className="px-3 py-1.5 rounded-lg bg-[#0A66C2] hover:bg-blue-600 text-white font-sans text-xs font-medium shrink-0 transition-colors flex items-center gap-1"
                  >
                    <i className={copySuccess === 'li' ? 'ri-check-line' : 'ri-file-copy-line'} />
                    <span>{copySuccess === 'li' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              {/* Box 3: Dokumen CV (PDF & Word) */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-emerald-500/30 hover:border-emerald-500/60 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">
                      <i className="ri-file-text-line" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Untuk Berkas CV ATS</h4>
                      <p className="text-[11px] text-zinc-400">Link pada header dokumen CV PDF &amp; Word</p>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-emerald-300 truncate">https://dimaswijanarko.me?ref=cv</span>
                  <button
                    onClick={() => handleCopyLink('https://dimaswijanarko.me?ref=cv', 'cv')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-black font-sans text-xs font-semibold shrink-0 transition-colors flex items-center gap-1"
                  >
                    <i className={copySuccess === 'cv' ? 'ri-check-line' : 'ri-file-copy-line'} />
                    <span>{copySuccess === 'cv' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

              {/* Box 4: WhatsApp */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-green-500/30 hover:border-green-500/60 transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-[#25D366] flex items-center justify-center text-lg">
                      <i className="ri-whatsapp-line" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Untuk Broadcast / Chat WhatsApp</h4>
                      <p className="text-[11px] text-zinc-400">Link dibagikan ke rekan kerja atau grup</p>
                    </div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-black/60 border border-zinc-800 flex items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-green-300 truncate">https://dimaswijanarko.me?ref=whatsapp</span>
                  <button
                    onClick={() => handleCopyLink('https://dimaswijanarko.me?ref=whatsapp', 'wa')}
                    className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-green-600 text-black font-sans text-xs font-semibold shrink-0 transition-colors flex items-center gap-1"
                  >
                    <i className={copySuccess === 'wa' ? 'ri-check-line' : 'ri-file-copy-line'} />
                    <span>{copySuccess === 'wa' ? 'Tersalin' : 'Salin'}</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* Tab 3: Kotak Masuk Pesan (Messages Inbox) */}
        {activeTab === 'messages' && (
          <div className="p-6 rounded-2xl bg-[#0D111A] border border-zinc-800/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Kotak Masuk Formulir Portofolio
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Semua pesan yang diisi pengunjung formulir di website juga otomatis masuk ke Gmail Anda (dmswijanarko@gmail.com)
                </p>
              </div>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                Total: {messages.length} Pesan
              </span>
            </div>

            {messages.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-zinc-800 rounded-2xl">
                <i className="ri-inbox-line text-4xl text-zinc-600 block mb-2" />
                <p className="text-sm text-zinc-400">Belum ada pesan baru di formulir.</p>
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
