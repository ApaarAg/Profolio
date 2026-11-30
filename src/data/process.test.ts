import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROCESS_STEPS,
  getAdjacentProcessStepId,
  getProcessProgressRatio,
  getProcessStepById,
  getProcessStepIndex,
} from './process';

test('PROCESS_STEPS defines the 4 required branding strategy steps in exact sequence', () => {
  assert.deepEqual(
    PROCESS_STEPS.map((step) => step.title),
    ['Discovery', 'Strategy', 'Design', 'Deployment']
  );

  for (const step of PROCESS_STEPS) {
    assert.equal(step.deliverables.length, 3);
    const total = step.allocations[0].percentage + step.allocations[1].percentage;
    assert.equal(total, 100);
  }
});

test('getProcessStepIndex, getProcessProgressRatio, and getAdjacentProcessStepId transition deterministically', () => {
  assert.equal(getProcessStepIndex('discovery'), 0);
  assert.equal(getProcessStepIndex('deployment'), 3);

  assert.equal(getProcessProgressRatio('discovery'), 0.25);
  assert.equal(getProcessProgressRatio('strategy'), 0.5);
  assert.equal(getProcessProgressRatio('design'), 0.75);
  assert.equal(getProcessProgressRatio('deployment'), 1);

  assert.equal(getAdjacentProcessStepId('discovery', 'next'), 'strategy');
  assert.equal(getAdjacentProcessStepId('strategy', 'prev'), 'discovery');
  assert.equal(getAdjacentProcessStepId('deployment', 'next'), 'discovery');
  assert.equal(getAdjacentProcessStepId('discovery', 'prev'), 'deployment');

  assert.equal(getProcessStepById('design').stepNumber, '03');
});
