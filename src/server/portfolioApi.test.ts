import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import chatHandler from '../../api/chat.ts';
import contactHandler from '../../api/contact.ts';
import healthHandler from '../../api/health.ts';
import {
  generateWithTimeout,
  getHealthPayload,
  processChatSubmission,
  processContactSubmission,
} from './portfolioRuntime.mjs';

function createMockResponse() {
  const value = {
    statusCode: 0,
    body: '',
    headers: new Map<string, string>(),
    setHeader(name: string, headerValue: string | number | readonly string[]) {
      this.headers.set(name, String(headerValue));
    },
    end(body?: string) {
      this.body = body ?? '';
    },
  };
  return { value, response: value as unknown as ServerResponse };
}

function createMockRequest(method: string, body?: unknown) {
  return { method, body } as IncomingMessage & { body?: unknown };
}

test('getHealthPayload reflects GEMINI_API_KEY and email provider configuration', () => {
  const keys = [
    'GEMINI_API_KEY',
    'RESEND_API_KEY',
    'WEB3FORMS_ACCESS_KEY',
    'CONTACT_WEBHOOK_URL',
  ];
  const previousValues = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  try {
    for (const key of keys) delete process.env[key];
    assert.deepEqual(getHealthPayload(), {
      ok: true,
      chatConfigured: false,
      contactEmailConfigured: false,
    });

    process.env.GEMINI_API_KEY = '   ';
    process.env.RESEND_API_KEY = '   ';
    process.env.WEB3FORMS_ACCESS_KEY = '   ';
    process.env.CONTACT_WEBHOOK_URL = '   ';
    assert.deepEqual(getHealthPayload(), {
      ok: true,
      chatConfigured: false,
      contactEmailConfigured: false,
    });

    process.env.GEMINI_API_KEY = 'test-key';
    process.env.RESEND_API_KEY = 're_test';
    assert.deepEqual(getHealthPayload(), {
      ok: true,
      chatConfigured: true,
      contactEmailConfigured: true,
    });
  } finally {
    for (const [key, value] of Object.entries(previousValues)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test('processContactSubmission stores record locally when no email key is set and falls back on read-only baseDir', async () => {
  const prevResend = process.env.RESEND_API_KEY;
  const prevWeb3 = process.env.WEB3FORMS_ACCESS_KEY;
  const prevHook = process.env.CONTACT_WEBHOOK_URL;
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'portfolio-contact-test-'));

  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.WEB3FORMS_ACCESS_KEY;
    delete process.env.CONTACT_WEBHOOK_URL;

    const okRes = await processContactSubmission(
      {
        name: 'Priya Nair',
        email: 'priya@example.com',
        topic: 'SURE Research',
        message: 'Interested in collaborating on uncertainty evaluation.',
      },
      tmpDir
    );
    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.ok, true);
    if (okRes.body.ok) {
      assert.equal(okRes.body.deliveredVia, 'stored');
      assert.equal(okRes.body.emailConfigured, false);
    }

    const saved = await fs.promises.readFile(
      path.join(tmpDir, '.data', 'contact-messages.jsonl'),
      'utf8'
    );
    assert.match(saved, /Priya Nair/);

    // Simulate non-writable deployment path (e.g. a regular file used as dir parent)
    const blockingFile = path.join(tmpDir, 'readonly-blocker');
    await fs.promises.writeFile(blockingFile, 'x', 'utf8');
    const fallbackRes = await processContactSubmission(
      {
        name: 'Aarav',
        email: 'aarav@example.com',
        topic: 'RoomAI',
        message: 'Quick question on RoomAI.',
      },
      blockingFile
    );
    assert.equal(fallbackRes.status, 201);
    assert.equal(fallbackRes.body.ok, true);
    if (fallbackRes.body.ok) {
      assert.equal(fallbackRes.body.deliveredVia, 'ephemeral');
    }
  } finally {
    if (prevResend !== undefined) process.env.RESEND_API_KEY = prevResend;
    if (prevWeb3 !== undefined) process.env.WEB3FORMS_ACCESS_KEY = prevWeb3;
    if (prevHook !== undefined) process.env.CONTACT_WEBHOOK_URL = prevHook;
    await fs.promises.rm(tmpDir, { recursive: true, force: true });
  }
});

test('processChatSubmission returns a plain unavailable message when the Gemini key is missing', async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  try {
    delete process.env.GEMINI_API_KEY;
    const res = await processChatSubmission({ message: 'Hello', history: [] });
    assert.equal(res.status, 503);
    assert.ok('error' in res.body);
    assert.equal(res.body.error, 'Ask AI is temporarily unavailable. Please try again later.');
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
  }
});

