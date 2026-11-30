import test from 'node:test';
import assert from 'node:assert/strict';
import { PORTFOLIO_SYSTEM_INSTRUCTION, validateChatPayload } from './portfolioChat';

test('validateChatPayload accepts valid message and sanitizes history', () => {
  const res = validateChatPayload({
    message: '  Tell me about VisionRAG  ',
    history: [
      { role: 'user', text: 'Hi' },
      { role: 'model', text: 'Hello!' },
      { role: 'invalid', text: 'ignored' },
    ],
  });
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.message, 'Tell me about VisionRAG');
    assert.equal(res.history.length, 2);
  }
});

test('validateChatPayload rejects empty or oversized messages', () => {
  const emptyRes = validateChatPayload({ message: '   ' });
  assert.equal(emptyRes.ok, false);

  const longRes = validateChatPayload({ message: 'a'.repeat(1501) });
  assert.equal(longRes.ok, false);

  const badBody = validateChatPayload(null);
  assert.equal(badBody.ok, false);
});

test('PORTFOLIO_SYSTEM_INSTRUCTION covers real ApaarAg GitHub + Vercel flagships and mindset', () => {
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('https://github.com/ApaarAg'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('https://vercel.com/apaarags-projects'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('AftermathVision'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('ECOsonic-'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('RoomAI'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('https://comic-sepia.vercel.app'));
  assert.ok(PORTFOLIO_SYSTEM_INSTRUCTION.includes('in sync and without conflict'));
  assert.ok(!PORTFOLIO_SYSTEM_INSTRUCTION.includes('VisionRAG'));
});
