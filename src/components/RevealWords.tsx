'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type TagType = 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';

interface RevealWordsProps {
  text: string;
  as?: TagType;
  className?: string;
  /** 'heading' uses crisp editorial upward reveal; 'body' uses lighter, faster word cascade */
  mode?: 'heading' | 'body';
  /** Set true for above-the-fold Hero elements so they animate on initial mount instead of waiting for scroll */
  immediate?: boolean;
  delay?: number;
  stagger?: number;
}

/**
 * Animates text word-by-word using GSAP + ScrollTrigger (muncul per kata saat di-scroll).
 */
export default function RevealWords({
  text,
  as = 'h2',
  className = '',
  mode,
  immediate = false,
  delay = 0,
  stagger,
}: RevealWordsProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const resolvedMode = mode || (as === 'h1' || as === 'h2' || as === 'h3' ? 'heading' : 'body');
  const words = text.trim().split(/\s+/);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const wordEls = container.querySelectorAll<HTMLElement>('.gsap-word');
      if (!wordEls.length) return;

      if (resolvedMode === 'heading') {
        gsap.fromTo(
          wordEls,
          {
            yPercent: 115,
            opacity: 0,
            rotateX: 14,
          },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 0.72,
            ease: 'power3.out',
            stagger: stagger ?? 0.055,
            delay,
            clearProps: 'transform,willChange',
            ...(immediate
              ? {}
              : {
                  scrollTrigger: {
                    trigger: container,
                    start: 'top 88%',
                    once: true,
                  },
                }),
          }
        );
      } else {
        gsap.fromTo(
          wordEls,
          {
            yPercent: 85,
            opacity: 0,
          },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
            stagger: stagger ?? 0.022,
            delay,
            clearProps: 'transform,willChange',
            ...(immediate
              ? {}
              : {
                  scrollTrigger: {
                    trigger: container,
                    start: 'top 90%',
                    once: true,
                  },
                }),
          }
        );
      }
    }, container);

    return () => ctx.revert();
  }, [text, resolvedMode, immediate, delay, stagger]);

  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={containerRef}
      className={className}
      aria-label={text}
      style={{ perspective: resolvedMode === 'heading' ? '800px' : undefined }}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <span
            className="inline-block overflow-hidden align-top py-[0.12em] -my-[0.12em]"
            aria-hidden="true"
          >
            <span className="gsap-word inline-block will-change-transform">
              {word}
            </span>
          </span>
          {idx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
}
