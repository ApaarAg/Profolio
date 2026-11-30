import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { computeScrollPercentage } from '../../utils/cursorAndScroll';
import { EDITORIAL_EASE } from './MotionPrimitives';

const RIBBON_ITEMS = [
  'Explainable AI',
  'Uncertainty Quantification',
  'Multi-Rater Disagreement',
  'Visual & Spatial Craft',
  'Production ML Systems',
];

function wrapOffset(min: number, max: number, v: number): number {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export function ScrollKineticRibbon() {
  const prefersReduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 360,
  });

  const velocityFactor = useTransform(smoothVelocity, [-2400, 0, 2400], [-3.2, 0, 3.2], {
    clamp: true,
  });

  const directionRef = useRef<number>(-1);

  useAnimationFrame((_t, delta) => {
    if (prefersReduced) return;

    const vf = velocityFactor.get();
    if (vf < -0.1) {
      directionRef.current = 1;
    } else if (vf > 0.1) {
      directionRef.current = -1;
    }

    const baseSpeedPctPerSec = 2.4; // subtle editorial drift (% of track per second)
    let moveBy = directionRef.current * baseSpeedPctPerSec * (delta / 1000);
    moveBy += directionRef.current * Math.abs(vf) * 2.1 * (delta / 1000);

    baseX.set(wrapOffset(-50, 0, baseX.get() + moveBy));
  });

  const x = useTransform(baseX, (v) => `${v}%`);

  if (prefersReduced) {
    return (
      <div className="scroll-ribbon-band" aria-hidden="true">
        <div className="scroll-ribbon-static">
          {RIBBON_ITEMS.map((item, idx) => (
            <React.Fragment key={item}>
              {idx > 0 && <span className="scroll-ribbon-sep">·</span>}
              <span>{item}</span>
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="scroll-ribbon-band" aria-hidden="true">
      <motion.div className="scroll-ribbon-track" style={{ x }}>
        {[0, 1, 2, 3].map((copyIdx) => (
          <div key={copyIdx} className="scroll-ribbon-chunk">
            {RIBBON_ITEMS.map((item) => (
              <React.Fragment key={`${copyIdx}-${item}`}>
                <span className="scroll-ribbon-item">{item}</span>
                <span className="scroll-ribbon-sep">·</span>
              </React.Fragment>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function ScrollDepthOrb() {
  const { scrollY, scrollYProgress } = useScroll();
  const [visible, setVisible] = useState(false);
  const [percent, setPercent] = useState(0);
  const [hovered, setHovered] = useState(false);

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
  });

  useEffect(() => {
    const syncScroll = () => {
      const y = window.scrollY;
      setVisible(y > 360);
      setPercent(
        computeScrollPercentage(
          y,
          document.documentElement.scrollHeight,
          window.innerHeight
        )
      );
    };
    syncScroll();

    const unsubY = scrollY.on('change', () => {
      syncScroll();
    });
    window.addEventListener('resize', syncScroll, { passive: true });
    return () => {
      unsubY();
      window.removeEventListener('resize', syncScroll);
    };
  }, [scrollY]);

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          className="scroll-depth-orb"
          onClick={scrollToTop}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={`Back to top (${percent}% read)`}
          title={`Back to top · ${percent}%`}
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.9 }}
          transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
          whileTap={{ scale: 0.93 }}
        >
          <svg
            className="scroll-depth-ring"
            viewBox="0 0 44 44"
            width="44"
            height="44"
            aria-hidden="true"
          >
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="rgba(255, 255, 255, 0.14)"
              strokeWidth="1.5"
            />
            <motion.circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="#f4f4f4"
              strokeWidth="1.75"
              strokeLinecap="round"
              style={{ pathLength: smoothProgress, rotate: -90, transformOrigin: '22px 22px' }}
            />
          </svg>
          <span className="scroll-depth-core tabular">
            {hovered ? (
              <ArrowUp size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              `${percent}%`
            )}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
