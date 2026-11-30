import test from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderFormattedText } from './AskAiTerminalPanel';

test('Ask AI renders verified project links as clickable safe links', () => {
  const markup = renderToStaticMarkup(
    renderFormattedText(
      '- **RoomAI**: [Live site](https://room-ai-ruddy-delta.vercel.app) · [GitHub](https://github.com/ApaarAg/RoomAI)'
    )
  );

  assert.match(markup, /<ul>/);
  assert.match(markup, /href="https:\/\/room-ai-ruddy-delta\.vercel\.app"/);
  assert.match(markup, /href="https:\/\/github\.com\/ApaarAg\/RoomAI"/);
  assert.match(markup, /target="_blank" rel="noopener noreferrer"/);
});

test('Ask AI leaves unlisted URLs as plain text instead of making them clickable', () => {
  const markup = renderToStaticMarkup(
    renderFormattedText('[Unverified site](https://unknown.example.com/project)')
  );

  assert.doesNotMatch(markup, /<a\b/);
  assert.match(markup, /\[Unverified site\]\(https:\/\/unknown\.example\.com\/project\)/);
});
