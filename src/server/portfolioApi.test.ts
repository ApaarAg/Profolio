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

test('getHealthPayload reflects Gemini/OpenRouter and email provider configuration', () => {
  const keys = [
    'GEMINI_API_KEY',
    'OPENROUTER_API_KEY',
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

    delete process.env.GEMINI_API_KEY;
    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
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

test('processChatSubmission reports unavailable only when both chat provider keys are missing', async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  const prevOpenRouter = process.env.OPENROUTER_API_KEY;
  try {
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    const res = await processChatSubmission({ message: 'Hello', history: [] });
    assert.equal(res.status, 503);
    assert.ok('error' in res.body);
    assert.equal(res.body.error, 'Ask AI is temporarily unavailable. Please try again later.');
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
    else delete process.env.GEMINI_API_KEY;
    if (prevOpenRouter !== undefined) process.env.OPENROUTER_API_KEY = prevOpenRouter;
    else delete process.env.OPENROUTER_API_KEY;
  }
});

test('processChatSubmission replaces provider timeout details with a friendly retry message', async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousOpenRouterKey = process.env.OPENROUTER_API_KEY;
  const previousFetch = globalThis.fetch;
  try {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    delete process.env.OPENROUTER_API_KEY;
    globalThis.fetch = async () => {
      throw new Error('Gemini request timed out after 25000ms');
    };

    const result = await processChatSubmission({ message: 'What does Apaar build?' });
    assert.equal(result.status, 503);
    assert.ok('error' in result.body);
    if ('error' in result.body) {
      assert.equal(result.body.error, 'The assistant is taking longer than expected. Please try again.');
      assert.match(result.body.requestId ?? '', /^[0-9a-f-]{36}$/i);
    }
  } finally {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    if (previousOpenRouterKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousOpenRouterKey;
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
    /AI provider request timed out\./
  );
  assert.ok(signal);
  assert.equal(signal.aborted, true);
});

test('processChatSubmission sends the server Gemini key and returns the generated reply', async () => {
  const previousKey = process.env.GEMINI_API_KEY;
  const previousOpenRouterKey = process.env.OPENROUTER_API_KEY;
  const previousFetch = globalThis.fetch;
  let requestUrl = '';
  let requestHeaders = new Headers();

  try {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    delete process.env.OPENROUTER_API_KEY;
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
    assert.ok('reply' in result.body);
    if ('reply' in result.body) {
      assert.equal(result.body.reply, 'Apaar builds AI projects.');
      assert.equal(result.body.model, 'gemini-3.1-flash-lite');
      assert.match(result.body.requestId, /^[0-9a-f-]{36}$/i);
    }
    assert.match(requestUrl, /models\/gemini-3.1-flash-lite:generateContent/);
    assert.equal(requestHeaders.get('x-goog-api-key'), 'test-gemini-key');
  } finally {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    if (previousOpenRouterKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousOpenRouterKey;
    globalThis.fetch = previousFetch;
  }
});

test('processChatSubmission falls back to OpenRouter when both Gemini models fail', async () => {
  const previousGemini = process.env.GEMINI_API_KEY;
  const previousOpenRouter = process.env.OPENROUTER_API_KEY;
  const previousFetch = globalThis.fetch;
  const seenGeminiModels: string[] = [];
  let openRouterAuthorization = '';
  let openRouterPayload: Record<string, any> = {};

  try {
    process.env.GEMINI_API_KEY = 'test-gemini-key';
    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
    globalThis.fetch = async (input, init) => {
      const url = String(input);
      if (url.includes('generativelanguage.googleapis.com')) {
        seenGeminiModels.push(url);
        return new Response(
          JSON.stringify({ error: { code: 503, message: 'High demand' } }),
          { status: 503, headers: { 'Content-Type': 'application/json' } }
        );
      }

      openRouterAuthorization = new Headers(init?.headers).get('authorization') ?? '';
      openRouterPayload = JSON.parse(String(init?.body ?? '{}'));
      return new Response(
        JSON.stringify({ choices: [{ message: { content: 'Here is a reliable answer.' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    };

    const result = await processChatSubmission({
      message: 'Where is the ECOsonic repository?',
      history: [{ role: 'user', text: 'I am looking at the project list.' }],
    });

    assert.equal(result.status, 200);
    assert.ok('reply' in result.body);
    if ('reply' in result.body) {
      assert.equal(result.body.reply, 'Here is a reliable answer.');
      assert.equal(result.body.model, 'openrouter/free');
      assert.match(result.body.requestId, /^[0-9a-f-]{36}$/i);
    }
    assert.equal(seenGeminiModels.length, 2);
    assert.equal(openRouterAuthorization, 'Bearer test-openrouter-key');
    assert.equal(openRouterPayload.model, 'openrouter/free');
    assert.equal(openRouterPayload.max_tokens, 512);
    assert.equal(openRouterPayload.messages[0].role, 'system');
    assert.deepEqual(openRouterPayload.messages[1], {
      role: 'user',
      content: 'I am looking at the project list.',
    });
  } finally {
    if (previousGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGemini;
    if (previousOpenRouter === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousOpenRouter;
    globalThis.fetch = previousFetch;
  }
});

test('Vercel API routes answer health and report missing chat configuration', async () => {
  const previousGemini = process.env.GEMINI_API_KEY;
  const previousOpenRouter = process.env.OPENROUTER_API_KEY;
  const previousResend = process.env.RESEND_API_KEY;
  const previousFetch = globalThis.fetch;
  try {
    delete process.env.GEMINI_API_KEY;
    delete process.env.OPENROUTER_API_KEY;
    delete process.env.RESEND_API_KEY;

    const health = createMockResponse();
    healthHandler(createMockRequest('GET'), health.response);
    assert.equal(health.value.statusCode, 200);
    assert.deepEqual(JSON.parse(health.value.body), {
      ok: true,
      chatConfigured: false,
      contactEmailConfigured: false,
    });

    process.env.OPENROUTER_API_KEY = 'test-openrouter-key';
    const fallbackHealth = createMockResponse();
    healthHandler(createMockRequest('GET'), fallbackHealth.response);
    assert.equal(fallbackHealth.value.statusCode, 200);
    assert.equal(JSON.parse(fallbackHealth.value.body).chatConfigured, true);
    delete process.env.OPENROUTER_API_KEY;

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
    const chatBody = JSON.parse(successfulChat.value.body);
    assert.equal(chatBody.reply, 'Hello from the portfolio.');
    assert.equal(chatBody.model, 'gemini-3.1-flash-lite');
    assert.match(chatBody.requestId, /^[0-9a-f-]{36}$/i);
  } finally {
    if (previousGemini === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGemini;
    if (previousOpenRouter === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = previousOpenRouter;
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
