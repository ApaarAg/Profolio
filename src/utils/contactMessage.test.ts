import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isTransientModelError,
  validateContactPayload,
} from './contactMessage';

test('validateContactPayload validates and normalizes fields', () => {
  const valid = validateContactPayload({
    name: '  Priya Nair ',
    email: 'priya@example.com ',
    topic: ' ML Engineer Role ',
    message: ' Would love to discuss your work on multi-rater uncertainty. ',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.data.name, 'Priya Nair');
    assert.equal(valid.data.email, 'priya@example.com');
    assert.equal(valid.data.topic, 'ML Engineer Role');
    assert.equal(
      valid.data.message,
      'Would love to discuss your work on multi-rater uncertainty.'
    );
  }
});

test('validateContactPayload rejects missing name, invalid email, or empty topic+message', () => {
  assert.equal(validateContactPayload({ name: '', email: 'a@b.com', message: 'Hi' }).ok, false);
  assert.equal(validateContactPayload({ name: 'Ada', email: 'not-an-email', message: 'Hi' }).ok, false);
  assert.equal(validateContactPayload({ name: 'Ada', email: 'ada@b.com', topic: ' ', message: ' ' }).ok, false);
});

test('isTransientModelError distinguishes temporary service errors from invalid requests', () => {
  assert.equal(isTransientModelError(new Error('503 high demand')), true);
  assert.equal(isTransientModelError(new Error('Request timed out')), true);
  assert.equal(isTransientModelError(Object.assign(new Error('Service unavailable'), { status: 503 })), true);
  assert.equal(isTransientModelError(new Error('403 PERMISSION_DENIED')), false);
  assert.equal(isTransientModelError(Object.assign(new Error('Unauthorized'), { status: 401 })), false);
});
