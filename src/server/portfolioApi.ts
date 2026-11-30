import fs from 'fs';
import os from 'os';
import path from 'path';
import type { IncomingMessage } from 'http';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import {
  PORTFOLIO_SYSTEM_INSTRUCTION,
  validateChatPayload,
} from '../utils/portfolioChat.ts';
import {
  isTransientModelError,
  validateContactPayload,
  type ContactPayload,
} from '../utils/contactMessage.ts';

export type ContactDeliveryMode = 'email' | 'webhook' | 'stored' | 'ephemeral';

export interface ContactSubmissionResult {
  status: number;
  body:
    | {
        ok: true;
        id: string;
        receivedAt: string;
        deliveredVia: ContactDeliveryMode;
        emailConfigured: boolean;
      }
    | {
        ok: false;
        error: string;
      };
}

export interface ChatSubmissionResult {
  status: number;
  body:
    | {
        reply: string;
        model: string;
      }
    | {
        error: string;
      };
}

export function getHealthPayload() {
  return {
    ok: true,
    chatConfigured: Boolean(process.env.GEMINI_API_KEY),
    contactEmailConfigured: Boolean(
      process.env.RESEND_API_KEY ||
        process.env.WEB3FORMS_ACCESS_KEY ||
        process.env.CONTACT_WEBHOOK_URL
    ),
  };
}

