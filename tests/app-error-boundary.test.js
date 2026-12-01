import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const entry = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');
const boundary = readFileSync(
  new URL('../src/components/AppErrorBoundary.jsx', import.meta.url),
  'utf8',
);

test('entire application has last-resort recovery for unexpected React render errors', () => {
  assert.match(entry, /import AppErrorBoundary from/);
  assert.match(entry, /<AppErrorBoundary>\s*<Bootstrap\s*\/>\s*<\/AppErrorBoundary>/);
  assert.match(boundary, /getDerivedStateFromError/);
  assert.match(boundary, /componentDidCatch/);
  assert.match(boundary, /Something went wrong/);
  assert.match(boundary, /window\.location\.reload\(\)/);
  assert.match(boundary, /role="alert"/);
});

test('recovery page does not display stack traces, app state or raw error messages to users', () => {
  assert.doesNotMatch(boundary, /\{error\.(message|stack)\}/);
  assert.doesNotMatch(boundary, /\{this\.state\.(error|stack)\}/);
  assert.match(boundary, /unfinished recording or unsaved edit/);
});
