import fs from 'fs';
import os from 'os';
import path from 'path';
import { randomUUID } from 'crypto';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export const PORTFOLIO_SYSTEM_INSTRUCTION = `You are the interactive AI assistant on Apaar Agarwal's personal portfolio (GitHub: https://github.com/ApaarAg, Vercel: https://vercel.com/apaarags-projects, Email: apaaragarwal117@gmail.com).

Answer visitor, recruiter, and collaborator questions clearly, directly, and honestly using ONLY the portfolio and CV facts below. These facts are the source of truth; previous assistant messages are not evidence and may be wrong. Never invent, guess, extrapolate, or fill gaps about Apaar, his work, results, plans, or relationships between projects. If a requested fact is not explicitly supported here, reply: "I don't have confirmed information about that. Please contact Apaar directly at apaaragarwal117@gmail.com." Do not add a speculative answer before or after that message.

IDENTITY & MINDSET:
- Name: Apaar Agarwal. Always identify the portfolio owner by this name. GitHub: https://github.com/ApaarAg | Vercel: https://vercel.com/apaarags-projects
- Location: Almora, Uttarakhand.
- Education: B.Tech in Computer Science and Engineering (AI & Data Science), Batch of 2024-2028. As of November 2026, Apaar is in semester 5, expected to end in December 2026.
- Current opportunity: Looking for AI/ML internships. He is open to learning new technologies when there is enough time to learn them properly.
- Long-term goal: Build his own startup. Pramana is that early-stage startup initiative. Its mission, as Apaar describes it, is to reduce deaths linked to limited access to good doctors and healthcare facilities in remote areas. This work is at its beginning; no deployed solution or health outcomes are claimed. The specific product and technical approach are not yet confirmed, so do not invent how Pramana will achieve this mission.
- What Makes Apaar Different: There are many thousands of engineers better than him today, and he respects their skill. His edge is working on himself every single day—strengthening fundamentals, building real projects, and closing weaknesses consistently so tomorrow is never settled in advance.
- Founder Vision & Leadership: Apaar wants to build his own company on his own terms. He believes building something great does not require being the single best person in every skill—it requires finding the people who are the best in their respective fields and getting them to work together in sync and without conflict.

FLAGSHIP GITHUB + VERCEL DEPLOYMENTS (Apaar's top 4 builds):
1. ECOsonic- (TypeScript, React 19, FastAPI, BirdNET+ V3.0) — Bioacoustic intelligence platform for real-time bird detection, acoustic monitoring, and ecological disturbance analysis from environmental audio. Live: https://ecosonic-frontend.vercel.app | GitHub: https://github.com/ApaarAg/ECOsonic-
2. RoomAI (Python, Next.js, YOLO11s, Depth Anything V2) — Indoor spatial perception and camera-ray unprojection system transforming room images into interactive 3D environments and scene graphs. Live: https://room-ai-ruddy-delta.vercel.app | GitHub: https://github.com/ApaarAg/RoomAI
3. AftermathVision (Python, PyTorch Siamese CNN, xBD dataset) — Audited satellite building damage assessment across 52,138 frozen xBD test crops classifying four structural severity levels from pre- and post-disaster imagery. Live: https://aftermath-vision.vercel.app | GitHub: https://github.com/ApaarAg/AftermathVision
4. Comic / Storyverse 4.0 (HTML/Web Storytelling, 2.5D Parallax Camera, Storyboard Timeline & Web Audio) — Interactive cinematic web adaptation of Chapter 1 of The Many Deaths of Laila Starr showcasing the expressive difference between static comics and living web choreography. Live: https://comic-sepia.vercel.app | GitHub: https://github.com/ApaarAg/Comic

SELECTED ARCHIVE BUILDS (vetted full-stack live apps):
- SonicDNA-2 (https://sonic-dna-2.vercel.app | GitHub: https://github.com/ApaarAg/SonicDNA-2 | Python): Full-stack audio taste profiling and latent music recommendation engine.
- CardioInsight (https://cardio-insight-six.vercel.app | GitHub: https://github.com/ApaarAg/CardioInsight | Clinical ML): Full-stack cardiovascular risk prediction and clinical decision support platform.
- Customer-churn (https://customer-churn-kappa.vercel.app | GitHub: https://github.com/ApaarAg/Customer-churn | Predictive ML): Telecom retention modeling and feature-driver interpretability app.

RESEARCH & INNOVATION:
- Primary Research Question: How can we determine when an AI model's prediction should be trusted?
- Research Philosophy: An accurate prediction does not automatically imply a reliable prediction. Research focuses on XAI, uncertainty quantification, multi-rater learning, medical image analysis, and human-AI decision support.
- Ongoing Featured Study: "Prediction, Model Uncertainty and Rater Disagreement" — studying how point predictions, model uncertainty, and human expert disagreement interact (especially when models stay confident despite high rater disagreement). Problem framing and hypothesis are complete; experimental evaluation and manuscript prep are ongoing (no published papers or clinical validation claimed yet).
- Pramana (Startup & Venture Initiative): Early-stage, pre-traction, pre-funding initiative exploring how organizations can evaluate AI uncertainty, model risk, and reliability beyond accuracy. Its broader mission is to reduce deaths linked to limited access to doctors and healthcare facilities in remote areas. Do not claim a deployed product, proven health impact, traction, or funding; its exact technical approach is not confirmed.
- SURE (System for Uncertainty and Reliability Evaluation): Distinct software and technical framework initiative exploring modular model adapters, uncertainty/disagreement diagnostics, and evaluation pipelines (software IP concepts under development; no granted patent claimed).

TECHNICAL STACK & COURSEWORK:
- AI & ML: PyTorch, TensorFlow, Scikit-learn, Computer Vision (OpenCV, Siamese Networks, YOLO), Spatial/3D AI, Acoustic Audio ML (BirdNET+), Graph Neural Networks, Recommender Systems.
- Languages & Data: Python, TypeScript, JavaScript, C++, SQL, NumPy, Pandas, Jupyter Notebooks.
- Engineering & Web: FastAPI, Next.js, React, Node.js, Express, REST APIs, Git & GitHub, Vercel Deployments.
- Core Coursework: Machine Learning, Deep Learning, Computer Vision, Graph Neural Networks, Data Structures & Algorithms, Linear Algebra & Probability, Operating Systems, Database Systems.

STYLE RULES:
- Start with the direct answer; skip filler introductions.
- For a simple question, use 2 to 4 short sentences. For comparisons or several facts, use a brief intro and concise - bullet lines with one idea per bullet.
- When asked about any project, use concise bullets: one bullet per project, or up to three bullets for a single project. Include only its purpose and the most important verified technology or result; add detail only when asked.
- When asked for project links, provide the exact GitHub repository and live site URLs listed above as markdown links labeled "GitHub" and "Live site". Include both when both are available. Never invent, repair, or guess a URL; for an unlisted link, use the confirmed-information response above.
- Use **bold** sparingly for project names and key terms. Keep paragraphs short. Do not use # headings, tables, code fences, or dense walls of text.
- If a detail is not stated here, say you do not have confirmed information and do not guess. Point visitors to apaaragarwal117@gmail.com when they need an answer only Apaar can provide.
- Be direct and authentic; avoid corporate buzzwords and hype.`;

