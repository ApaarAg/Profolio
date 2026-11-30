import React, { useCallback, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import clsx from 'clsx';

export const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

export function ScrollProgressRail() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 36,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="vercel-scroll-rail"
      style={{ scaleX }}
    />
  );
}

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  ariaLabel: string;
  variant?: 'default' | 'compact';
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  ariaLabel,
  variant = 'default',
}: SegmentedControlProps<T>) {
  return (
    <div
      className={clsx('filter-group vm-segmented', variant === 'compact' && 'vm-segmented-compact')}
      role="tablist"
      aria-label={ariaLabel}
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={clsx(
              variant === 'compact' ? 'stage-mode-btn' : 'filter-btn',
              'vm-segmented-btn',
              active && 'is-active'
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="vm-segmented-thumb"
                transition={{
                  type: 'spring',
                  stiffness: 460,
                  damping: 36,
                }}
              />
            )}
            <span className="vm-segmented-label">
              {opt.label}
              {typeof opt.count === 'number' ? ` (${opt.count})` : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function SpotlightSurface({
  children,
  className,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightSurfaceProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const handleMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseMove?.(e);
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      setCoords({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      });
    },
    [onMouseMove]
  );

  const handleLeave = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(e);
      setCoords((prev) => ({ ...prev, visible: false }));
    },
    [onMouseLeave]
  );

  return (
    <div
      ref={ref}
      className={clsx('vm-spotlight-surface', className)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="vm-spotlight-glow"
        style={{
          opacity: coords.visible ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, rgba(255, 255, 255, 0.065), transparent 70%)`,
        }}
      />
      <div className="vm-spotlight-inner">{children}</div>
    </div>
  );
}

interface EditorialRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function EditorialReveal({ children, className, delay = 0 }: EditorialRevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.34, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
