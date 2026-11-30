import React, { useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'motion/react';
import { ArrowUpRight, RotateCcw, Terminal, X } from 'lucide-react';
import { ModalShell } from './ui/ModalShell';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';
import { ContactFormCard } from './ContactFormCard';
import { AskAiTerminalPanel } from './AskAiTerminalPanel';
import type { LightboxItem } from '../data/projects';
import type { TerminalMessage } from '../utils/usePortfolioChat';

interface PortfolioDialogsProps {
  contactOpen: boolean;
  onContactOpenChange: (open: boolean) => void;
  aiOpen: boolean;
  onAiOpenChange: (open: boolean) => void;
  messages: TerminalMessage[];
  inFlight: boolean;
  onSendAi: (text: string) => Promise<boolean> | void;
  onClearAi: () => void;
  lightboxItem: LightboxItem | null;
  onCloseLightbox: () => void;
}

export function PortfolioDialogs({
  contactOpen,
  onContactOpenChange,
  aiOpen,
  onAiOpenChange,
  messages,
  inFlight,
  onSendAi,
  onClearAi,
  lightboxItem,
  onCloseLightbox,
}: PortfolioDialogsProps) {
  // Cmd/Ctrl + K quick shortcut to toggle AI Terminal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onAiOpenChange(!aiOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [aiOpen, onAiOpenChange]);

  return (
    <>
      {/* Floating Corner AI Terminal Trigger */}
      <motion.button
        type="button"
        className="ai-fab"
        id="aiFab"
        aria-label="Open Ask AI Terminal Chat (Cmd+K)"
        title="Ask AI about Apaar's work (⌘K)"
        onClick={() => onAiOpenChange(true)}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.16, ease: EDITORIAL_EASE }}
      >
        <Terminal size={16} strokeWidth={1.9} aria-hidden="true" />
        <span className="ai-fab-label">Ask AI</span>
      </motion.button>

      {/* AI Terminal Dialog */}
      <ModalShell
        open={aiOpen}
        onOpenChange={onAiOpenChange}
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
              onClick={onClearAi}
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

        <AskAiTerminalPanel
          messages={messages}
          inFlight={inFlight}
          onSend={onSendAi}
          onClear={onClearAi}
          variant="modal"
          autoFocusInput
          inputLabelId="modal-ask-ai-input"
        />
      </ModalShell>

      {/* Contact Dialog */}
      <ModalShell
        open={contactOpen}
        onOpenChange={onContactOpenChange}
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
          , or send a note below.
        </p>

        <ContactFormCard idPrefix="modal-contact" compact />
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