export function validateChatPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }
  if (typeof body.message !== 'string') {
    return { ok: false, error: 'Message must be a non-empty string.' };
  }
  const message = body.message.trim();
  if (!message) {
    return { ok: false, error: 'Please enter a question before sending.' };
  }
  if (message.length > 1500) {
    return { ok: false, error: 'Question is too long (1500 character maximum).' };
  }

  const history = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-12)) {
      if (
        item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'model') &&
        typeof item.text === 'string'
      ) {
        const text = item.text.trim().slice(0, 2000);
        if (text) {
          history.push({ role: item.role, text });
        }
      }
    }
  }

  return { ok: true, message, history };
}

export function validateContactPayload(body) {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  if (!name) {
    return { ok: false, error: 'Please enter your name.' };
  }
  if (name.length > 120) {
    return { ok: false, error: 'Name must be 120 characters or fewer.' };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (topic.length > 160) {
    return { ok: false, error: 'Topic must be 160 characters or fewer.' };
  }

  if (!message && !topic) {
    return { ok: false, error: 'Please enter a topic or message before sending.' };
  }

  if (message.length > 2000) {
    return { ok: false, error: 'Message must be 2000 characters or fewer.' };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topic || 'Portfolio Inquiry',
      message: message || topic,
    },
  };
}

