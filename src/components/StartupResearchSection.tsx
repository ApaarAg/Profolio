import React, { useMemo, useState } from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CircleDashed,
  Clock3,
} from 'lucide-react';
import clsx from 'clsx';
import {
  FEATURED_RESEARCH_PROJECT,
  INCUBATION_JOURNEY,
  LITERATURE_CATEGORIES,
  PRAMANA_INITIATIVE,
  RESEARCH_IDENTITY,
  RESEARCH_LITERATURE,
  SURE_INITIATIVE,
  filterLiteratureByCategory,
  getLiteratureCategoryCounts,
  type LiteratureGroup,
  type WorkStatus,
} from '../data/researchAndVentures';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SegmentedControl,
  SpotlightSurface,
} from './ui/MotionPrimitives';

type DrawerTab = 'none' | 'modules' | 'roadmap' | 'study' | 'papers';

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

export function StartupResearchSection() {
  const [drawer, setDrawer] = useState<DrawerTab>('none');
  const [activePillarId, setActivePillarId] = useState<string>(
    SURE_INITIATIVE.pillars[0].id
  );
  const [openStudyIds, setOpenStudyIds] = useState<string[]>([]);
  const [activeLitGroup, setActiveLitGroup] = useState<LiteratureGroup>('All');
  const [openRelevanceIds, setOpenRelevanceIds] = useState<Record<string, boolean>>({});

  const activePillar = useMemo(
    () =>
      SURE_INITIATIVE.pillars.find((p) => p.id === activePillarId) ??
      SURE_INITIATIVE.pillars[0],
    [activePillarId]
  );

  const litCounts = useMemo(
    () => getLiteratureCategoryCounts(RESEARCH_LITERATURE),
    []
  );
  const filteredPapers = useMemo(
    () => filterLiteratureByCategory(RESEARCH_LITERATURE, activeLitGroup),
    [activeLitGroup]
  );
  const litFilterOptions = useMemo(
    () =>
      LITERATURE_CATEGORIES.map((cat) => ({
        id: cat,
        label: cat,
        count: litCounts[cat],
      })),
    [litCounts]
  );

  const toggleDrawer = (target: Exclude<DrawerTab, 'none'>) => {
    setDrawer((prev) => (prev === target ? 'none' : target));
  };

  const toggleRelevance = (id: string) => {
    setOpenRelevanceIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="container">
      <EditorialReveal className="section-header mb-6">
        <div>
          <p className="section-kicker">Startup &amp; Research</p>
          <h2 className="section-title">What I&rsquo;m Building Next</h2>
        </div>
        <p className="rv-header-meta">Pre-traction startup · Pre-print study</p>
      </EditorialReveal>

      <div
        className="rv-pramana-grid"
        style={{
          borderTop: '1px solid var(--line-strong)',
          borderBottom: drawer !== 'none' ? '1px solid var(--line)' : 'none',
          padding: drawer !== 'none' ? '22px 0' : '22px 0 0',
        }}
      >
        {/* Startup & Technical Framework */}
        <SpotlightSurface className="rv-pramana-cell vm-pramana-spotlight">
          <p className="rv-eyebrow">Startup · Pre-traction &amp; Pre-funding</p>
          <h3 className="rv-cell-heading" style={{ fontSize: 28, marginBottom: 8 }}>
            {PRAMANA_INITIATIVE.name} &amp; {SURE_INITIATIVE.shortName}
          </h3>
          <p className="rv-cell-body">
            {PRAMANA_INITIATIVE.tagline} Powered by {SURE_INITIATIVE.shortName} (
            {SURE_INITIATIVE.fullName})—a modular pipeline flagging overconfident AI errors
            (IP in progress; no patent claimed).
          </p>

          <div className="section-header-actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="rv-text-action vm-inline-icon-btn"
              aria-expanded={drawer === 'modules'}
              onClick={() => toggleDrawer('modules')}
            >
              <span>8 SURE Modules</span>
              <ChevronDown
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', drawer === 'modules' && 'is-rotated')}
              />
            </button>
            <button
              type="button"
              className="rv-text-action vm-inline-icon-btn"
              aria-expanded={drawer === 'roadmap'}
              onClick={() => toggleDrawer('roadmap')}
            >
              <span>7-Step Roadmap</span>
              <ChevronDown
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', drawer === 'roadmap' && 'is-rotated')}
              />
            </button>
          </div>
        </SpotlightSurface>

        {/* Research Paper */}
        <SpotlightSurface className="rv-pramana-cell vm-pramana-spotlight">
          <p className="rv-eyebrow">Research Paper · In Progress (0 published)</p>
          <h3 className="rv-cell-heading" style={{ fontSize: 28, marginBottom: 8 }}>
            {FEATURED_RESEARCH_PROJECT.title}
          </h3>
          <p className="rv-cell-body">
            {FEATURED_RESEARCH_PROJECT.overview} &ldquo;{RESEARCH_IDENTITY.philosophy}&rdquo;
            Focused on XAI, uncertainty quantification, and multi-rater medical AI.
          </p>

          <div className="section-header-actions" style={{ marginTop: 16 }}>
            <button
              type="button"
              className="rv-text-action vm-inline-icon-btn"
              aria-expanded={drawer === 'study'}
              onClick={() => toggleDrawer('study')}
            >
              <span>Study Outline ({FEATURED_RESEARCH_PROJECT.sections.length})</span>
              <ChevronDown
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', drawer === 'study' && 'is-rotated')}
              />
            </button>
            <button
              type="button"
              className="rv-text-action vm-inline-icon-btn"
              aria-expanded={drawer === 'papers'}
              onClick={() => toggleDrawer('papers')}
            >
              <span>Papers Studied ({RESEARCH_LITERATURE.length})</span>
              <ChevronDown
                size={13}
                strokeWidth={1.9}
                aria-hidden="true"
                className={clsx('vm-chevron', drawer === 'papers' && 'is-rotated')}
              />
            </button>
          </div>
        </SpotlightSurface>
      </div>

      {/* On-Demand Expandable Details (Collapsed by default) */}
      <AnimatePresence initial={false}>
        {drawer === 'modules' && (
          <motion.div
            key="sr-modules"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ overflow: 'hidden', paddingTop: 20 }}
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

        {drawer === 'roadmap' && (
          <motion.ol
            key="sr-roadmap"
            className="rv-timeline"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ overflow: 'hidden', marginTop: 20 }}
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
                  <StatusBadge status={milestone.status} />
                </div>

                <div className="rv-timeline-content">
                  <h4 className="rv-timeline-title">{milestone.title}</h4>
                  <p className="rv-timeline-summary">{milestone.summary}</p>
                </div>
              </li>
            ))}
          </motion.ol>
        )}

        {drawer === 'study' && (
          <motion.div
            key="sr-study"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ overflow: 'hidden', paddingTop: 20 }}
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

        {drawer === 'papers' && (
          <motion.div
            key="sr-papers"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
            style={{ overflow: 'hidden', paddingTop: 20 }}
          >
            <div style={{ marginBottom: 16 }}>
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
  );
}
