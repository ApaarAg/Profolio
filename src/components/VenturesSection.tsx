import React, { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ChevronDown, CircleDashed, Clock3 } from 'lucide-react';
import clsx from 'clsx';
import {
  INCUBATION_JOURNEY,
  PRAMANA_INITIATIVE,
  SURE_INITIATIVE,
  VENTURES_SECTION_IDENTITY,
  summarizeProgressCounts,
  type WorkStatus,
} from '../data/researchAndVentures';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SpotlightSurface,
} from './ui/MotionPrimitives';

function TimelineStatusBadge({ status }: { status: WorkStatus }) {
  const Icon =
    status === 'Completed'
      ? CheckCircle2
      : status === 'In Progress'
        ? Clock3
        : CircleDashed;
  const cls =
    status === 'Completed'
      ? 'rv-status rv-status-completed'
      : status === 'In Progress'
        ? 'rv-status rv-status-progress'
        : 'rv-status rv-status-planned';

  return (
    <span className={cls}>
      <Icon size={13} strokeWidth={1.9} aria-hidden="true" className="vm-status-icon" />
      <span>{status}</span>
    </span>
  );
}

const SVG_STAGE_TO_PILLAR: Record<string, string> = {
  stage1: 'model-integration',
  stage2: 'uncertainty-analysis',
  stage3: 'reliability-assessment',
  stage4: 'evaluation-pipeline',
};

function SurePipelineSchematic({
  activePillarId,
  onSelectPillar,
}: {
  activePillarId: string;
  onSelectPillar: (id: string) => void;
}) {
  const isStageActive = (stagePillarId: string) => activePillarId === stagePillarId;

  return (
    <SpotlightSurface className="rv-pipeline-wrap">
      <svg
        className="rv-pipeline-svg"
        viewBox="0 0 760 144"
        role="img"
        aria-label="SURE four-stage evaluation pipeline architecture diagram"
      >
        <defs>
          <marker
            id="sureArrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1 L 9 5 L 1 9 z" fill="#d4d4d4" />
          </marker>
        </defs>

        {/* Stage 1 */}
        <g
          className="vm-svg-node"
          onClick={() => onSelectPillar(SVG_STAGE_TO_PILLAR.stage1)}
        >
          <rect
            x="6"
            y="22"
            width="166"
            height="96"
            rx="6"
            fill={isStageActive(SVG_STAGE_TO_PILLAR.stage1) ? '#1c1c1c' : '#141414'}
            stroke={
              isStageActive(SVG_STAGE_TO_PILLAR.stage1)
                ? 'rgba(255,255,255,0.62)'
                : 'rgba(255,255,255,0.16)'
            }
          />
          <text x="20" y="45" fill="#9a9a9a" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            01.
          </text>
          <text x="20" y="66" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Model &amp; Rater
          </text>
          <text x="20" y="84" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Signal Adapter
          </text>
          <text x="20" y="104" fill="#9a9a9a" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Logits, passes, priors
          </text>
        </g>

        <motion.line
          x1="172"
          y1="70"
          x2="196"
          y2="70"
          stroke="#9a9a9a"
          strokeWidth="1.35"
          markerEnd="url(#sureArrow)"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
        />

        {/* Stage 2 */}
        <g
          className="vm-svg-node"
          onClick={() => onSelectPillar(SVG_STAGE_TO_PILLAR.stage2)}
        >
          <rect
            x="202"
            y="22"
            width="166"
            height="96"
            rx="6"
            fill={isStageActive(SVG_STAGE_TO_PILLAR.stage2) ? '#1c1c1c' : '#141414'}
            stroke={
              isStageActive(SVG_STAGE_TO_PILLAR.stage2)
                ? 'rgba(255,255,255,0.62)'
                : 'rgba(255,255,255,0.22)'
            }
          />
          <text x="216" y="45" fill="#c7c7c7" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            02.
          </text>
          <text x="216" y="66" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Uncertainty &amp;
          </text>
          <text x="216" y="84" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Dispersion Core
          </text>
          <text x="216" y="104" fill="#b4b4b4" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Epistemic / aleatoric split
          </text>
        </g>

        <motion.line
          x1="368"
          y1="70"
          x2="392"
          y2="70"
          stroke="#9a9a9a"
          strokeWidth="1.35"
          markerEnd="url(#sureArrow)"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, delay: 0.08, ease: EDITORIAL_EASE }}
        />

        {/* Stage 3 */}
        <g
          className="vm-svg-node"
          onClick={() => onSelectPillar(SVG_STAGE_TO_PILLAR.stage3)}
        >
          <rect
            x="398"
            y="22"
            width="166"
            height="96"
            rx="6"
            fill={isStageActive(SVG_STAGE_TO_PILLAR.stage3) ? '#1c1c1c' : '#141414'}
            stroke={
              isStageActive(SVG_STAGE_TO_PILLAR.stage3)
                ? 'rgba(255,255,255,0.62)'
                : 'rgba(255,255,255,0.22)'
            }
          />
          <text x="412" y="45" fill="#c7c7c7" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            03.
          </text>
          <text x="412" y="66" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Reliability &amp;
          </text>
          <text x="412" y="84" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Audit Checks
          </text>
          <text x="412" y="104" fill="#b4b4b4" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Calibration &amp; sanity rules
          </text>
        </g>

        <motion.line
          x1="564"
          y1="70"
          x2="588"
          y2="70"
          stroke="#9a9a9a"
          strokeWidth="1.35"
          markerEnd="url(#sureArrow)"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.4, delay: 0.16, ease: EDITORIAL_EASE }}
        />

        {/* Stage 4 */}
        <g
          className="vm-svg-node"
          onClick={() => onSelectPillar(SVG_STAGE_TO_PILLAR.stage4)}
        >
          <rect
            x="594"
            y="22"
            width="160"
            height="96"
            rx="6"
            fill={isStageActive(SVG_STAGE_TO_PILLAR.stage4) ? '#1f1f1f' : '#161616'}
            stroke={
              isStageActive(SVG_STAGE_TO_PILLAR.stage4)
                ? 'rgba(255,255,255,0.72)'
                : 'rgba(255,255,255,0.36)'
            }
          />
          <text x="608" y="45" fill="#f4f4f4" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            04.
          </text>
          <text x="608" y="66" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            Trust Posture
          </text>
          <text x="608" y="84" fill="#f4f4f4" fontSize="16" fontWeight="600" fontFamily="Cormorant Garamond, Georgia, serif">
            &amp; Escalation
          </text>
          <text x="608" y="104" fill="#d4d4d4" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Accept / Flag / Review
          </text>
        </g>
      </svg>
    </SpotlightSurface>
  );
}

