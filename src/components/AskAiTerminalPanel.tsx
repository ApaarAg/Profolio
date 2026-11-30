import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Maximize2, RotateCcw, SendHorizontal } from 'lucide-react';
import {
  SUGGESTED_AI_PROMPTS,
  type TerminalMessage,
} from '../utils/usePortfolioChat';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';

function renderFormattedText(text: string): React.ReactNode {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

interface AskAiTerminalPanelProps {
  messages: TerminalMessage[];
  inFlight: boolean;
  onSend: (text: string) => Promise<boolean> | void;
  onClear: () => void;
  variant?: 'inline' | 'modal';
  onOpenModal?: () => void;
  autoFocusInput?: boolean;
  inputLabelId?: string;
}

export function AskAiTerminalPanel({
  messages,
  inFlight,
  onSend,
  onClear,
  variant = 'inline',
  onOpenModal,
  autoFocusInput = false,
  inputLabelId = 'askAiInput',
}: AskAiTerminalPanelProps) {
  const [queryInput, setQueryInput] = useState('');
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages]);

  const submitQuery = async (raw: string) => {
    const text = raw.trim();
    if (!text || inFlight) return;
    setQueryInput('');
    await onSend(text);
    window.setTimeout(() => {
      if (variant === 'modal') {
        inputRef.current?.focus();
      }
    }, 20);
  };

  return (
    <div className={variant === 'inline' ? 'ct-ai-shell' : 'ai-term-inner'}>
      {variant === 'inline' && (
        <div className="ai-term-bar">
          <span className="ai-term-title">Apaar Agarwal AI Terminal</span>
          <div className="ai-term-actions">
            <button
              type="button"
              className="ai-term-action-btn vm-inline-icon-btn"
              onClick={onClear}
            >
              <RotateCcw size={12} strokeWidth={1.85} aria-hidden="true" />
              <span>Clear</span>
            </button>
            {onOpenModal && (
              <button
                type="button"
                className="ai-term-action-btn vm-inline-icon-btn"
                onClick={onOpenModal}
                aria-label="Expand AI terminal"
              >
                <Maximize2 size={12} strokeWidth={1.85} aria-hidden="true" />
                <span>Expand</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="ai-term-log" ref={logRef} aria-live="polite">
        <div className="ai-term-banner">
          <strong>Ask Me Anything</strong>
          <br />
          Ask about my research on prediction, uncertainty &amp; rater disagreement, Pramana, SURE, ECOsonic-, RoomAI, or my Batch of 2024-2028 background.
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
                <div className="ai-term-err-row">
                  <span>Error: {msg.text}</span>
                  {msg.failedPrompt && (
                    <button
                      type="button"
                      className="ai-term-retry-btn"
                      disabled={inFlight}
                      onClick={() => submitQuery(msg.failedPrompt!)}
                    >
                      Retry
                    </button>
                  )}
                </div>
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
        {SUGGESTED_AI_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            className="ai-term-chip"
            disabled={inFlight}
            onClick={() => submitQuery(item.prompt)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <form
        className="ai-term-form"
        onSubmit={(e) => {
          e.preventDefault();
          submitQuery(queryInput);
        }}
      >
        <span className="ai-term-prompt-sign" aria-hidden="true">
          $
        </span>
        <input
          ref={inputRef}
          id={inputLabelId}
          type="text"
          className="ai-term-input"
          value={queryInput}
          onChange={(e) => setQueryInput(e.target.value)}
          placeholder="Ask a question about Apaar's projects or research..."
          aria-label="Ask AI question input"
          autoComplete="off"
          maxLength={1500}
          autoFocus={autoFocusInput}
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
    </div>
  );
}
