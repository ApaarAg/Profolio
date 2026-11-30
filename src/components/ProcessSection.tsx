import React, { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Layers,
  PenTool,
  Rocket,
} from 'lucide-react';
import clsx from 'clsx';
import {
  PROCESS_IDENTITY,
  PROCESS_STEPS,
  getAdjacentProcessStepId,
  getProcessProgressRatio,
  getProcessStepById,
  getProcessStepIndex,
  type ProcessStep,
  type ProcessStepId,
} from '../data/process';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SpotlightSurface,
} from './ui/MotionPrimitives';

const STEP_ICONS: Record<ProcessStepId, React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>> = {
  discovery: Compass,
  strategy: Layers,
  design: PenTool,
  deployment: Rocket,
};

function ProcessStageSchematic({ step }: { step: ProcessStep }) {
  return (
    <SpotlightSurface className="proc-visual-panel">
      <div className="proc-visual-top">
        <span className="proc-visual-code tabular">
          Stage {step.stepNumber} / 04
        </span>
        <span className="proc-visual-phase">{step.title} Architecture</span>
      </div>

      <div className="proc-svg-stage">
        <AnimatePresence mode="wait" initial={false}>
          {step.id === 'discovery' && (
            <motion.svg
              key="svg-discovery"
              viewBox="0 0 360 220"
              className="proc-svg"
              role="img"
              aria-label="Discovery signal extraction schematic"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              {/* Concentric field audit rings */}
              <motion.circle
                cx="180"
                cy="110"
                r="82"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
                strokeDasharray="4 4"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.55, ease: EDITORIAL_EASE }}
              />
              <motion.circle
                cx="180"
                cy="110"
                r="54"
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.06, ease: EDITORIAL_EASE }}
              />
              <motion.circle
                cx="180"
                cy="110"
                r="24"
                fill="rgba(255,255,255,0.06)"
                stroke="#f4f4f4"
                strokeWidth="1.25"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, delay: 0.12, ease: EDITORIAL_EASE }}
              />
              {/* Axes & extracted nodes */}
              <line x1="56" y1="110" x2="304" y2="110" stroke="rgba(255,255,255,0.14)" />
              <line x1="180" y1="16" x2="180" y2="204" stroke="rgba(255,255,255,0.14)" />
              <circle cx="180" cy="110" r="3.5" fill="#f4f4f4" />
              <circle cx="126" cy="110" r="3" fill="#b4b4b4" />
              <circle cx="246" cy="70" r="3" fill="#b4b4b4" />
              <circle cx="222" cy="166" r="3" fill="#b4b4b4" />
              <text x="16" y="24" fill="#9a9a9a" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
                Founder Conviction
              </text>
              <text x="252" y="24" fill="#9a9a9a" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
                Category Gap
              </text>
              <text x="150" y="212" fill="#f4f4f4" fontSize="10.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                Core Truth
              </text>
            </motion.svg>
          )}

          {step.id === 'strategy' && (
            <motion.svg
              key="svg-strategy"
              viewBox="0 0 360 220"
              className="proc-svg"
              role="img"
              aria-label="Strategy positioning matrix schematic"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              {/* Positioning frame */}
              <rect
                x="56"
                y="24"
                width="248"
                height="168"
                fill="none"
                stroke="rgba(255,255,255,0.14)"
              />
              <line x1="180" y1="24" x2="180" y2="192" stroke="rgba(255,255,255,0.22)" />
              <line x1="56" y1="108" x2="304" y2="108" stroke="rgba(255,255,255,0.22)" />

              {/* Dominant quadrant */}
              <motion.rect
                x="184"
                y="28"
                width="116"
                height="76"
                rx="3"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.52)"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
              />
              <motion.path
                d="M 96 154 L 242 66"
                fill="none"
                stroke="#f4f4f4"
                strokeWidth="1.25"
                strokeDasharray="3 3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
              />
              <circle cx="96" cy="154" r="3" fill="#7a7a7a" />
              <circle cx="242" cy="66" r="4.5" fill="#f4f4f4" />
              <text x="196" y="48" fill="#f4f4f4" fontSize="11" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
                Ownable Stance
              </text>
              <text x="292" y="96" textAnchor="end" fill="#a8a8a8" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                High Conviction
              </text>
              <text x="68" y="176" fill="#7f7f7f" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                Legacy Noise
              </text>
            </motion.svg>
          )}

          {step.id === 'design' && (
            <motion.svg
              key="svg-design"
              viewBox="0 0 360 220"
              className="proc-svg"
              role="img"
              aria-label="Design system typography and motion curve schematic"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              {/* Modular type + baseline grid */}
              <line x1="20" y1="36" x2="336" y2="36" stroke="rgba(255,255,255,0.12)" />
              <line x1="20" y1="92" x2="176" y2="92" stroke="rgba(255,255,255,0.12)" />
              <line x1="20" y1="148" x2="176" y2="148" stroke="rgba(255,255,255,0.12)" />
              <line x1="188" y1="24" x2="188" y2="196" stroke="rgba(255,255,255,0.18)" />

              <text x="20" y="74" fill="#f4f4f4" fontSize="34" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
                Aa Bb
              </text>
              <text x="20" y="114" fill="#c7c7c7" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif">
                Editorial Display · 600
              </text>
              <text x="20" y="132" fill="#8f8f8f" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
                Tabular Scale · Hairline Grid
              </text>
              <rect x="20" y="162" width="156" height="24" rx="3" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.22)" />
              <text x="98" y="178" textAnchor="middle" fill="#d4d4d4" fontSize="9.5" fontFamily="Plus Jakarta Sans, sans-serif">
                #0a0a0a / #dadada Tokens
              </text>

              {/* Easing motion curve box */}
              <rect x="202" y="48" width="132" height="128" rx="4" fill="#131313" stroke="rgba(255,255,255,0.2)" />
              <motion.path
                d="M 218 158 C 234 158, 242 68, 318 68"
                fill="none"
                stroke="#f4f4f4"
                strokeWidth="1.6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
              />
              <circle cx="218" cy="158" r="3" fill="#9a9a9a" />
              <circle cx="318" cy="68" r="3.5" fill="#f4f4f4" />
              <text x="212" y="194" fill="#9a9a9a" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                cubic-bezier(0.16, 1, 0.3, 1)
              </text>
            </motion.svg>
          )}

          {step.id === 'deployment' && (
            <motion.svg
              key="svg-deployment"
              viewBox="0 0 360 220"
              className="proc-svg"
              role="img"
              aria-label="Deployment production pipeline schematic"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
            >
              {/* Three production pipeline blocks */}
              <rect x="22" y="72" width="88" height="68" rx="4" fill="#131313" stroke="rgba(255,255,255,0.2)" />
              <text x="34" y="96" fill="#9a9a9a" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                01. Tokens
              </text>
              <text x="34" y="118" fill="#f4f4f4" fontSize="13.5" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
                Components
              </text>

              <motion.line
                x1="110"
                y1="106"
                x2="136"
                y2="106"
                stroke="#f4f4f4"
                strokeWidth="1.3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              />

              <rect x="136" y="72" width="88" height="68" rx="4" fill="#131313" stroke="rgba(255,255,255,0.3)" />
              <text x="148" y="96" fill="#9a9a9a" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                02. Audit
              </text>
              <text x="148" y="118" fill="#f4f4f4" fontSize="13.5" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
                A11y &amp; QA
              </text>

              <motion.line
                x1="224"
                y1="106"
                x2="250"
                y2="106"
                stroke="#f4f4f4"
                strokeWidth="1.3"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, delay: 0.1, ease: EDITORIAL_EASE }}
              />

              <motion.rect
                x="250"
                y="72"
                width="88"
                height="68"
                rx="4"
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.62)"
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.16 }}
              />
              <text x="262" y="96" fill="#d4d4d4" fontSize="10" fontFamily="Plus Jakarta Sans, sans-serif">
                03. Edge
              </text>
              <text x="262" y="118" fill="#ffffff" fontSize="13.5" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
                Live Launch
              </text>

              <text x="22" y="176" fill="#9a9a9a" fontSize="10.5" fontFamily="Plus Jakarta Sans, sans-serif">
                Verified Build · Zero Layout Shift · Team Handoff Ready
              </text>
            </motion.svg>
          )}
        </AnimatePresence>
      </div>

      <blockquote className="proc-visual-quote">
        &ldquo;{step.guidingQuestion}&rdquo;
      </blockquote>
    </SpotlightSurface>
  );
}

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 18 : -18,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -16 : 16,
  }),
};

