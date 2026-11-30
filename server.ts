import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  PORTFOLIO_SYSTEM_INSTRUCTION,
  validateChatPayload,
} from './src/utils/portfolioChat.ts';
import {
  isTransientModelError,
  validateContactPayload,
} from './src/utils/contactMessage.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONTACT_STORE_PATH = path.resolve(__dirname, '.data', 'contact-messages.jsonl');

async function generateWithTimeout<T>(promise: Promise<T>, timeoutMs = 11000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Gemini request timed out.')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      chatConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  app.post('/api/contact', async (req, res) => {
    const parsed = validateContactPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const id = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    const receivedAt = new Date().toISOString();
    const record = {
      id,
      receivedAt,
      ...parsed.data,
    };

    try {
      await fs.promises.mkdir(path.dirname(CONTACT_STORE_PATH), { recursive: true });
      await fs.promises.appendFile(CONTACT_STORE_PATH, `${JSON.stringify(record)}\n`, 'utf8');
      res.status(201).json({
        ok: true,
        id,
        receivedAt,
      });
    } catch {
      res.status(500).json({ error: 'Unable to save contact message right now.' });
    }
  });

  app.post('/api/chat', async (req, res) => {
    const parsed = validateChatPayload(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Add it in Settings > Secrets to enable the live AI terminal.',
      });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...parsed.history.map((turn) => ({
        role: turn.role,
        parts: [{ text: turn.text }],
      })),
      {
        role: 'user',
        parts: [{ text: parsed.message }],
      },
    ];

    const attempts: Array<{ model: string; useLowThinking: boolean }> = [
      { model: 'gemini-4-hydrogen', useLowThinking: true },
      { model: 'gemini-3.1-flash-lite', useLowThinking: false },
      { model: 'gemini-3.1-flash-lite', useLowThinking: false },
    ];

    let lastError: unknown = null;
    for (let i = 0; i < attempts.length; i++) {
      const { model, useLowThinking } = attempts[i];
      try {
        const response = await generateWithTimeout(
          ai.models.generateContent({
            model,
            contents,
            config: {
              systemInstruction: PORTFOLIO_SYSTEM_INSTRUCTION,
              ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
            },
          }),
          11000
        );
        const reply = (response.text ?? '').trim();
        if (!reply) {
          lastError = new Error('Model returned an empty response.');
          continue;
        }
        res.json({ reply, model });
        return;
      } catch (err) {
        lastError = err;
        if (!isTransientModelError(err)) {
          break;
        }
        if (i < attempts.length - 1) {
          await new Promise((r) => setTimeout(r, 350));
        }
      }
    }

    let errMsg =
      lastError instanceof Error
        ? lastError.message
        : 'Unable to reach Gemini service right now.';
    try {
      const parsedErr = JSON.parse(errMsg);
      if (parsedErr?.error?.message) {
        errMsg = parsedErr.error.message;
      }
    } catch {
      // Keep plain message as-is
    }
    if (errMsg.includes('API_KEY_INVALID') || errMsg.includes('PERMISSION_DENIED') || errMsg.includes('403')) {
      res.status(403).json({
        error:
          'API key error: please check your GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }
    const isUnavailable =
      errMsg.toLowerCase().includes('high demand') ||
      errMsg.toLowerCase().includes('timed out') ||
      errMsg.includes('503');
    res.status(isUnavailable ? 503 : 502).json({ error: errMsg });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
