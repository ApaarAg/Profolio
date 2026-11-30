import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  classifyCursorIntent,
  computeMagneticPull,
  type CursorMode,
} from '../../utils/cursorAndScroll';

const MAGNETIC_SELECTOR =
  '.btn-ink, .btn-light, .btn-dark-outline, .btn-paper-outline, .header-cta, .proc-header-controls button, [data-magnetic]';

export function EditorialCursor() {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);

  const ringX = useSpring(rawX, { stiffness: 360, damping: 32, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 32, mass: 0.45 });

  const activeMagneticRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const syncCapable = () => setEnabled(mq.matches);
    syncCapable();

    mq.addEventListener('change', syncCapable);
    return () => mq.removeEventListener('change', syncCapable);
  }, [prefersReduced]);

  useEffect(() => {
    if (!enabled) return;

    const resetMagnetic = () => {
      const el = activeMagneticRef.current;
      if (el) {
        el.style.transform = '';
        activeMagneticRef.current = null;
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') {
        return;
      }

      rawX.set(e.clientX);
      rawY.set(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setMode('default');
        resetMagnetic();
        return;
      }

      const heroStage = Boolean(target.closest('#heroPortraitStage'));
      const inspectSurface = Boolean(
        target.closest(
          '.archive-thumb-btn, .folio-plate, .proc-svg-stage, [data-cursor="inspect"]'
        )
      );
      const anchor = target.closest('a');
      const interactiveEl = target.closest(
        'a, button, [role="tab"], [role="button"], summary'
      );
      const inputEl = target.closest('input, textarea, select, [contenteditable="true"]');
      const headingEl = target.closest('h1, h2, h3:not(.rv-accordion-header), h4');

      const nextMode = classifyCursorIntent({
        tagName: headingEl ? headingEl.tagName : target.tagName,
        role: interactiveEl?.getAttribute('role') ?? target.getAttribute('role'),
        cursorAttr: target.closest('[data-cursor]')?.getAttribute('data-cursor'),
        isHeroStage: heroStage,
        isInspectSurface: inspectSurface,
        isExternalLink: Boolean(anchor && anchor.getAttribute('target') === '_blank'),
        isInputLike: Boolean(inputEl),
        isInteractive: Boolean(interactiveEl),
      });

      setMode((prev) => (prev === nextMode ? prev : nextMode));

      const magEl = target.closest(MAGNETIC_SELECTOR) as HTMLElement | null;
      if (magEl !== activeMagneticRef.current) {
        resetMagnetic();
      }
      if (magEl && !heroStage) {
        const rect = magEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const pull = computeMagneticPull(
          e.clientX - cx,
          e.clientY - cy,
          rect.width / 2,
          rect.height / 2,
          5.5
        );
        magEl.style.transform = `translate3d(${pull.x}px, ${pull.y}px, 0)`;
        activeMagneticRef.current = magEl;
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);
    const handleLeaveDoc = () => {
      setVisible(false);
      setPressed(false);
      resetMagnetic();
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    document.addEventListener('mouseleave', handleLeaveDoc);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      document.removeEventListener('mouseleave', handleLeaveDoc);
      resetMagnetic();
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const isHidden = !visible || mode === 'hidden';
  const ringSize =
    mode === 'inspect'
      ? 68
      : mode === 'external'
        ? 54
        : mode === 'pointer'
          ? 42
          : mode === 'heading'
            ? 38
            : mode === 'text'
              ? 24
              : 28;

  return (
    <div
      className="ed-cursor-layer"
      aria-hidden="true"
      data-cursor-mode={mode}
      style={{ opacity: isHidden ? 0 : 1 }}
    >
      {/* Trailing editorial hairline ring */}
      <motion.div
        className="ed-cursor-ring"
        style={{
          x: ringX,
          y: ringY,
        }}
        animate={{
          width: mode === 'text' ? 3 : ringSize,
          height: mode === 'text' ? 22 : ringSize,
          marginLeft: mode === 'text' ? -1.5 : -ringSize / 2,
          marginTop: mode === 'text' ? -11 : -ringSize / 2,
          borderRadius: mode === 'text' ? 2 : 999,
          scale: pressed ? 0.86 : 1,
          borderColor:
            mode === 'pointer' || mode === 'inspect' || mode === 'heading'
              ? 'rgba(255, 255, 255, 0.92)'
              : 'rgba(255, 255, 255, 0.72)',
        }}
        transition={{
          type: 'spring',
          stiffness: 420,
          damping: 32,
          mass: 0.5,
        }}
      >
        {mode === 'inspect' && (
          <span className="ed-cursor-label">Inspect</span>
        )}
        {mode === 'external' && (
          <span className="ed-cursor-label ed-cursor-label-ext">
            <ArrowUpRight size={13} strokeWidth={1.85} />
          </span>
        )}
      </motion.div>

      {/* Instant center calibration dot */}
      <motion.div
        className="ed-cursor-dot"
        style={{
          x: rawX,
          y: rawY,
        }}
        animate={{
          scale:
            mode === 'inspect' || mode === 'external' || mode === 'text'
              ? 0
              : mode === 'heading'
                ? 0.65
                : pressed
                  ? 1.5
                  : 1,
        }}
        transition={{ duration: 0.14 }}
      />
    </div>
  );
}
