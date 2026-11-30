import React, { useEffect, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  SendHorizontal,
  Terminal,
  X,
} from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';
import type { LightboxItem } from '../data/projects';

interface TerminalMessage {
  id: string;
  kind: 'user' | 'model' | 'error';
  text: string;
}

const SUGGESTED_PROMPTS = [
  {
    label: 'Research & Uncertainty',
    prompt:
      "Explain Apaar's research on prediction, model uncertainty, and expert disagreement.",
  },
  {
    label: 'Pramana & SURE',
    prompt: 'What are Pramana and SURE, and how do they differ?',
  },
  {
    label: 'Top 4 Vercel flagships',
    prompt:
      "Summarize Apaar's top 4 GitHub and Vercel builds: ECOsonic-, RoomAI, AftermathVision, and Comic.",
  },
];

function renderFormattedText(text: string): React.ReactNode {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface PortfolioDialogsProps {
  contactOpen: boolean;
  onContactOpenChange: (open: boolean) => void;
  lightboxItem: LightboxItem | null;
  onCloseLightbox: () => void;
}

export function PortfolioDialogs({
  contactOpen,
  onContactOpenChange,
  lightboxItem,
  onCloseLightbox,
}: PortfolioDialogsProps) {
  // Contact Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  // AI Terminal state
  const [aiOpen, setAiOpen] = useState(false);
  const [messages, setMessages] = useState<TerminalMessage[]>([]);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'model'; text: string }>>([]);
  const [queryInput, setQueryInput] = useState('');
  const [inFlight, setInFlight] = useState(false);
  const termLogRef = useRef<HTMLDivElement | null>(null);
  const termInputRef = useRef<HTMLInputElement | null>(null);

  // Cmd/Ctrl + K quick shortcut to toggle AI Terminal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setAiOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (aiOpen && termLogRef.current) {
      termLogRef.current.scrollTop = termLogRef.current.scrollHeight;
    }
  }, [messages, aiOpen]);

  const handleContactOpenChange = (open: boolean) => {
    if (open) {
      setFormError('');
      setSubmittedName(null);
    }
    onContactOpenChange(open);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setFormError('');
    setSubmittedName(trimmedName);
  };

  const sendAiQuery = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || inFlight) return;
    setInFlight(true);
    setQueryInput('');

    const userMsgId = `u-${Date.now()}`;
    const modelMsgId = `m-${Date.now() + 1}`;
    setMessages((prev) => [
      ...prev,
      { id: userMsgId, kind: 'user', text },
      { id: modelMsgId, kind: 'model', text: 'Thinking...' },
    ]);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, history }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.reply) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMsgId
              ? {
                  ...m,
                  kind: 'error',
                  text: data.error || `Unable to respond (${resp.status}).`,
                }
              : m
          )
        );
      } else {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMsgId ? { ...m, kind: 'model', text: data.reply } : m
          )
        );
        setHistory((prev) => {
          const next = [
            ...prev,
            { role: 'user' as const, text },
            { role: 'model' as const, text: data.reply as string },
          ];
          return next.length > 12 ? next.slice(-12) : next;
        });
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === modelMsgId
            ? { ...m, kind: 'error', text: 'Network error contacting AI assistant.' }
            : m
        )
      );
    } finally {
      setInFlight(false);
      window.setTimeout(() => termInputRef.current?.focus(), 20);
    }
  };

  const handleClearTerminal = () => {
    setHistory([]);
    setMessages([]);
    termInputRef.current?.focus();
  };

  return (
    <>
      {/* Floating Corner AI Terminal Trigger */}
      <motion.button
        type="button"
        className="ai-fab"
        id="aiFab"
        aria-label="Open AI Portfolio Terminal Chat (Cmd+K)"
        title="Ask AI about Apaar's work (⌘K)"
        onClick={() => setAiOpen(true)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
      >
        <Terminal size={18} strokeWidth={1.85} aria-hidden="true" />
      </motion.button>

      {/* AI Terminal Dialog */}
      <ModalShell
        open={aiOpen}
        onOpenChange={setAiOpen}
        backdropClassName="ai-term-backdrop"
        panelClassName="ai-term-window"
      >
        <div className="ai-term-bar">
          <Dialog.Title className="ai-term-title" id="aiTermTitle">
            Apaar Agarwal AI Terminal
          </Dialog.Title>
          <div className="ai-term-actions">
            <button
              type="button"
              className="ai-term-action-btn vm-inline-icon-btn"
              onClick={handleClearTerminal}
            >
              <RotateCcw size={12} strokeWidth={1.85} aria-hidden="true" />
              <span>Clear</span>
            </button>
            <Dialog.Close asChild>
              <button
                type="button"
                className="ai-term-action-btn vm-inline-icon-btn"
                aria-label="Close AI terminal"
              >
                <X size={13} strokeWidth={1.9} aria-hidden="true" />
                <span>Close</span>
              </button>
            </Dialog.Close>
          </div>
        </div>

        <div className="ai-term-log" ref={termLogRef} aria-live="polite">
          <div className="ai-term-banner">
            <strong>Ask Me Anything</strong>
            <br />
            Hey — ask me about my research on prediction, uncertainty &amp; rater disagreement, Pramana, SURE, ECOsonic-, RoomAI, or how I work.
          </div>

          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: EDITORIAL_EASE }}
                className={
                  msg.kind === 'user'
                    ? 'ai-term-msg-user'
                    : msg.kind === 'model'
                      ? 'ai-term-msg-model'
                      : 'ai-term-msg-error'
                }
              >
                {msg.kind === 'user' ? (
                  `$ ${msg.text}`
                ) : msg.kind === 'error' ? (
                  `Error: ${msg.text}`
                ) : msg.text === 'Thinking...' ? (
                  <span className="vm-inline-icon-btn">
                    <Loader2 size={13} className="vm-spin" aria-hidden="true" />
                    <span>Thinking...</span>
                  </span>
                ) : (
                  renderFormattedText(msg.text)
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="ai-term-prompts" aria-label="Suggested questions">
          {SUGGESTED_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              className="ai-term-chip"
              onClick={() => sendAiQuery(item.prompt)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <form
          className="ai-term-form"
          onSubmit={(e) => {
            e.preventDefault();
            sendAiQuery(queryInput);
          }}
        >
          <span className="ai-term-prompt-sign" aria-hidden="true">
            $
          </span>
          <input
            ref={termInputRef}
            type="text"
            className="ai-term-input"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Ask a question"
            aria-label="Terminal question input"
            autoComplete="off"
            maxLength={1500}
            autoFocus
          />
          <button
            type="submit"
            className="ai-term-send vm-inline-icon-btn"
            disabled={inFlight}
          >
            <span>Ask</span>
            <SendHorizontal size={12} strokeWidth={2} aria-hidden="true" />
          </button>
        </form>
      </ModalShell>

      {/* Contact Dialog */}
      <ModalShell
        open={contactOpen}
        onOpenChange={handleContactOpenChange}
        panelClassName="modal-box"
      >
        <div className="modal-header">
          <Dialog.Title className="modal-title" id="contactModalTitle">
            Contact Apaar Agarwal
          </Dialog.Title>
          <Dialog.Close asChild>
            <button
              type="button"
              className="modal-close"
              aria-label="Close contact dialog"
            >
              <X size={16} strokeWidth={1.9} aria-hidden="true" />
            </button>
          </Dialog.Close>
        </div>

        {submittedName ? (
          <motion.div
            className="modal-success"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
          >
            <div className="vm-inline-icon-btn" style={{ marginBottom: 6 }}>
              <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
              <strong>Note saved.</strong>
            </div>
            Thank you, {submittedName}. For an immediate reply, you can also email{' '}
            <strong>apaaragarwal117@gmail.com</strong>.
          </motion.div>
        ) : (
          <>
            <p className="modal-sub">
              Write directly to me at{' '}
              <a href="mailto:apaaragarwal117@gmail.com" className="modal-link">
                apaaragarwal117@gmail.com
              </a>{' '}
              or{' '}
              <a
                href="https://github.com/ApaarAg"
                target="_blank"
                rel="noopener noreferrer"
                className="modal-link"
              >
                github.com/ApaarAg
              </a>
              , or leave a note below.
            </p>
            <form onSubmit={handleContactSubmit} noValidate>
              <div className="modal-field">
                <label className="modal-label" htmlFor="cName">
                  Your name
                </label>
                <input
                  className="modal-input"
                  id="cName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Priya Nair"
                  required
                />
              </div>
              <div className="modal-field">
                <label className="modal-label" htmlFor="cEmail">
                  Email address
                </label>
                <input
                  className="modal-input"
                  id="cEmail"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@organization.com"
                  required
                />
              </div>
              <div className="modal-field">
                <label className="modal-label" htmlFor="cNote">
                  Topic
                </label>
                <input
                  className="modal-input"
                  id="cNote"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Role, AI/ML project, or collaboration"
                />
              </div>
              {formError && <div className="modal-error">{formError}</div>}
              <button type="submit" className="modal-submit">
                Send Message
              </button>
            </form>
          </>
        )}
      </ModalShell>

      {/* Fullscreen Capture Lightbox Dialog */}
      <ModalShell
        open={lightboxItem !== null}
        onOpenChange={(open) => {
          if (!open) onCloseLightbox();
        }}
        panelClassName="lightbox-box"
      >
        {lightboxItem && (
          <>
            <div className="lightbox-bar">
              <div className="lightbox-meta">
                <Dialog.Title asChild>
                  <strong>{lightboxItem.title}</strong>
                </Dialog.Title>
                <span className="lightbox-host">{lightboxItem.hostLabel}</span>
              </div>
              <div className="lightbox-actions">
                <a
                  href={lightboxItem.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-light lightbox-visit-btn vm-inline-icon-btn"
                >
                  <span>Visit Live App</span>
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </a>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="modal-close"
                    aria-label="Close fullscreen preview"
                  >
                    <X size={16} strokeWidth={1.9} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
            </div>
            <div className="lightbox-img-wrap">
              <img
                className="lightbox-img"
                src={lightboxItem.img}
                alt={lightboxItem.alt}
                referrerPolicy="no-referrer"
              />
            </div>
          </>
        )}
      </ModalShell>
    </>
  );
}
