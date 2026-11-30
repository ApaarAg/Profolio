import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { ContactFormCard } from './ContactFormCard';
import { AskAiTerminalPanel } from './AskAiTerminalPanel';
import { EditorialReveal } from './ui/MotionPrimitives';
import type { TerminalMessage } from '../utils/usePortfolioChat';

interface ContactAndAiSectionProps {
  messages: TerminalMessage[];
  inFlight: boolean;
  onSendAi: (text: string) => Promise<boolean> | void;
  onClearAi: () => void;
  onOpenAiModal: () => void;
}

export function ContactAndAiSection({
  messages,
  inFlight,
  onSendAi,
  onClearAi,
  onOpenAiModal,
}: ContactAndAiSectionProps) {
  const [emailCopied, setEmailCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText('apaaragarwal117@gmail.com').catch(() => {});
    }
    setEmailCopied(true);
    window.setTimeout(() => setEmailCopied(false), 2000);
  };

  return (
    <div className="container">
      <EditorialReveal className="section-header">
        <div>
          <p className="section-kicker">Direct Channels &amp; Assistant</p>
          <h2 className="section-title">Contact Me &amp; Ask AI</h2>
        </div>

        <div className="section-header-actions">
          <button
            type="button"
            className="btn-dark-outline vm-inline-icon-btn"
            onClick={handleCopyEmail}
          >
            {emailCopied ? (
              <>
                <Check size={14} strokeWidth={2.2} aria-hidden="true" />
                <span>Copied Email</span>
              </>
            ) : (
              <>
                <Copy size={14} strokeWidth={1.9} aria-hidden="true" />
                <span>apaaragarwal117@gmail.com</span>
              </>
            )}
          </button>
          <a
            href="https://github.com/ApaarAg"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-light vm-inline-icon-btn"
          >
            <span>GitHub Profile</span>
            <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
          </a>
        </div>
      </EditorialReveal>

      <div className="ct-grid">
        <div className="ct-panel" id="contact-form">
          <div className="ct-panel-head">
            <p className="rv-eyebrow">Direct Inquiry</p>
            <h3 className="rv-subheading-lg">Send a Message</h3>
            <p className="ct-panel-lead">
              For AI/ML engineering roles, research discussions around Pramana &amp; SURE, or collaboration.
            </p>
          </div>
          <ContactFormCard idPrefix="section-contact" />
        </div>

        <div className="ct-panel" id="ask-ai">
          <div className="ct-panel-head">
            <p className="rv-eyebrow">Interactive Knowledge Assistant</p>
            <h3 className="rv-subheading-lg">Ask AI About My Work</h3>
            <p className="ct-panel-lead">
              Query my flagship Vercel deployments, technical stack, research motivation, or Batch of 2024-2028 background.
            </p>
          </div>
          <AskAiTerminalPanel
            messages={messages}
            inFlight={inFlight}
            onSend={onSendAi}
            onClear={onClearAi}
            variant="inline"
            onOpenModal={onOpenAiModal}
            inputLabelId="section-ask-ai-input"
          />
        </div>
      </div>
    </div>
  );
}