export function VenturesSection() {
  const [activePillarId, setActivePillarId] = useState<string>(
    SURE_INITIATIVE.pillars[0].id
  );
  const [showSureModules, setShowSureModules] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);

  const activePillar = useMemo(
    () =>
      SURE_INITIATIVE.pillars.find((p) => p.id === activePillarId) ??
      SURE_INITIATIVE.pillars[0],
    [activePillarId]
  );

  const journeyCounts = useMemo(
    () => summarizeProgressCounts(INCUBATION_JOURNEY),
    []
  );

  const handleStageSelect = (pillarId: string) => {
    setActivePillarId(pillarId);
    setShowSureModules(true);
  };

  return (
    <div className="container">
      {/* 1. Section Identity Header */}
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">{VENTURES_SECTION_IDENTITY.kicker}</p>
          <h2 className="section-title">{VENTURES_SECTION_IDENTITY.heading}</h2>
          <p className="rv-section-sub">{VENTURES_SECTION_IDENTITY.subheading}</p>
        </div>
      </EditorialReveal>

      {/* 2. Featured Initiative: PRAMANA (concise 5-second overview) */}
      <div className="rv-pramana-block">
        <div className="rv-venture-top">
          <p className="rv-eyebrow">{PRAMANA_INITIATIVE.roleLabel}</p>
          <h3 className="rv-venture-title">{PRAMANA_INITIATIVE.name}</h3>
          <p className="rv-venture-tagline">{PRAMANA_INITIATIVE.tagline}</p>
        </div>

        <div className="rv-pramana-grid">
          <SpotlightSurface className="rv-pramana-cell vm-pramana-spotlight">
            <h4 className="rv-cell-heading">Problem &amp; Direction</h4>
            <p className="rv-cell-body">{PRAMANA_INITIATIVE.problem}</p>
          </SpotlightSurface>
          <SpotlightSurface className="rv-pramana-cell vm-pramana-spotlight">
            <h4 className="rv-cell-heading">Stage &amp; Users</h4>
            <p className="rv-cell-body">
              {PRAMANA_INITIATIVE.intendedUsers} {PRAMANA_INITIATIVE.disclaimer}
            </p>
          </SpotlightSurface>
        </div>
      </div>

      {/* 3. Distinct Software Initiative: SURE */}
      <div className="rv-sure-block">
        <div className="rv-sure-head">
          <p className="rv-eyebrow">{SURE_INITIATIVE.roleLabel}</p>
          <h3 className="rv-venture-title">
            {SURE_INITIATIVE.shortName} — {SURE_INITIATIVE.fullName}
          </h3>
          <p className="rv-study-overview">{SURE_INITIATIVE.distinctionNote}</p>
        </div>

        <SurePipelineSchematic
          activePillarId={activePillarId}
          onSelectPillar={handleStageSelect}
        />

        <div className="rv-breakdown-toolbar">
          <p className="rv-progress-line">
            {SURE_INITIATIVE.pillars.length} modular architecture components
          </p>
          <button
            type="button"
            className="btn-dark-outline vm-inline-icon-btn"
            aria-expanded={showSureModules}
            onClick={() => setShowSureModules((prev) => !prev)}
          >
            <span>{showSureModules ? 'Hide Modules' : 'Explore 8 Modules'}</span>
            <ChevronDown
              size={14}
              strokeWidth={1.9}
              aria-hidden="true"
              className={clsx('vm-chevron', showSureModules && 'is-rotated')}
            />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showSureModules && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              style={{ overflow: 'hidden' }}
            >
              <Tabs.Root
                value={activePillarId}
                onValueChange={setActivePillarId}
                orientation="vertical"
                className="rv-sure-explorer"
              >
                <Tabs.List
                  className="rv-sure-tabs"
                  aria-label="SURE technical framework components"
                >
                  {SURE_INITIATIVE.pillars.map((pillar, idx) => {
                    const active = pillar.id === activePillarId;
                    return (
                      <Tabs.Trigger
                        key={pillar.id}
                        value={pillar.id}
                        onClick={() => setActivePillarId(pillar.id)}
                        className={clsx('rv-sure-tab vm-sure-tab', active && 'is-active')}
                      >
                        {active && (
                          <motion.span
                            layoutId="sure-active-rail"
                            className="vm-sure-active-rail"
                            transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                          />
                        )}
                        <span className="rv-sure-tab-num tabular">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="rv-sure-tab-name">{pillar.title}</span>
                        <span className="rv-sure-tab-phase">{pillar.phase}</span>
                      </Tabs.Trigger>
                    );
                  })}
                </Tabs.List>

                <SpotlightSurface className="rv-sure-detail">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activePillar.id}
                      role="tabpanel"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                    >
                      <p className="rv-eyebrow">SURE Module · {activePillar.phase}</p>
                      <h4 className="rv-sure-detail-title">{activePillar.title}</h4>
                      <p className="rv-sure-detail-summary">{activePillar.summary}</p>
                      <ul className="rv-sure-spec-list">
                        {activePillar.specifications.map((spec) => (
                          <li key={spec} className="rv-sure-spec-item">
                            {spec}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </AnimatePresence>
                </SpotlightSurface>
              </Tabs.Root>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Incubation Journey (compact summary by default, full 7 steps on click) */}
      <div className="rv-journey-block">
        <div className="rv-journey-head">
          <div>
            <p className="rv-eyebrow">Execution Status</p>
            <h3 className="rv-subheading-lg">Incubation Roadmap</h3>
          </div>
          <div className="section-header-actions">
            <p className="rv-progress-line tabular">
              {journeyCounts.Completed} completed · {journeyCounts['In Progress']} active ·{' '}
              {journeyCounts.Planned} planned
            </p>
            <button
              type="button"
              className="btn-dark-outline vm-inline-icon-btn"
              aria-expanded={showRoadmap}
              onClick={() => setShowRoadmap((prev) => !prev)}
            >
              <span>{showRoadmap ? 'Hide Steps' : 'View 7 Steps'}</span>
              <ChevronDown
                size={14}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', showRoadmap && 'is-rotated')}
              />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showRoadmap && (
            <motion.ol
              className="rv-timeline"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              style={{ overflow: 'hidden' }}
            >
              {INCUBATION_JOURNEY.map((milestone) => (
                <li
                  key={milestone.step}
                  className={`rv-timeline-item is-${milestone.status.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="rv-timeline-step-col">
                    <span className="rv-timeline-step tabular">
                      Step {String(milestone.step).padStart(2, '0')}.
                    </span>
                    <TimelineStatusBadge status={milestone.status} />
                  </div>

                  <div className="rv-timeline-content">
                    <h4 className="rv-timeline-title">{milestone.title}</h4>
                    <p className="rv-timeline-summary">{milestone.summary}</p>
                  </div>
                </li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
