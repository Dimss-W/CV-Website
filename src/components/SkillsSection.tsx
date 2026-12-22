'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Skill } from '@/types';
import RevealWords from './RevealWords';
import { MotionCard, MotionTag } from './MotionPrimitives';
import { playTactileClick, playSoftPop } from '@/lib/sound';

interface SkillsSectionProps {
  skills?: Skill[];
}

interface SkillItem {
  name: string;
  category: 'Frontend & Mobile' | 'Backend & API' | 'Basis Data & Cloud' | 'Analitik & DevOps';
  level: number;
  icon: string;
  highlight: string;
}

const SKILL_ITEMS: SkillItem[] = [
  // Frontend & Mobile
  {
    name: 'Flutter & Dart',
    category: 'Frontend & Mobile',
    level: 95,
    icon: '/skills/flutter.svg',
    highlight: 'Aplikasi mobile CalTrack, state management & arsitektur MVVM',
  },
  {
    name: 'Laravel Blade & Tailwind',
    category: 'Frontend & Mobile',
    level: 94,
    icon: '/skills/tailwindcss.svg',
    highlight: 'Antarmuka multi-kampus FindIt & Kastrix POS responsif',
  },
  {
    name: 'React.js & Next.js',
    category: 'Frontend & Mobile',
    level: 92,
    icon: '/skills/nextjs.svg',
    highlight: 'Komponen dinamis, SSR, TypeScript, & performa tinggi',
  },
  {
    name: 'UI/UX Responsif',
    category: 'Frontend & Mobile',
    level: 91,
    icon: '/skills/skills-design-1.svg',
    highlight: 'Desain mobile-first, prototipe Figma & aksesibilitas WCAG',
  },

  // Backend & API
  {
    name: 'Laravel & PHP',
    category: 'Backend & API',
    level: 95,
    icon: '/skills/php.svg',
    highlight: 'Pola MVC, service repository, dan otentikasi aman JWT/Sanctum',
  },
  {
    name: 'RESTful API Architecture',
    category: 'Backend & API',
    level: 93,
    icon: '/skills/skills-backend-3.svg',
    highlight: 'Endpoint efisien untuk integrasi web & mobile tanpa overhead',
  },
  {
    name: 'Role-Based Access Control (RBAC)',
    category: 'Backend & API',
    level: 92,
    icon: '/skills/skills-backend-1.svg',
    highlight: 'Partisi hak akses Super Admin, Auditor, Mitra & Kasir',
  },
  {
    name: 'Clean Code & MVC Architecture',
    category: 'Backend & API',
    level: 93,
    icon: '/skills/skills-backend-1.svg',
    highlight: 'Pola desain modular, pemisahan logika bisnis, dan maintainability kode',
  },

  // Basis Data & Cloud
  {
    name: 'MySQL & Relational Design',
    category: 'Basis Data & Cloud',
    level: 94,
    icon: '/skills/mysql.svg',
    highlight: 'Tersertifikasi BNSP Database Administrator, indeks & ERD',
  },
  {
    name: 'Optimalisasi Kueri SQL',
    category: 'Basis Data & Cloud',
    level: 92,
    icon: '/skills/skills-backend-2.svg',
    highlight: 'Query profiling, normalisasi data 3NF, mitigasi slow query',
  },

  // Analitik & DevOps
  {
    name: 'Microsoft Power BI & DAX',
    category: 'Analitik & DevOps',
    level: 94,
    icon: '/skills/powerbi.svg',
    highlight: 'Dashboard operasional PGNCOM monitoring deviasi anggaran',
  },
  {
    name: 'Git & GitHub Workflow',
    category: 'Analitik & DevOps',
    level: 93,
    icon: '/skills/skills-frontend-7.svg',
    highlight: 'Branching strategy, pull request review, & kolaborasi tim',
  },
];

export default function SkillsSection({}: SkillsSectionProps) {
  const [activeTab, setActiveTab] = useState<string>('all');
  const [searchSkill, setSearchSkill] = useState<string>('');

  const categories = [
    { id: 'all', label: 'Semua Bidang' },
    { id: 'Frontend & Mobile', label: 'Frontend & Mobile' },
    { id: 'Backend & API', label: 'Backend & API' },
    { id: 'Basis Data & Cloud', label: 'Basis Data & Cloud' },
    { id: 'Analitik & DevOps', label: 'Analitik & DevOps' },
  ];

  const filteredSkills = SKILL_ITEMS.filter((s) => {
    const matchesTab = activeTab === 'all' || s.category === activeTab;
    if (!matchesTab) return false;
    if (!searchSkill.trim()) return true;
    const q = searchSkill.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.highlight.toLowerCase().includes(q);
  });

  return (
    <section id="skills" className="py-20 sm:py-28 relative border-t border-zinc-800/80">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12 sm:mb-14">
          <MotionTag className="section-tag">
            <span>Keahlian</span>
          </MotionTag>
          <RevealWords
            as="h2"
            text="Kompetensi Teknis & Instrumen"
            className="section-heading mb-4"
          />
          <RevealWords
            as="p"
            mode="body"
            text="Kombinasi kemampuan pengembangan aplikasi full-stack, tata kelola arsitektur basis data, dan analitik data yang teruji di lingkungan akademik dan industri."
            className="section-description"
          />

          {/* Search & Category Filter Controls */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 mt-8 w-full max-w-4xl">
            {/* Search Input */}
            <div className="relative w-full md:w-56 shrink-0">
              <i className="ri-search-line absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm" />
              <input
                type="text"
                placeholder="Cari keahlian..."
                value={searchSkill}
                onChange={(e) => setSearchSkill(e.target.value)}
                className="search-input-box w-full pl-9 pr-4 py-2 rounded-full text-xs transition-colors"
              />
            </div>

            {/* Category Pills - Rata Berderet ke Samping */}
            <div className="filter-tab-bar flex flex-nowrap items-center justify-start sm:justify-center gap-1 sm:gap-1.5 p-1 rounded-full overflow-x-auto no-scrollbar max-w-full">
              {categories.map((cat) => {
                const isActive = activeTab === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(cat.id);
                      playSoftPop();
                    }}
                    className={`filter-tab-btn px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 ${
                      isActive ? 'is-active' : ''
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredSkills.map((skill, idx) => {
            return (
              <MotionCard
                key={`${activeTab}-${skill.name}`}
                delay={(idx % 6) * 0.05}
                hoverLift={-5}
                hoverScale={1.015}
                className="p-4 sm:p-5 rounded-2xl bg-zinc-900/40 border border-zinc-800 hover:border-zinc-700 transition-colors duration-300 flex flex-col justify-between group spotlight-card"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center p-2 shrink-0">
                        <img
                          src={skill.icon}
                          alt={skill.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">
                          {skill.name}
                        </h3>
                        <span className="text-[11px] font-mono text-zinc-400">
                          {skill.category}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-medium text-zinc-400">
                      {skill.level}%
                    </span>
                  </div>

                  {/* Clean Hairline Progress Meter */}
                  <div className="w-full h-1 rounded-full bg-zinc-800 overflow-hidden mb-2.5">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.level}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.85,
                        delay: (idx % 6) * 0.05 + 0.15,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="h-full rounded-full bg-zinc-300"
                    />
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {skill.highlight}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                  <span>Penggunaan Nyata</span>
                  <i className="ri-check-line text-zinc-400" />
                </div>
              </MotionCard>
            );
          })}
        </div>

      </div>
    </section>
  );
}
