import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeEasedCount,
  computeRecorderTimeline,
  computeUnitPx,
  computeWordFillGrayscale,
  filterPortfolioProjects,
  getScrollActiveSection,
  stepCarouselIndex,
  type PortfolioProject,
} from './orvanteMath';

test('computeUnitPx scales desktop and phone viewports accurately', () => {
  assert.equal(computeUnitPx(1440), 1);
  assert.equal(computeUnitPx(2400), 1.333);
  assert.equal(computeUnitPx(390), 1);
  assert.equal(computeUnitPx(760), 760 / 390);
});

test('computeWordFillGrayscale interpolates from #6f6f6f (111) to #f4f4f4 (244) with 3-word soft edge', () => {
  const total = 26;
  assert.equal(computeWordFillGrayscale(0, total, 0), 111);
  assert.equal(computeWordFillGrayscale(25, total, 0), 111);
  assert.equal(computeWordFillGrayscale(0, total, 1), 244);
  assert.equal(computeWordFillGrayscale(25, total, 1), 244);

  const mid = computeWordFillGrayscale(12, total, 0.5);
  assert.ok(mid > 111 && mid < 244);
});

test('computeEasedCount starts at 0 and reaches exact target', () => {
  assert.equal(computeEasedCount(400, 0, 1400), 0);
  assert.equal(computeEasedCount(400, 1400, 1400), 400);
  assert.equal(computeEasedCount(56, 2000, 1300), 56);
});

test('computeRecorderTimeline matches 1.3-4.2s statement, 3.5s trust, 5.3s lift', () => {
  const early = computeRecorderTimeline(1.0);
  assert.equal(early.statementProgress, 0);
  assert.equal(early.triggerTrust, false);
  assert.equal(early.liftAwards, false);

  const mid = computeRecorderTimeline(3.6);
  assert.ok(mid.statementProgress > 0.75 && mid.statementProgress < 0.85);
  assert.equal(mid.triggerTrust, true);
  assert.equal(mid.liftAwards, false);

  const late = computeRecorderTimeline(5.4);
  assert.equal(late.statementProgress, 1);
  assert.equal(late.triggerTrust, true);
  assert.equal(late.liftAwards, true);
});

test('stepCarouselIndex wraps cleanly forward and backward', () => {
  assert.equal(stepCarouselIndex(0, 1, 6), 1);
  assert.equal(stepCarouselIndex(5, 1, 6), 0);
  assert.equal(stepCarouselIndex(0, -1, 6), 5);
  assert.equal(stepCarouselIndex(2, -1, 3), 1);
  assert.equal(stepCarouselIndex(0, 1, 0), 0);
});

test('filterPortfolioProjects filters by stack and keyword query', () => {
  const sample: PortfolioProject[] = [
    {
      id: 'visionrag',
      title: 'VisionRAG',
      year: '2026',
      category: 'Multimodal RAG',
      stack: ['PyTorch', 'FastAPI', 'Python'],
      summary: 'CLIP + FAISS document retrieval',
      metric: '92.4% Recall@3',
    },
    {
      id: 'edgequant',
      title: 'EdgeQuant',
      year: '2026',
      category: 'Model Compression',
      stack: ['TensorFlow', 'Python'],
      summary: 'INT8 quantization for edge vision',
      metric: '68 FPS',
    },
  ];

  assert.equal(filterPortfolioProjects(sample, 'All', '').length, 2);
  assert.equal(filterPortfolioProjects(sample, 'PyTorch', '').length, 1);
  assert.equal(filterPortfolioProjects(sample, 'All', 'quant').length, 1);
  assert.equal(filterPortfolioProjects(sample, 'PyTorch', 'quant').length, 0);
});

test('getScrollActiveSection resolves home, about, and works cleanly', () => {
  assert.equal(getScrollActiveSection(0, 940, 2000, 900), 'home');
  assert.equal(getScrollActiveSection(700, 940, 2000, 900), 'about');
  assert.equal(getScrollActiveSection(1800, 940, 2000, 900), 'works');
});
