'use client';

import React from 'react';
import { motion, MotionConfig } from 'motion/react';

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

type CardElement = 'div' | 'article';
type EntranceDirection = 'up' | 'left' | 'right' | 'scale';

interface MotionCardProps {
  as?: CardElement;
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: EntranceDirection;
  hoverLift?: number;
  hoverScale?: number;
  /** Set true for above-the-fold cards that should animate immediately on mount */
  immediate?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

const DIRECTION_OFFSETS: Record<
  EntranceDirection,
  { initial: { opacity: number; x?: number; y?: number; scale?: number } }
> = {
  up: { initial: { opacity: 0, y: 26, scale: 0.975 } },
  left: { initial: { opacity: 0, x: -28, y: 10, scale: 0.985 } },
  right: { initial: { opacity: 0, x: 28, y: 10, scale: 0.985 } },
  scale: { initial: { opacity: 0, scale: 0.94, y: 18 } },
};

/**
 * Reusable Motion card for scroll-in entrance and tactile spring hover micro-interactions.
 */
export function MotionCard({
  as = 'div',
  children,
  className = '',
  delay = 0,
  direction = 'up',
  hoverLift = -5,
  hoverScale = 1.012,
  immediate = false,
  onClick,
}: MotionCardProps) {
  const Component = as === 'article' ? motion.article : motion.div;
  const { initial } = DIRECTION_OFFSETS[direction];
  const visible = { opacity: 1, x: 0, y: 0, scale: 1 };

  return (
    <Component
      data-motion-card="true"
      initial={initial}
      {...(immediate
        ? { animate: visible }
        : { whileInView: visible, viewport: { once: true, amount: 0.12 } })}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={{
        y: hoverLift,
        scale: hoverScale,
        transition: { type: 'spring', stiffness: 360, damping: 24 },
      }}
      onClick={onClick}
      className={className}
    >
      {children}
    </Component>
  );
}

interface MotionTagProps {
  children: React.ReactNode;
  className?: string;
  immediate?: boolean;
}

/**
 * Subtle Motion entrance for editorial section tags.
 */
export function MotionTag({ children, className = '', immediate = false }: MotionTagProps) {
  const visible = { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      {...(immediate
        ? { animate: visible }
        : { whileInView: visible, viewport: { once: true, amount: 0.5 } })}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
