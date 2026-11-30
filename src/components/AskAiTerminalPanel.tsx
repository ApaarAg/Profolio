import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Loader2, Maximize2, RotateCcw, SendHorizontal } from 'lucide-react';
import {
  SUGGESTED_AI_PROMPTS,
  type TerminalMessage,
} from '../utils/usePortfolioChat';
import { ARCHIVE_BUILDS, FLAGSHIP_PROJECTS } from '../data/projects';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';

const KNOWN_PORTFOLIO_LINKS = new Set([
  'https://github.com/ApaarAg',
  'https://vercel.com/apaarags-projects',
  ...FLAGSHIP_PROJECTS.flatMap(({ liveUrl, repoUrl }) => [liveUrl, repoUrl]),
  ...ARCHIVE_BUILDS.flatMap(({ liveUrl, repoUrl }) => [liveUrl, repoUrl]),
]);

function renderBoldText(text: string): React.ReactNode {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderInlineText(text: string): React.ReactNode {
  const linkPattern = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)|(https:\/\/[^\s<>()]+)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = linkPattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(<React.Fragment key={key++}>{renderBoldText(text.slice(lastIndex, match.index))}</React.Fragment>);
    }

    const isMarkdownLink = Boolean(match[1]);
    const rawUrl = (isMarkdownLink ? match[2] : match[3]) ?? '';
    const trailingPunctuation = isMarkdownLink ? '' : rawUrl.match(/[.,!?;:]+$/)?.[0] ?? '';
    const href = trailingPunctuation ? rawUrl.slice(0, -trailingPunctuation.length) : rawUrl;
    const label = isMarkdownLink ? match[1] : href;

    if (KNOWN_PORTFOLIO_LINKS.has(href)) {
      nodes.push(
        <a key={key++} href={href} target="_blank" rel="noopener noreferrer">
          {renderBoldText(label)}
        </a>
      );
      if (trailingPunctuation) nodes.push(trailingPunctuation);
    } else {
      nodes.push(<React.Fragment key={key++}>{match[0]}</React.Fragment>);
    }
    lastIndex = linkPattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(<React.Fragment key={key}>{renderBoldText(text.slice(lastIndex))}</React.Fragment>);
  }
  return nodes;
}

export function renderFormattedText(text: string): React.ReactNode {
  const blocks = String(text || '')
    .replace(/\r\n?/g, '\n')
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean);

  return blocks.map((block, blockIndex) => {
    const lines = block.split('\n').map((line) => line.trim());
    const isListItem = (line: string) => /^\s*(?:[-*•]|\d+[.)])\s+/.test(line);
    const firstListIndex = lines.findIndex(isListItem);
    const listLines = firstListIndex < 0 ? [] : lines.slice(firstListIndex);
    const isListBlock = listLines.length > 0 && listLines.every(isListItem);

    if (isListBlock) {
      const items = listLines.map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''));
      const isNumbered = /^\s*\d+[.)]\s+/.test(listLines[0]);
      const List = isNumbered ? 'ol' : 'ul';

      return (
        <React.Fragment key={blockIndex}>
          {firstListIndex > 0 && <p>{renderInlineText(lines.slice(0, firstListIndex).join(' '))}</p>}
          <List>
            {items.map((item, itemIndex) => (
              <li key={itemIndex}>{renderInlineText(item)}</li>
            ))}
          </List>
        </React.Fragment>
      );
    }

    return (
      <p key={blockIndex}>
        {lines.map((line, lineIndex) => (
          <React.Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {renderInlineText(line)}
          </React.Fragment>
        ))}
      </p>
    );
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