export function ProcessSection() {
  const [activeId, setActiveId] = useState<ProcessStepId>('discovery');
  const [direction, setDirection] = useState<number>(1);

  const activeIndex = getProcessStepIndex(activeId);
  const activeStep = useMemo(() => getProcessStepById(activeId), [activeId]);
  const progressRatio = getProcessProgressRatio(activeId);

  const selectStep = (nextId: ProcessStepId) => {
    const nextIndex = getProcessStepIndex(nextId);
    if (nextIndex === activeIndex) return;
    setDirection(nextIndex > activeIndex ? 1 : -1);
    setActiveId(nextId);
  };

  const stepBackward = () => {
    const prevId = getAdjacentProcessStepId(activeId, 'prev');
    setDirection(-1);
    setActiveId(prevId);
  };

  const stepForward = () => {
    const nextId = getAdjacentProcessStepId(activeId, 'next');
    setDirection(1);
    setActiveId(nextId);
  };

  return (
    <div className="container">
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">{PROCESS_IDENTITY.kicker}</p>
          <h2 className="section-title">{PROCESS_IDENTITY.heading}</h2>
          <p className="rv-section-sub">{PROCESS_IDENTITY.subheading}</p>
        </div>

        <div className="proc-header-controls" aria-label="Step through process phases">
          <button
            type="button"
            className="btn-dark-outline vm-inline-icon-btn"
            onClick={stepBackward}
            aria-label="Previous process phase"
          >
            <ArrowLeft size={14} strokeWidth={1.85} aria-hidden="true" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            className="btn-light vm-inline-icon-btn"
            onClick={stepForward}
            aria-label="Next process phase"
          >
            <span>Next Step</span>
            <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </EditorialReveal>

      <Tabs.Root
        value={activeId}
        onValueChange={(val) => selectStep(val as ProcessStepId)}
        className="proc-root"
      >
        {/* Interactive 4-Step Track & Connecting Beam */}
        <div className="proc-track-wrap">
          <div className="proc-rail-bg" aria-hidden="true">
            <motion.div
              className="proc-rail-fill"
              initial={false}
              animate={{ scaleX: progressRatio }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            />
          </div>

          <Tabs.List className="proc-step-list" aria-label="4-step branding strategy phases">
            {PROCESS_STEPS.map((step, idx) => {
              const isAct = step.id === activeId;
              const isPassed = idx < activeIndex;
              const Icon = STEP_ICONS[step.id];

              return (
                <Tabs.Trigger
                  key={step.id}
                  value={step.id}
                  onClick={() => selectStep(step.id)}
                  className={clsx(
                    'proc-step-trigger',
                    isAct && 'is-active',
                    isPassed && 'is-passed'
                  )}
                >
                  <div className="proc-step-head">
                    <span className="proc-step-num tabular">{step.stepNumber}.</span>
                    <Icon size={14} strokeWidth={1.8} className="proc-step-icon" />
                  </div>
                  <span className="proc-step-title">{step.title}</span>
                  <span className="proc-step-sub">{step.subtitle}</span>

                  {isAct && (
                    <motion.span
                      layoutId="process-active-marker"
                      className="proc-active-bar"
                      transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                    />
                  )}
                </Tabs.Trigger>
              );
            })}
          </Tabs.List>
        </div>

        {/* Two-Column Dynamic Visualization & Specification Panel */}
        <div className="proc-stage-grid">
          <ProcessStageSchematic step={activeStep} />

          <div className="proc-detail-panel" role="tabpanel" aria-live="polite">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.div
                key={activeStep.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                className="proc-detail-inner"
              >
                <div className="proc-detail-meta">
                  <span className="rv-eyebrow">{activeStep.cadence}</span>
                  <span className="proc-counter tabular">
                    {activeStep.stepNumber} / 04
                  </span>
                </div>

                <h3 className="proc-detail-title">
                  {activeStep.title} — {activeStep.subtitle}
                </h3>

                <p className="proc-detail-summary">{activeStep.summary}</p>

                <div className="proc-deliverables-wrap">
                  <p className="proc-block-label">Key Deliverables</p>
                  <ul className="proc-deliverables-list">
                    {activeStep.deliverables.map((item) => (
                      <li key={item} className="proc-deliverable-item">
                        <Check
                          size={14}
                          strokeWidth={2}
                          aria-hidden="true"
                          className="proc-check-icon"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="proc-allocation-wrap">
                  <p className="proc-block-label">Phase Effort Distribution</p>
                  <div className="proc-allocation-grid">
                    {activeStep.allocations.map((alloc) => (
                      <div key={alloc.label} className="proc-allocation-item">
                        <div className="proc-allocation-head">
                          <span>{alloc.label}</span>
                          <span className="tabular">{alloc.percentage}%</span>
                        </div>
                        <div className="proc-allocation-bar-bg">
                          <motion.div
                            className="proc-allocation-bar-fill"
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: alloc.percentage / 100 }}
                            transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="proc-outcome-row">
                  <p className="proc-outcome-text">
                    <strong>Phase Outcome:</strong> {activeStep.outcome}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Tabs.Root>
    </div>
  );
}
