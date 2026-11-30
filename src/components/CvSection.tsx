import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  CV_FILTERS,
  FLAGSHIP_PROJECTS,
  buildCvSummaryText,
  isCvRowVisible,
  type CvFilterKey,
} from '../data/projects';
import {
  EDITORIAL_EASE,
  EditorialReveal,
  SegmentedControl,
} from './ui/MotionPrimitives';

export function CvSection() {
  const [activeFilter, setActiveFilter] = useState<CvFilterKey>('all');
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    const text = buildCvSummaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="container">
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">Curriculum Vitae</p>
          <h2 className="section-title">Apaar Agarwal</h2>
          <div className="cv-meta-bar">
            <span>B.Tech Computer Science (Batch of 2024-2028)</span>
            <span aria-hidden="true">/</span>
            <span>AI &amp; ML Specialization</span>
            <span aria-hidden="true">/</span>
            <a
              href="https://github.com/ApaarAg"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/ApaarAg
            </a>
            <span aria-hidden="true">/</span>
            <a
              href="https://vercel.com/apaarags-projects"
              target="_blank"
              rel="noopener noreferrer"
            >
              vercel.com/apaarags-projects
            </a>
            <span aria-hidden="true">/</span>
            <a href="mailto:apaaragarwal117@gmail.com">apaaragarwal117@gmail.com</a>
          </div>
        </div>

        <div className="cv-header-actions">
          <button
            type="button"
            className="btn-dark-outline vm-inline-icon-btn"
            id="copyCvBtn"
            onClick={handleCopySummary}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="copied"
                  className="vm-inline-icon-btn"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                >
                  <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>Copied Summary</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  className="vm-inline-icon-btn"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.14 }}
                >
                  <Copy size={14} strokeWidth={1.9} aria-hidden="true" />
                  <span>Copy CV Summary</span>
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          <a
            href="https://vercel.com/apaarags-projects"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-light vm-inline-icon-btn"
          >
            <span>Open Vercel</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </EditorialReveal>

      <SegmentedControl
        options={CV_FILTERS}
        value={activeFilter}
        onChange={setActiveFilter}
        layoutId="cv-filter-thumb"
        ariaLabel="Filter CV sections"
      />

      <div className="cv-ledger">
        <AnimatePresence mode="popLayout" initial={false}>
          {isCvRowVisible('education', activeFilter) && (
            <motion.div
              key="cv-education"
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="cv-section-row"
            >
              <div>
                <h3 className="cv-section-label">Education</h3>
                <p className="cv-section-hint">Batch of 2024-2028</p>
              </div>
              <div className="cv-two-col">
                <div>
                  <h4 className="cv-subhead">B.Tech in Computer Science &amp; Engineering</h4>
                  <p className="cv-body">
                    Computer Science undergraduate (Batch of 2024&ndash;2028)
                    specializing in Artificial Intelligence and Machine Learning.
                    Focused on bridging theory with shipped end-to-end software
                    systems across vision, audio, and spatial data modeling.
                  </p>
                </div>
                <div>
                  <h4 className="cv-subhead">Core Coursework &amp; Self-Study</h4>
                  <p className="cv-body">
                    Machine Learning, Deep Learning, Computer Vision, Graph Neural
                    Networks (PyTorch Geometric), Molecular ML (DeepChem), Data
                    Structures &amp; Algorithms, Linear Algebra &amp; Probability,
                    Operating Systems, and Database Management Systems.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {isCvRowVisible('skills', activeFilter) && (
            <motion.div
              key="cv-skills"
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="cv-section-row"
            >
              <div>
                <h3 className="cv-section-label">Technical Stack</h3>
                <p className="cv-section-hint">Frameworks, languages, tools</p>
              </div>
              <div className="cv-skills-cols">
                <div>
                  <h4 className="cv-subhead">AI &amp; Machine Learning</h4>
                  <p className="cv-body">
                    PyTorch, TensorFlow, Scikit-learn, Siamese Deep Learning,
                    YOLO11s, Depth Anything V2, BirdNET+, Computer Vision (OpenCV),
                    Acoustic Audio ML, Spatial 3D AI, and PyTorch Geometric.
                  </p>
                </div>
                <div>
                  <h4 className="cv-subhead">Languages &amp; Data</h4>
                  <p className="cv-body">
                    Python, TypeScript, JavaScript, C++, SQL, NumPy, Pandas,
                    Jupyter Notebooks, and Algorithms &amp; Data Structures.
                  </p>
                </div>
                <div>
                  <h4 className="cv-subhead">Backend &amp; Deployment</h4>
                  <p className="cv-body">
                    FastAPI, Next.js, React, Node.js, Express, REST APIs, Git &amp;
                    GitHub, Vercel Deployments, Real-Time Audio Pipelines, and
                    Interactive Web Frontends.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {isCvRowVisible('projects', activeFilter) && (
            <motion.div
              key="cv-projects"
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="cv-section-row"
            >
              <div>
                <h3 className="cv-section-label">Flagship Builds</h3>
                <p className="cv-section-hint">Top 4 on GitHub &amp; Vercel</p>
              </div>
              <div className="cv-repo-table">
                {FLAGSHIP_PROJECTS.map((project) => (
                  <div key={project.id} className="cv-repo-line">
                    <div>
                      <div className="cv-repo-title">{project.title}</div>
                      <p className="cv-repo-summary">{project.desc}</p>
                    </div>
                    <div className="project-row-links">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-repo-link vm-inline-icon-link"
                      >
                        <span>Live App</span>
                        <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                      </a>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="project-repo-link vm-inline-icon-link"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight size={13} strokeWidth={1.85} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {isCvRowVisible('mindset', activeFilter) && (
            <motion.div
              key="cv-mindset"
              layout="position"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
              className="cv-section-row"
            >
              <div>
                <h3 className="cv-section-label">Mindset &amp; Vision</h3>
                <p className="cv-section-hint">Work ethic &amp; leadership</p>
              </div>
              <div className="cv-two-col">
                <div>
                  <h4 className="cv-subhead">Daily Self-Improvement</h4>
                  <p className="cv-body">
                    Grounded realism about skill: thousands are ahead today, so I put
                    in daily focused work on math, code, and engineering depth so my
                    trajectory stays relentlessly upward.
                  </p>
                </div>
                <div>
                  <h4 className="cv-subhead">Company Building &amp; Team Harmony</h4>
                  <p className="cv-body">
                    Focused on launching my own company by recruiting people who are
                    best in their domains and keeping the team aligned in sync and free
                    of internal conflict.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
