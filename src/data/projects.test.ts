import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHIVE_BUILDS,
  CV_FILTERS,
  FLAGSHIP_PROJECTS,
  buildCvSummaryText,
  findLightboxItem,
  isCvRowVisible,
} from './projects';

test('FLAGSHIP_PROJECTS and ARCHIVE_BUILDS contain valid Vercel URLs and 4-stage pipelines', () => {
  assert.equal(FLAGSHIP_PROJECTS.length, 4);
  assert.equal(ARCHIVE_BUILDS.length, 3);

  for (const project of FLAGSHIP_PROJECTS) {
    assert.ok(project.liveUrl.startsWith('https://'));
    assert.ok(project.repoUrl.startsWith('https://github.com/ApaarAg/'));
    assert.equal(project.pipeline.length, 4);
  }
});

test('findLightboxItem resolves both flagship and archive items cleanly', () => {
  const eco = findLightboxItem('ecosonic');
  assert.ok(eco);
  assert.equal(eco.hostLabel, 'ecosonic-frontend.vercel.app');

  const cardio = findLightboxItem('cardioinsight');
  assert.ok(cardio);
  assert.equal(cardio.hostLabel, 'cardio-insight-six.vercel.app');

  assert.equal(findLightboxItem('nonexistent'), null);
});

test('CV filter and summary generation preserve key portfolio details', () => {
  assert.equal(CV_FILTERS.length, 5);
  assert.equal(isCvRowVisible('education', 'all'), true);
  assert.equal(isCvRowVisible('education', 'skills'), false);
  assert.equal(isCvRowVisible('skills', 'skills'), true);

  const summary = buildCvSummaryText();
  assert.ok(summary.includes('APAAR AGARWAL'));
  assert.ok(summary.includes('Batch of 2024-2028'));
  assert.ok(summary.includes('Pramana'));
  assert.ok(summary.includes('SURE'));
});
