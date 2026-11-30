import React, { useMemo, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Eye, GitBranch, Maximize2 } from 'lucide-react';
import clsx from 'clsx';
import {
  ARCHIVE_BUILDS,
  FLAGSHIP_PROJECTS,
  type LightboxItem,
} from '../data/projects';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SegmentedControl,
  SpotlightSurface,
} from './ui/MotionPrimitives';

type PlateMode = 'snapshot' | 'arch';

interface FlagshipProjectsSectionProps {
  onOpenLightbox: (item: LightboxItem) => void;
}

export function FlagshipProjectsSection({
  onOpenLightbox,
}: FlagshipProjectsSectionProps) {
  const [activeId, setActiveId] = useState<string>(FLAGSHIP_PROJECTS[0].id);
  const [plateMode, setPlateMode] = useState<PlateMode>('snapshot');

  const activeFlagship = useMemo(
    () =>
      FLAGSHIP_PROJECTS.find((p) => p.id === activeId) ?? FLAGSHIP_PROJECTS[0],
    [activeId]
  );

  const stageModeOptions = useMemo(
    () =>
      [
        { id: 'snapshot' as const, label: 'Preview' },
        { id: 'arch' as const, label: 'Architecture' },
      ] as const,
    []
  );

  return (
    <div className="container">
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">Selected Works</p>
          <h2 className="section-title">Flagship Builds</h2>
        </div>
        <div className="section-header-actions">
          <a
            href="https://vercel.com/apaarags-projects"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-dark-outline vm-inline-icon-btn"
          >
            <span>Vercel Profile</span>
            <ArrowUpRight size={14} strokeWidth={1.85} aria-hidden="true" />
          </a>
          <a
            href="https://github.com/ApaarAg?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-light vm-inline-icon-btn"
          >
            <span>GitHub (18 Repos)</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </EditorialReveal>

      {/* Asymmetric 38/62 Darkroom Exhibition Folio */}
      <Tabs.Root
        value={activeId}
        onValueChange={setActiveId}
        orientation="vertical"
        className="folio-layout"
        id="flagshipStage"
      >
        <Tabs.List className="folio-index" aria-label="Select flagship deployment">
          {FLAGSHIP_PROJECTS.map((project) => {
            const isAct = project.id === activeId;
            return (
              <div
                key={project.id}
                className={clsx('folio-item vm-folio-item', isAct && 'is-active')}
              >
                {isAct && (
                  <motion.span
                    layoutId="folio-active-accent"
                    className="vm-folio-accent"
                    transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                  />
                )}
                <Tabs.Trigger
                  value={project.id}
                  onClick={() => setActiveId(project.id)}
                  className="folio-trigger"
                  aria-expanded={isAct}
                >
                  <span className="folio-title">{project.title}</span>
                  <span className="folio-domain">{project.shortDomain}</span>
                </Tabs.Trigger>

                <AnimatePresence initial={false}>
                  {isAct && (
                    <motion.div
                      key={`${project.id}-drawer`}
                      className="folio-drawer"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.24, ease: EDITORIAL_EASE }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className="folio-desc">{project.desc}</p>
                      <p className="folio-why">
                        <strong>Why I built it</strong>
                        {project.why}
                      </p>
                      <p className="folio-proof">
                        <strong>Solved</strong>
                        {project.solved}
                      </p>
                      <p className="folio-stack">{project.stack}</p>
                      <div className="folio-actions">
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-light vm-inline-icon-btn"
                        >
                          <span>Visit Live App</span>
                          <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                        </a>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="project-repo-link vm-inline-icon-link"
                        >
                          <GitBranch size={13} strokeWidth={1.85} aria-hidden="true" />
                          <span>GitHub Source</span>
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </Tabs.List>

        <SpotlightSurface className="folio-plate" id="stageFrame">
          <AnimatePresence mode="wait" initial={false}>
            {plateMode === 'snapshot' ? (
              <motion.img
                key={`img-${activeFlagship.id}`}
                className="stage-preview-img"
                src={activeFlagship.img}
                alt={activeFlagship.alt}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
              />
            ) : (
              <motion.div
                key={`arch-${activeFlagship.id}`}
                className="stage-arch-view"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              >
                <p className="stage-arch-lead">
                  {activeFlagship.title} pipeline ({activeFlagship.stack})
                </p>
                <div className="stage-arch-steps">
                  {activeFlagship.pipeline.map((step, idx) => (
                    <motion.div
                      key={step.title}
                      className="stage-arch-node"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: idx * 0.045,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <div className="stage-arch-step-num">Stage {idx + 1}</div>
                      <div className="stage-arch-node-title">{step.title}</div>
                      <p className="stage-arch-node-desc">{step.desc}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="folio-plate-bar">
            <a
              href={activeFlagship.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="folio-plate-host vm-inline-icon-link"
            >
              <span>{activeFlagship.hostLabel}</span>
              <ArrowUpRight size={12} strokeWidth={1.9} aria-hidden="true" />
            </a>

            <div className="folio-plate-controls">
              <SegmentedControl
                options={stageModeOptions}
                value={plateMode}
                onChange={setPlateMode}
                layoutId="stage-mode-thumb"
                ariaLabel="Preview display mode"
                variant="compact"
              />
              <button
                type="button"
                className="stage-step-btn vm-inline-icon-btn"
                onClick={() =>
                  onOpenLightbox({
                    title: activeFlagship.title,
                    hostLabel: activeFlagship.hostLabel,
                    liveUrl: activeFlagship.liveUrl,
                    img: activeFlagship.img,
                    alt: activeFlagship.alt,
                  })
                }
                aria-label="Expand preview fullscreen"
              >
                <Maximize2 size={12} strokeWidth={1.9} aria-hidden="true" />
                <span>Expand</span>
              </button>
            </div>
          </div>
        </SpotlightSurface>
      </Tabs.Root>

      <div className="editorial-quote">
        <blockquote>
          &ldquo;Anyone can build a demo that survives a screenshot; real engineering starts the hour a stranger clicks something you didn&rsquo;t rehearse.&rdquo;
        </blockquote>
        <cite>Shipping rule · Live builds only</cite>
      </div>

      {/* Secondary Archive Builds */}
      <div className="archive-block">
        <div className="archive-toolbar-row">
          <h3 className="archive-title">Earlier Builds &amp; Explorations</h3>
          <p className="project-meta">
            Vetted for live functionality · Click any preview to inspect full-size
          </p>
        </div>

        <div className="archive-ledger" id="projectsGrid">
          {ARCHIVE_BUILDS.map((item, idx) => (
            <motion.article
              key={item.id}
              className="project-row"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.28, delay: idx * 0.04, ease: EDITORIAL_EASE }}
            >
              <button
                type="button"
                className="project-thumb-btn"
                onClick={() =>
                  onOpenLightbox({
                    title: item.subtitle,
                    hostLabel: item.hostLabel,
                    liveUrl: item.liveUrl,
                    img: item.img,
                    alt: item.alt,
                  })
                }
                aria-label={`Inspect ${item.title} live screenshot`}
              >
                <img
                  src={item.img}
                  alt={item.alt}
                  className="project-thumb-img"
                  loading="lazy"
                />
              </button>

              <div className="project-row-head">
                <h4 className="project-name">{item.title}</h4>
                <p className="project-meta">{item.meta}</p>
              </div>

              <div className="project-row-body">
                <p className="project-desc">{item.desc}</p>
                <p className="project-proof">
                  <strong>Built:</strong>
                  {item.proof}
                </p>
              </div>

              <div className="project-row-links">
                <button
                  type="button"
                  className="project-preview-link vm-inline-icon-btn"
                  onClick={() =>
                    onOpenLightbox({
                      title: item.subtitle,
                      hostLabel: item.hostLabel,
                      liveUrl: item.liveUrl,
                      img: item.img,
                      alt: item.alt,
                    })
                  }
                >
                  <Eye size={13} strokeWidth={1.85} aria-hidden="true" />
                  <span>Preview</span>
                </button>
                <a
                  href={item.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-repo-link vm-inline-icon-link"
                >
                  <span>Live App</span>
                  <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                </a>
                <a
                  href={item.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="project-repo-link vm-inline-icon-link"
                >
                  <span>GitHub</span>
                  <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="projects-footer-note">
          <span>
            Showing only live, end-to-end builds vetted for quality &amp; working deployment.
          </span>
          <div className="section-header-actions">
            <a
              href="https://vercel.com/apaarags-projects"
              target="_blank"
              rel="noopener noreferrer"
              className="project-repo-link vm-inline-icon-link"
            >
              <span>Vercel deployments</span>
              <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
            </a>
            <a
              href="https://github.com/ApaarAg?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              className="project-repo-link vm-inline-icon-link"
            >
              <span>All repositories on GitHub</span>
              <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