export async function generateWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs = 5000
): Promise<T> {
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

export async function readJsonBody(
  req: IncomingMessage & { body?: unknown }
): Promise<unknown> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      try {
        return JSON.parse(req.body);
      } catch {
        return null;
      }
    }
    if (Buffer.isBuffer(req.body)) {
      try {
        return JSON.parse(req.body.toString('utf8'));
      } catch {
        return null;
      }
    }
    return req.body;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.length;
    if (totalBytes > 1024 * 1024) {
      throw new Error('Payload too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function persistContactRecord(
  record: Record<string, unknown>,
  baseDir: string
): Promise<'stored' | 'ephemeral'> {
  const line = `${JSON.stringify(record)}\n`;
  const primaryPath = path.resolve(baseDir, '.data', 'contact-messages.jsonl');
  try {
    await fs.promises.mkdir(path.dirname(primaryPath), { recursive: true });
    await fs.promises.appendFile(primaryPath, line, 'utf8');
    return 'stored';
  } catch {
    const tmpPath = path.join(os.tmpdir(), 'apaar-portfolio-contact-messages.jsonl');
    await fs.promises.appendFile(tmpPath, line, 'utf8');
    return 'ephemeral';
  }
}

async function deliverViaResend(
  apiKey: string,
  payload: ContactPayload,
  id: string,
  receivedAt: string
): Promise<void> {
  const recipient = process.env.CONTACT_TO_EMAIL || 'apaaragarwal117@gmail.com';
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [recipient],
      reply_to: payload.email,
      subject: `[Portfolio] ${payload.topic} — ${payload.name}`,
      text: [
        `New portfolio message (${id})`,
        `Received: ${receivedAt}`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Topic: ${payload.topic}`,
        '',
        payload.message,
      ].join('\n'),
    }),
  });

  if (!resp.ok) {
    const detail = await resp.text().catch(() => '');
    throw new Error(`Resend delivery failed (${resp.status}): ${detail}`);
  }
}

async function deliverViaWeb3Forms(
  accessKey: string,
  payload: ContactPayload,
  id: string
): Promise<void> {
  const resp = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: accessKey,
      subject: `[Portfolio] ${payload.topic} — ${payload.name}`,
      from_name: payload.name,
      email: payload.email,
      message: `Ref: ${id}\nTopic: ${payload.topic}\n\n${payload.message}`,
    }),
  });

  const data = (await resp.json().catch(() => ({}))) as { success?: boolean; message?: string };
  if (!resp.ok || data.success === false) {
    throw new Error(data.message || `Web3Forms delivery failed (${resp.status}).`);
  }
}

async function deliverViaWebhook(
  webhookUrl: string,
  record: Record<string, unknown>
): Promise<void> {
  const resp = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  });
  if (!resp.ok) {
    throw new Error(`Webhook delivery failed (${resp.status}).`);
  }
}

export async function processContactSubmission(
  rawBody: unknown,
  baseDir = process.cwd()
): Promise<ContactSubmissionResult> {
  const parsed = validateContactPayload(rawBody);
  if (!parsed.ok) {
    return { status: 400, body: { ok: false, error: parsed.error } };
  }

  const id = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  const receivedAt = new Date().toISOString();
  const record = {
    id,
    receivedAt,
    ...parsed.data,
  };

  let storageMode: 'stored' | 'ephemeral' = 'ephemeral';
  try {
    storageMode = await persistContactRecord(record, baseDir);
  } catch {
    // Continue so external email/webhook providers can still deliver the message.
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (resendKey) {
    try {
      await deliverViaResend(resendKey, parsed.data, id, receivedAt);
      return {
        status: 201,
        body: {
          ok: true,
          id,
          receivedAt,
          deliveredVia: 'email',
          emailConfigured: true,
        },
      };
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          error:
            'Unable to send email right now. Please write directly to apaaragarwal117@gmail.com.',
        },
      };
    }
  }

  if (web3FormsKey) {
    try {
      await deliverViaWeb3Forms(web3FormsKey, parsed.data, id);
      return {
        status: 201,
        body: {
          ok: true,
          id,
          receivedAt,
          deliveredVia: 'email',
          emailConfigured: true,
        },
      };
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          error:
            'Unable to forward message right now. Please write directly to apaaragarwal117@gmail.com.',
        },
      };
    }
  }

  if (webhookUrl) {
    try {
      await deliverViaWebhook(webhookUrl, record);
      return {
        status: 201,
        body: {
          ok: true,
          id,
          receivedAt,
          deliveredVia: 'webhook',
          emailConfigured: true,
        },
      };
    } catch {
      return {
        status: 502,
        body: {
          ok: false,
          error:
            'Unable to forward contact note right now. Please write directly to apaaragarwal117@gmail.com.',
        },
      };
    }
  }

  return {
    status: 201,
    body: {
      ok: true,
      id,
      receivedAt,
      deliveredVia: storageMode,
      emailConfigured: false,
    },
  };
}

export async function processChatSubmission(
  rawBody: unknown
): Promise<ChatSubmissionResult> {
  const parsed = validateChatPayload(rawBody);
  if (!parsed.ok) {
    return { status: 400, body: { error: parsed.error } };
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 503,
      body: {
        error:
          'GEMINI_API_KEY is missing on the server. Add GEMINI_API_KEY in Vercel Environment Variables (or Settings > Secrets in AI Studio) and redeploy.',
      },
    };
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

  // Keep timeouts tight so worst-case retries stay responsive across Node & Vercel functions.
  const attempts: Array<{ model: string; useLowThinking: boolean; timeoutMs: number }> = [
    { model: 'gemini-4-hydrogen', useLowThinking: true, timeoutMs: 4000 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, timeoutMs: 3000 },
    { model: 'gemini-3.1-flash-lite', useLowThinking: false, timeoutMs: 3000 },
  ];

  let lastError: unknown = null;
  for (let i = 0; i < attempts.length; i++) {
    const { model, useLowThinking, timeoutMs } = attempts[i];
    try {
      const response = await generateWithTimeout(
        ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: PORTFOLIO_SYSTEM_INSTRUCTION,
            ...(useLowThinking
              ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
              : {}),
          },
        }),
        timeoutMs
      );
      const reply = (response.text ?? '').trim();
      if (!reply) {
        lastError = new Error('Model returned an empty response.');
        continue;
      }
      return { status: 200, body: { reply, model } };
    } catch (err) {
      lastError = err;
      if (!isTransientModelError(err)) {
        break;
      }
      if (i < attempts.length - 1) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }
  }

  let errMsg =
    lastError instanceof Error
      ? lastError.message
      : 'Unable to reach Gemini service right now.';
  try {
    const parsedErr = JSON.parse(errMsg) as { error?: { message?: string } };
    if (parsedErr?.error?.message) {
      errMsg = parsedErr.error.message;
    }
  } catch {
    // Keep plain error message as-is
  }

  if (
    errMsg.includes('API_KEY_INVALID') ||
    errMsg.includes('PERMISSION_DENIED') ||
    errMsg.includes('403')
  ) {
    return {
      status: 403,
      body: {
        error:
          'API key error: please verify GEMINI_API_KEY in Vercel Environment Variables or Settings > Secrets.',
      },
    };
  }

  const isUnavailable =
    errMsg.toLowerCase().includes('high demand') ||
    errMsg.toLowerCase().includes('timed out') ||
    errMsg.includes('503');
  return { status: isUnavailable ? 503 : 502, body: { error: errMsg } };
}