test('processChatSubmission replaces provider timeout details with a friendly retry message', async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousFetch = globalThis.fetch;
  try {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    globalThis.fetch = async () => {
      throw new Error('Gemini request timed out after 25000ms');
    };

    const result = await processChatSubmission({ message: 'What does Apaar build?' });
    assert.equal(result.status, 503);
    assert.deepEqual(result.body, {
      error: 'The assistant is taking longer than expected. Please try again.',
    });
  } finally {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    globalThis.fetch = previousFetch;
  }
});

test('generateWithTimeout aborts the in-flight request when its budget expires', async () => {
  let signal: AbortSignal | undefined;
  await assert.rejects(
    generateWithTimeout(
      (abortSignal) =>
        new Promise((_, reject) => {
          signal = abortSignal;
          abortSignal.addEventListener('abort', () => reject(abortSignal.reason), {
            once: true,
          });
        }),
      10
    ),
    /Gemini request timed out\./
  );
  assert.ok(signal);
  assert.equal(signal.aborted, true);
});

test('processChatSubmission sends the server Gemini key and returns the generated reply', async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousFetch = globalThis.fetch;
  let requestUrl = '';
  let requestHeaders = new Headers();

  try {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    globalThis.fetch = async (input, init) => {
      requestUrl = String(input);
      const request = input instanceof Request ? input : undefined;
      requestHeaders = new Headers(init?.headers ?? request?.headers);
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: { role: 'model', parts: [{ text: 'Apaar builds AI projects.' }] },
              finishReason: 'STOP',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await processChatSubmission({ message: 'What does Apaar build?' });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, {
      reply: 'Apaar builds AI projects.',
      model: 'gemini-4-hydrogen',
    });
    assert.match(requestUrl, /models\/gemini-4-hydrogen:generateContent/);
    assert.equal(requestHeaders.get('x-goog-api-key'), 'test-gemini-key');
  } finally {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    globalThis.fetch = previousFetch;
  }
});

test('Vercel API routes answer health and report missing chat configuration', async () => {
  const previousGemini = process.env.GEMINI_API_KEY;
  const previousResend = process.env.RESEND_API_KEY;
  const previousFetch = globalThis.fetch;
  try {
    delete process.env.GEMINI_API_KEY;
    delete process.env.RESEND_API_KEY;

    const health = createMockResponse();
    healthHandler(createMockRequest('GET'), health.response);
    assert.equal(health.value.statusCode, 200);
    assert.deepEqual(JSON.parse(health.value.body), {
      ok: true,
      chatConfigured: false,
      contactEmailConfigured: false,
    });

    const chat = createMockResponse();
    await chatHandler(createMockRequest('POST', { message: 'Hello' }), chat.response);
    assert.equal(chat.value.statusCode, 503);
    assert.equal(
      JSON.parse(chat.value.body).error,
      'Ask AI is temporarily unavailable. Please try again later.'
    );

    process.env.GEMINI_API_KEY = 'test-gemini-key';
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          candidates: [
            { content: { role: 'model', parts: [{ text: 'Hello from the portfolio.' }] } },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    const successfulChat = createMockResponse();
    await chatHandler(
      createMockRequest('POST', { message: 'Say hello.' }),
      successfulChat.response
    );
    assert.equal(successfulChat.value.statusCode, 200);
    assert.deepEqual(JSON.parse(successfulChat.value.body), {
      reply: 'Hello from the portfolio.',
      model: 'gemini-4-hydrogen',
    });
  } finally {
    if (previousGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGemini;
    if (previousResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousResend;
    globalThis.fetch = previousFetch;
  }
});

test('Vercel contact route accepts a valid submission and delivers through Resend', async () => {
  const previousResend = process.env.RESEND_API_KEY;
  const previousFetch = globalThis.fetch;
  const previousCwd = process.cwd();
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'portfolio-contact-route-'));

  try {
    process.chdir(tmpDir);
    process.env.RESEND_API_KEY = 'test-resend-key';
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ id: 'test-email-id' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });

    const contact = createMockResponse();
    await contactHandler(
      createMockRequest('POST', {
        name: 'Priya Nair',
        email: 'priya@example.com',
        topic: 'Research collaboration',
        message: 'I would like to discuss your research.',
      }),
      contact.response
    );
    assert.equal(contact.value.statusCode, 201);
    const result = JSON.parse(contact.value.body);
    assert.equal(result.ok, true);
    assert.match(result.id, /^msg_/);
    assert.match(result.receivedAt, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(result.deliveredVia, 'email');
    assert.equal(result.emailConfigured, true);
  } finally {
    process.chdir(previousCwd);
    if (previousResend === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousResend;
    globalThis.fetch = previousFetch;
    await fs.promises.rm(tmpDir, { recursive: true, force: true });
  }
});