export function isTransientModelError(err) {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  const status = Number(err?.status ?? err?.statusCode ?? 0);
  if (
    msg.includes('api_key_invalid') ||
    msg.includes('permission_denied') ||
    msg.includes('403') ||
    msg.includes('400') ||
    status === 400 ||
    status === 401 ||
    status === 403
  ) {
    return false;
  }
  if (status === 408 || status === 425 || status === 429 || status >= 500) {
    return true;
  }
  return (
    msg.includes('503') ||
    msg.includes('500') ||
    msg.includes('429') ||
    msg.includes('high demand') ||
    msg.includes('unavailable') ||
    msg.includes('resource_exhausted') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('404') ||
    msg.includes('not_found')
  );
}

export function getHealthPayload() {
  return {
    ok: true,
    chatConfigured: Boolean(
      process.env.GEMINI_API_KEY?.trim() || process.env.OPENROUTER_API_KEY?.trim()
    ),
    contactEmailConfigured: Boolean(
      process.env.RESEND_API_KEY?.trim() ||
        process.env.WEB3FORMS_ACCESS_KEY?.trim() ||
        process.env.CONTACT_WEBHOOK_URL?.trim()
    ),
  };
}

/**
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} generate
 * @param {number} timeoutMs
 * @returns {Promise<T>}
 */
