import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURED_RESEARCH_PROJECT,
  INCUBATION_JOURNEY,
  PRAMANA_INITIATIVE,
  RESEARCH_IDENTITY,
  RESEARCH_LITERATURE,
  SURE_INITIATIVE,
  filterLiteratureByCategory,
  getLiteratureCategoryCounts,
  summarizeProgressCounts,
} from './researchAndVentures';

test('RESEARCH_IDENTITY includes primary trust question, philosophy, and 7 research areas', () => {
  assert.equal(RESEARCH_IDENTITY.areas.length, 7);
  assert.ok(RESEARCH_IDENTITY.primaryQuestion.includes('trusted'));
  assert.ok(
    RESEARCH_IDENTITY.philosophy.includes(
      'An accurate prediction does not automatically imply a reliable prediction'
    )
  );
});

test('FEATURED_RESEARCH_PROJECT defines 3 signals and all 9 required research sections cleanly', () => {
  assert.equal(FEATURED_RESEARCH_PROJECT.signals.length, 3);
  assert.equal(FEATURED_RESEARCH_PROJECT.sections.length, 9);

  const expectedTitles = [
    'Research Problem',
    'Motivation',
    'Research Hypothesis',
    'Proposed Methodology',
    'Technical Approach',
    'Experimental Evaluation',
    'Research Findings',
    'Current Progress',
    'Future Directions',
  ];
  assert.deepEqual(
    FEATURED_RESEARCH_PROJECT.sections.map((s) => s.title),
    expectedTitles
  );

  const counts = summarizeProgressCounts(FEATURED_RESEARCH_PROJECT.sections);
  assert.ok(counts.Completed > 0);
  assert.ok(counts['In Progress'] > 0);
  assert.ok(counts.Planned > 0);
});

test('RESEARCH_LITERATURE covers all 10 required foundational papers and marks none as self-authored', () => {
  assert.equal(RESEARCH_LITERATURE.length, 10);
  for (const paper of RESEARCH_LITERATURE) {
    assert.equal(paper.authored, false);
    assert.ok(paper.url.startsWith('https://arxiv.org/abs/'));
    assert.ok(paper.year >= 2016 && paper.year <= 2025);
  }

  const counts = getLiteratureCategoryCounts(RESEARCH_LITERATURE);
  assert.equal(counts.All, 10);
  assert.equal(
    counts['XAI & Attribution'] +
      counts['Concepts & Faithfulness'] +
      counts['Uncertainty & Medical AI'],
    10
  );

  const medicalPapers = filterLiteratureByCategory(
    RESEARCH_LITERATURE,
    'Uncertainty & Medical AI'
  );
  assert.equal(medicalPapers.length, counts['Uncertainty & Medical AI']);
});

test('PRAMANA and SURE remain distinct and INCUBATION_JOURNEY keeps honest 7-step statuses', () => {
  assert.equal(PRAMANA_INITIATIVE.name, 'PRAMANA');
  assert.equal(PRAMANA_INITIATIVE.developmentFocus.length, 6);
  assert.equal(SURE_INITIATIVE.shortName, 'SURE');
  assert.equal(
    SURE_INITIATIVE.fullName,
    'System for Uncertainty and Reliability Evaluation'
  );
  assert.equal(SURE_INITIATIVE.pillars.length, 8);
  assert.ok(SURE_INITIATIVE.distinctionNote.includes('no granted patent'));

  assert.equal(INCUBATION_JOURNEY.length, 7);
  assert.equal(INCUBATION_JOURNEY[0].status, 'Completed');
  assert.equal(INCUBATION_JOURNEY[2].status, 'Completed');
  assert.equal(INCUBATION_JOURNEY[3].status, 'In Progress');
  assert.equal(INCUBATION_JOURNEY[6].status, 'Planned');
});
