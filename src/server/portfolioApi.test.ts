import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  getHealthPayload,
  processChatSubmission,
  processContactSubmission,
} from './portfolioRuntime.mjs';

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

test('processChatSubmission returns 503 with Vercel + AI Studio setup hint when GEMINI_API_KEY is missing', async () => {
  const prevGemini = process.env.GEMINI_API_KEY;
  try {
    delete process.env.GEMINI_API_KEY;
    const res = await processChatSubmission({ message: 'Hello', history: [] });
    assert.equal(res.status, 503);
    assert.ok('error' in res.body);
    assert.match(res.body.error, /GEMINI_API_KEY/);
    assert.match(res.body.error, /Vercel/);
  } finally {
    if (prevGemini !== undefined) process.env.GEMINI_API_KEY = prevGemini;
  }
});