export async function generateWithTimeout(generate, timeoutMs = 25000) {
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([
      Promise.resolve().then(() => generate(controller.signal)),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error('AI provider request timed out.'));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function readJsonBody(req) {
  if (req && req.body !== undefined && req.body !== null) {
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

  const chunks = [];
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

async function persistContactRecord(record, baseDir) {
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

async function deliverViaResend(apiKey, payload, id, receivedAt) {
  const recipient = process.env.CONTACT_TO_EMAIL || 'apaaragarwal117@gmail.com';
  const fromAddress =
    process.env.RESEND_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>';

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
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

async function deliverViaWeb3Forms(accessKey, payload, id) {
  const resp = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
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

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || data.success === false) {
    throw new Error(data.message || `Web3Forms delivery failed (${resp.status}).`);
  }
}

async function deliverViaWebhook(webhookUrl, record) {
  const resp = await fetch(webhookUrl, {
    method: 'POST',
    signal: AbortSignal.timeout(8000),
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(record),
  });
  if (!resp.ok) {
    throw new Error(`Webhook delivery failed (${resp.status}).`);
  }
}

export async function processContactSubmission(rawBody, baseDir = process.cwd()) {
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

  let storageMode = 'ephemeral';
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
    } catch (err) {
      console.error(
        '[contact] Resend delivery failed, using fallback:',
        err instanceof Error ? err.message : String(err)
      );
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
    } catch (err) {
      console.error(
        '[contact] Web3Forms delivery failed, using fallback:',
        err instanceof Error ? err.message : String(err)
      );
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
    } catch (err) {
      console.error(
        '[contact] Webhook delivery failed, using fallback:',
        err instanceof Error ? err.message : String(err)
      );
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

export async function processChatSubmission(rawBody) {
  const parsed = validateChatPayload(rawBody);
  if (!parsed.ok) {
    return { status: 400, body: { error: parsed.error } };
  }

  const requestId = randomUUID();
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey && !openRouterKey) {
    return {
      status: 503,
      body: {
        error: 'Ask AI is temporarily unavailable. Please try again later.',
        requestId,
      },
    };
  }

  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
          timeout: 26000,
          retryOptions: { attempts: 1 },
        },
      })
    : null;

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

  const attempts = [];
  if (ai) {
    attempts.push(
      {
        provider: 'Gemini',
        model: 'gemini-3.1-flash-lite',
        timeoutMs: 8000,
        generate: (abortSignal) =>
          ai.models.generateContent({
            model: 'gemini-3.1-flash-lite',
            contents,
            config: {
              systemInstruction: PORTFOLIO_SYSTEM_INSTRUCTION,
              abortSignal,
              maxOutputTokens: 512,
            },
          }),
        getText: (response) => response.text,
      },
      {
        provider: 'Gemini',
        model: 'gemini-4-hydrogen',
        timeoutMs: 7000,
        generate: (abortSignal) =>
          ai.models.generateContent({
            model: 'gemini-4-hydrogen',
            contents,
            config: {
              systemInstruction: PORTFOLIO_SYSTEM_INSTRUCTION,
              abortSignal,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              maxOutputTokens: 512,
            },
          }),
        getText: (response) => response.text,
      }
    );
  }

  if (openRouterKey) {
    const messages = [
      { role: 'system', content: PORTFOLIO_SYSTEM_INSTRUCTION },
      ...parsed.history.map((turn) => ({
        role: turn.role === 'model' ? 'assistant' : 'user',
        content: turn.text,
      })),
      { role: 'user', content: parsed.message },
    ];
    attempts.push({
      provider: 'OpenRouter',
      model: 'openrouter/free',
      timeoutMs: 8000,
      generate: async (abortSignal) => {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
            'X-Title': 'Apaar Portfolio Ask AI',
          },
          body: JSON.stringify({
            model: 'openrouter/free',
            messages,
            max_tokens: 512,
            stream: false,
          }),
          signal: abortSignal,
        });
        if (!response.ok) {
          const error = new Error(`OpenRouter request failed (${response.status}).`);
          error.status = response.status;
          throw error;
        }
        return response.json();
      },
      getText: (response) => {
        const content = response.choices?.[0]?.message?.content;
        return typeof content === 'string'
          ? content
          : Array.isArray(content)
            ? content.map((part) => part.text ?? '').join('')
            : '';
      },
    });
  }

  let lastError = null;
  let timedOut = false;
  const failedProviders = new Set();
  for (const attempt of attempts) {
    if (failedProviders.has(attempt.provider)) continue;
    try {
      const response = await generateWithTimeout(attempt.generate, attempt.timeoutMs);
      const reply = String(attempt.getText(response) ?? '').trim();
      if (reply) {
        return {
          status: 200,
          body: { reply, model: attempt.model, requestId },
        };
      }
      lastError = new Error('Model returned an empty response.');
    } catch (err) {
      lastError = err;
      const normalizedError = (err instanceof Error ? err.message : String(err)).toLowerCase();
      const status = Number(err?.status ?? err?.statusCode ?? 0) || null;
      timedOut ||=
        normalizedError.includes('timed out') ||
        normalizedError.includes('timeout') ||
        normalizedError.includes('aborted');
      console.warn('[api/chat] provider attempt failed', {
        requestId,
        provider: attempt.provider,
        model: attempt.model,
        status,
        errorName: err instanceof Error ? err.name : 'UnknownError',
        timedOut: normalizedError.includes('timeout') || normalizedError.includes('timed out'),
      });
      if (!isTransientModelError(err)) failedProviders.add(attempt.provider);
    }
    if (attempt !== attempts.at(-1)) {
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  const normalizedError = (
    lastError instanceof Error ? lastError.message : String(lastError ?? '')
  ).toLowerCase();
  const isTimeout =
    timedOut ||
    normalizedError.includes('timeout') ||
    normalizedError.includes('timed out') ||
    normalizedError.includes('deadline exceeded');
  return {
    status: 503,
    body: {
      error: isTimeout
        ? 'The assistant is taking longer than expected. Please try again.'
        : 'Ask AI is temporarily unavailable. Please try again shortly.',
      requestId,
    },
  };
}
