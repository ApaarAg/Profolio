import { useCallback, useRef, useState } from 'react';

export interface TerminalMessage {
  id: string;
  kind: 'user' | 'model' | 'error';
  text: string;
  failedPrompt?: string;
}

export const SUGGESTED_AI_PROMPTS = [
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

export function usePortfolioChat() {
  const [messages, setMessages] = useState<TerminalMessage[]>([]);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'model'; text: string }>>([]);
  const [inFlight, setInFlight] = useState(false);
  const inFlightRef = useRef(false);

  const sendQuery = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || inFlightRef.current) return false;
      inFlightRef.current = true;
      setInFlight(true);

      const userMsgId = `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const modelMsgId = `m-${Date.now() + 1}-${Math.random().toString(36).slice(2, 6)}`;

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
                    failedPrompt: text,
                  }
                : m
            )
          );
        } else {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === modelMsgId ? { ...m, kind: 'model', text: data.reply as string } : m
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
        return true;
      } catch {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === modelMsgId
              ? {
                  ...m,
                  kind: 'error',
                  text: 'Network error contacting AI assistant.',
                  failedPrompt: text,
                }
              : m
          )
        );
        return false;
      } finally {
        inFlightRef.current = false;
        setInFlight(false);
      }
    },
    [history]
  );

  const clearChat = useCallback(() => {
    setHistory([]);
    setMessages([]);
  }, []);

  return {
    messages,
    inFlight,
    sendQuery,
    clearChat,
  };
}
