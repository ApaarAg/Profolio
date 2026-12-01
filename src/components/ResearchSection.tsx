import React, { useMemo, useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  CircleDashed,
  Clock3,
} from 'lucide-react';
import clsx from 'clsx';
import {
  FEATURED_RESEARCH_PROJECT,
  LITERATURE_CATEGORIES,
  RESEARCH_IDENTITY,
  RESEARCH_LITERATURE,
  filterLiteratureByCategory,
  getLiteratureCategoryCounts,
  summarizeProgressCounts,
  type LiteratureGroup,
  type WorkStatus,
} from '../data/researchAndVentures';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SegmentedControl,
  SpotlightSurface,
} from './ui/MotionPrimitives';

function StatusBadge({ status }: { status: WorkStatus }) {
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

type SignalId = 'prediction' | 'uncertainty' | 'disagreement';

function TriSignalSchematic({
  activeSignal,
  onSelectSignal,
}: {
  activeSignal: SignalId | null;
  onSelectSignal: (id: SignalId) => void;
}) {
  const predHot = activeSignal === null || activeSignal === 'prediction';
  const uncHot = activeSignal === null || activeSignal === 'uncertainty';
  const disHot = activeSignal === null || activeSignal === 'disagreement';

  return (
    <SpotlightSurface className="rv-diagram-box">
      <svg
        className="rv-diagram-svg"
        viewBox="0 0 600 254"
        role="img"
        aria-label="Schematic showing how Prediction, Model Uncertainty, and Expert Disagreement map into a calibration and escalation matrix"
      >
        <defs>
          <marker
            id="rvArrow"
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

        {/* Left interactive nodes */}
        <g
          className="vm-svg-node"
          onClick={() => onSelectSignal('prediction')}
          style={{ opacity: predHot ? 1 : 0.45, transition: 'opacity 180ms ease' }}
        >
          <line x1="14" y1="22" x2="184" y2="22" stroke="rgba(255,255,255,0.22)" />
          <text x="14" y="42" fill="#9a9a9a" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            01.
          </text>
          <text x="40" y="42" fill="#f4f4f4" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Model Prediction
          </text>
          <text x="14" y="59" fill="#9a9a9a" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Point label / score
          </text>
        </g>

        <g
          className="vm-svg-node"
          onClick={() => onSelectSignal('uncertainty')}
          style={{ opacity: uncHot ? 1 : 0.45, transition: 'opacity 180ms ease' }}
        >
          <line x1="14" y1="92" x2="184" y2="92" stroke="rgba(255,255,255,0.28)" />
          <text x="14" y="112" fill="#d4d4d4" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            02.
          </text>
          <text x="40" y="112" fill="#f4f4f4" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Model Uncertainty
          </text>
          <text x="14" y="129" fill="#9a9a9a" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Epistemic / aleatoric spread
          </text>
        </g>

        <g
          className="vm-svg-node"
          onClick={() => onSelectSignal('disagreement')}
          style={{ opacity: disHot ? 1 : 0.45, transition: 'opacity 180ms ease' }}
        >
          <line x1="14" y1="162" x2="184" y2="162" stroke="rgba(255,255,255,0.28)" />
          <text x="14" y="182" fill="#d4d4d4" fontSize="11.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            03.
          </text>
          <text x="40" y="182" fill="#f4f4f4" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Expert Disagreement
          </text>
          <text x="14" y="199" fill="#9a9a9a" fontSize="11" fontFamily="Plus Jakarta Sans, sans-serif">
            Multi-rater label variance
          </text>
          <line x1="14" y1="220" x2="184" y2="220" stroke="rgba(255,255,255,0.12)" />
        </g>

        {/* Animated Signal Flow Paths */}
        <motion.path
          d="M 192 42 C 222 42, 224 116, 244 116"
          fill="none"
          stroke={activeSignal === 'prediction' ? '#f4f4f4' : 'rgba(255,255,255,0.32)'}
          strokeWidth={activeSignal === 'prediction' ? 1.8 : 1.25}
          markerEnd="url(#rvArrow)"
          initial={{ pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: predHot ? 1 : 0.25 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M 192 116 L 244 116"
          fill="none"
          stroke={activeSignal === 'uncertainty' ? '#ffffff' : '#d4d4d4'}
          strokeWidth={activeSignal === 'uncertainty' ? 2 : 1.35}
          markerEnd="url(#rvArrow)"
          initial={{ pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: uncHot ? 1 : 0.25 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EDITORIAL_EASE }}
        />
        <motion.path
          d="M 192 184 C 222 184, 224 116, 244 116"
          fill="none"
          stroke={activeSignal === 'disagreement' ? '#ffffff' : '#d4d4d4'}
          strokeWidth={activeSignal === 'disagreement' ? 2 : 1.35}
          markerEnd="url(#rvArrow)"
          initial={{ pathLength: 0, opacity: 0.3 }}
          whileInView={{ pathLength: 1, opacity: disHot ? 1 : 0.25 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.6, delay: 0.14, ease: EDITORIAL_EASE }}
        />

        {/* Right: Calibration & Escalation Regimes */}
        <text
          x="256"
          y="34"
          fill="#c7c7c7"
          fontSize="15.5"
          fontStyle="italic"
          fontFamily="Cormorant Garamond, Georgia, serif"
        >
          Trust Calibration Regimes
        </text>
        <line x1="256" y1="44" x2="586" y2="44" stroke="rgba(255,255,255,0.2)" />

        <g style={{ opacity: activeSignal === 'prediction' ? 1 : 0.9 }}>
          <text x="256" y="70" fill="#e5e5e5" fontSize="12.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            Low Uncertainty · Low Disagreement
          </text>
          <text x="256" y="87" fill="#9a9a9a" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif">
            Consensus region for human-supported use
          </text>
          <line x1="256" y1="102" x2="586" y2="102" stroke="rgba(255,255,255,0.1)" />
        </g>

        <rect
          x="256"
          y="112"
          width="330"
          height="58"
          rx="4"
          fill={activeSignal === 'disagreement' ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.05)'}
          stroke={activeSignal === 'disagreement' ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.42)'}
        />
        <text x="270" y="135" fill="#f4f4f4" fontSize="12.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
          High Confidence · High Disagreement
        </text>
        <text x="270" y="153" fill="#d4d4d4" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif">
          Silent failure blind spot — escalate to clinicians
        </text>

        <g style={{ opacity: activeSignal === 'uncertainty' ? 1 : 0.9 }}>
          <text x="256" y="197" fill="#e5e5e5" fontSize="12.5" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
            High Uncertainty · Any Disagreement
          </text>
          <text x="256" y="214" fill="#9a9a9a" fontSize="11.5" fontFamily="Plus Jakarta Sans, sans-serif">
            Insufficient certainty — abstain or defer prediction
          </text>
          <line x1="256" y1="230" x2="586" y2="230" stroke="rgba(255,255,255,0.12)" />
        </g>
      </svg>

      <p className="rv-diagram-caption">
        High confidence does not imply clinician consensus—separating all three exposes blind spots.
      </p>
    </SpotlightSurface>
  );
}

export function ResearchSection() {
  const [activeSignal, setActiveSignal] = useState<SignalId | null>(null);
  const [showStudyBreakdown, setShowStudyBreakdown] = useState(false);
  const [openStudyIds, setOpenStudyIds] = useState<string[]>([]);
  const [showLiterature, setShowLiterature] = useState(false);
  const [activeLitGroup, setActiveLitGroup] = useState<LiteratureGroup>('All');
  const [openRelevanceIds, setOpenRelevanceIds] = useState<Record<string, boolean>>({});

  const progressCounts = useMemo(
    () => summarizeProgressCounts(FEATURED_RESEARCH_PROJECT.sections),
    []
  );
  const litCounts = useMemo(
    () => getLiteratureCategoryCounts(RESEARCH_LITERATURE),
    []
  );
  const filteredPapers = useMemo(
    () => filterLiteratureByCategory(RESEARCH_LITERATURE, activeLitGroup),
    [activeLitGroup]
  );

  const allExpanded = openStudyIds.length === FEATURED_RESEARCH_PROJECT.sections.length;

  const toggleAllStudySections = () => {
    if (allExpanded) {
      setOpenStudyIds([]);
    } else {
      setOpenStudyIds(FEATURED_RESEARCH_PROJECT.sections.map((s) => s.id));
    }
  };

  const toggleRelevance = (id: string) => {
    setOpenRelevanceIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const litFilterOptions = useMemo(
    () =>
      LITERATURE_CATEGORIES.map((cat) => ({
        id: cat,
        label: cat,
        count: litCounts[cat],
      })),
    [litCounts]
  );

  return (
    <div className="container">
      {/* 1. Header */}
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">{RESEARCH_IDENTITY.kicker}</p>
          <h2 className="section-title">{RESEARCH_IDENTITY.heading}</h2>
        </div>
        <p className="rv-header-meta">XAI · Uncertainty · Medical AI</p>
      </EditorialReveal>

      {/* 2. Research Identity Spread */}
      <EditorialReveal className="rv-identity-grid" delay={0.04}>
        <div className="rv-identity-main">
          <p className="rv-kicker-serif">Core Question</p>
          <h3 className="rv-question-heading">{RESEARCH_IDENTITY.primaryQuestion}</h3>
          <blockquote className="rv-philosophy-quote">
            &ldquo;{RESEARCH_IDENTITY.philosophy}&rdquo;
          </blockquote>
          <p className="rv-note-muted">{RESEARCH_IDENTITY.authoredNote}</p>
        </div>

        <div className="rv-areas-col">
          <p className="rv-kicker-serif">Focus Areas</p>
          <ul className="rv-areas-list">
            {RESEARCH_IDENTITY.areas.map((area, idx) => (
              <li key={area} className="rv-areas-item">
                <span className="rv-areas-num tabular">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span className="rv-areas-label">{area}</span>
              </li>
            ))}
          </ul>
        </div>
      </EditorialReveal>

      {/* 3. Featured Research Study */}
      <div className="rv-study-block">
        <EditorialReveal className="rv-study-head">
          <div>
            <p className="rv-kicker-serif">
              Ongoing Study · {FEATURED_RESEARCH_PROJECT.subtitle}
            </p>
            <h3 className="rv-study-title">{FEATURED_RESEARCH_PROJECT.title}</h3>
            <p className="rv-study-overview">{FEATURED_RESEARCH_PROJECT.overview}</p>
          </div>
          <p className="rv-progress-line tabular">
            {progressCounts.Completed} framed · {progressCounts['In Progress']} ongoing ·{' '}
            {progressCounts.Planned} planned
          </p>
        </EditorialReveal>

        {/* Interactive Tri-Signal Separation & Calibration Matrix */}
        <div className="rv-signal-showcase">
          <div className="rv-signals-list">
            {FEATURED_RESEARCH_PROJECT.signals.map((sig) => {
              const isSelected = activeSignal === sig.id;
              return (
                <button
                  key={sig.id}
                  type="button"
                  onMouseEnter={() => setActiveSignal(sig.id)}
                  onMouseLeave={() => setActiveSignal(null)}
                  onFocus={() => setActiveSignal(sig.id)}
                  onBlur={() => setActiveSignal(null)}
                  onClick={() =>
                    setActiveSignal((prev) => (prev === sig.id ? null : sig.id))
                  }
                  className={clsx('rv-signal-row vm-signal-btn', isSelected && 'is-highlighted')}
                >
                  <div className="rv-signal-row-head">
                    <span className="rv-signal-index tabular">{sig.index}.</span>
                    <strong className="rv-signal-label">{sig.label}</strong>
                    <span className="rv-signal-question">{sig.question}</span>
                  </div>
                  <p className="rv-signal-detail">{sig.detail}</p>
                </button>
              );
            })}
          </div>

          <TriSignalSchematic
            activeSignal={activeSignal}
            onSelectSignal={(id) =>
              setActiveSignal((prev) => (prev === id ? null : id))
            }
          />
        </div>

        {/* Study Breakdown Toggle (concise by default, full 9 sections on click) */}
        <div className="rv-breakdown-toolbar">
          <h4 className="rv-subheading">
            Study Notes ({FEATURED_RESEARCH_PROJECT.sections.length} stages)
          </h4>
          <div className="section-header-actions">
            {showStudyBreakdown && (
              <button
                type="button"
                className="rv-text-action vm-inline-icon-btn"
                onClick={toggleAllStudySections}
              >
                <ChevronsUpDown size={14} strokeWidth={1.8} aria-hidden="true" />
                <span>{allExpanded ? 'Collapse details' : 'Expand details'}</span>
              </button>
            )}
            <button
              type="button"
              className="btn-dark-outline vm-inline-icon-btn"
              aria-expanded={showStudyBreakdown}
              onClick={() => setShowStudyBreakdown((prev) => !prev)}
            >
              <span>{showStudyBreakdown ? 'Hide Study Notes' : 'Read Study Notes'}</span>
              <ChevronDown
                size={14}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', showStudyBreakdown && 'is-rotated')}
              />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {showStudyBreakdown && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              style={{ overflow: 'hidden' }}
            >
              <Accordion.Root
                type="multiple"
                value={openStudyIds}
                onValueChange={setOpenStudyIds}
                className="rv-accordion"
              >
                {FEATURED_RESEARCH_PROJECT.sections.map((sec, index) => {
                  const isOpen = openStudyIds.includes(sec.id);
                  return (
                    <Accordion.Item
                      key={sec.id}
                      value={sec.id}
                      className={clsx('rv-accordion-item', isOpen && 'is-open')}
                    >
                      <Accordion.Trigger className="rv-accordion-trigger">
                        <div className="rv-accordion-left">
                          <span className="rv-accordion-num tabular">
                            {String(index + 1).padStart(2, '0')}.
                          </span>
                          <span className="rv-accordion-title">{sec.title}</span>
                        </div>

                        <div className="rv-accordion-right">
                          <StatusBadge status={sec.status} />
                          <span className="rv-meta-sep" aria-hidden="true">
                            ·
                          </span>
                          <span className="rv-accordion-state vm-accordion-chevron-wrap">
                            <span>{isOpen ? 'Hide' : 'Read'}</span>
                            <ChevronDown
                              size={14}
                              strokeWidth={1.9}
                              aria-hidden="true"
                              className={clsx('vm-chevron', isOpen && 'is-rotated')}
                            />
                          </span>
                        </div>
                      </Accordion.Trigger>

                      <p className="rv-accordion-summary">{sec.summary}</p>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <Accordion.Content forceMount asChild>
                            <motion.div
                              className="rv-accordion-panel vm-accordion-motion"
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                            >
                              <p className="rv-accordion-details">{sec.details}</p>
                            </motion.div>
                          </Accordion.Content>
                        )}
                      </AnimatePresence>
                    </Accordion.Item>
                  );
                })}
              </Accordion.Root>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Curated Research Literature Library (collapsed by default) */}
      <div className="rv-literature-block">
        <div className="rv-lit-header">
          <div>
            <p className="rv-kicker-serif">Reading List</p>
            <h3 className="rv-subheading-lg">
              Foundational Papers ({RESEARCH_LITERATURE.length} Studied)
            </h3>
            <p className="rv-lit-disclaimer">
              Key XAI, concept, and uncertainty papers guiding this work (0 self-authored claims).
            </p>
          </div>

          <button
            type="button"
            className="btn-dark-outline vm-inline-icon-btn"
            aria-expanded={showLiterature}
            onClick={() => setShowLiterature((prev) => !prev)}
          >
            <span>{showLiterature ? 'Hide Reading List' : 'Browse 10 Papers'}</span>
            <ChevronDown
              size={14}
              strokeWidth={1.9}
              aria-hidden="true"
              className={clsx('vm-chevron', showLiterature && 'is-rotated')}
            />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {showLiterature && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              style={{ overflow: 'hidden' }}
            >
              <div style={{ marginBottom: 20 }}>
                <SegmentedControl
                  options={litFilterOptions}
                  value={activeLitGroup}
                  onChange={setActiveLitGroup}
                  layoutId="literature-filter-thumb"
                  ariaLabel="Filter curated literature by domain"
                />
              </div>

              <div className="rv-bib-ledger">
                {filteredPapers.map((paper) => {
                  const relOpen = Boolean(openRelevanceIds[paper.id]);
                  return (
                    <article key={paper.id} className="rv-bib-row">
                      <div className="rv-bib-meta-col">
                        <p className="rv-bib-year-topic tabular">
                          <span className="rv-bib-topic">{paper.topicTag}</span> · {paper.year}
                        </p>
                        <p className="rv-bib-category">{paper.category}</p>
                      </div>

                      <div className="rv-bib-body-col">
                        <h4 className="rv-bib-title">{paper.title}</h4>
                        <p className="rv-bib-desc">{paper.description}</p>

                        {relOpen && (
                          <p id={`lit-rel-${paper.id}`} className="rv-bib-relevance">
                            <em className="rv-bib-rel-lead">Relevance — </em>
                            {paper.relevance}
                          </p>
                        )}
                      </div>

                      <div className="rv-bib-actions">
                        <button
                          type="button"
                          className="rv-text-action vm-inline-icon-btn"
                          aria-expanded={relOpen}
                          aria-controls={`lit-rel-${paper.id}`}
                          onClick={() => toggleRelevance(paper.id)}
                        >
                          <span>{relOpen ? 'Hide' : 'Relevance'}</span>
                          <ChevronDown
                            size={13}
                            strokeWidth={1.9}
                            aria-hidden="true"
                            className={clsx('vm-chevron', relOpen && 'is-rotated')}
                          />
                        </button>

                        <a
                          href={paper.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-repo-link vm-inline-icon-link"
                        >
                          <span>Paper</span>
                          <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
