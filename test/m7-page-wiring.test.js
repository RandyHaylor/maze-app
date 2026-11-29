// Wiring tests for module M7 (page): index.html at the repo root, checked as text.
// Behaviour in a real browser is covered by test/m7-page-browser.test.js.
// Open choices for the user are listed in the planning content for task 34 (VERIFY WITH USER:).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');

test('index.html maps the bare "three" import to a pinned three.js CDN module', () => {
  const match = html.match(/<script\s+type=["']importmap["']\s*>([\s\S]*?)<\/script>/i);
  assert.ok(match, 'expected an <script type="importmap"> block');
  const map = JSON.parse(match[1]);
  const url = map.imports && map.imports.three;
  assert.equal(typeof url, 'string', 'expected imports.three to be a URL string');
  assert.match(url, /^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.187\.0\/build\/three\.module\.js$/);
});

test('the importmap comes before the module script that uses it', () => {
  const mapAt = html.search(/<script\s+type=["']importmap["']/i);
  const moduleAt = html.search(/<script\s+type=["']module["']/i);
  assert.ok(mapAt >= 0 && moduleAt >= 0, 'expected both an importmap and a module script');
  assert.ok(mapAt < moduleAt, 'importmap must precede the module script');
});

test('index.html imports the six modules M1 to M6 from src/', () => {
  for (const file of ['maze-grid.js', 'maze-scene.js', 'player.js', 'view.js', 'input.js', 'win.js']) {
    assert.match(html, new RegExp(`from\\s+['"]\\./src/${file.replace('.', '\\.')}['"]`), `expected an import from ./src/${file}`);
  }
});

test('index.html has the scene container, the controls and the win message', () => {
  assert.match(html, /<main[^>]*id=["']scene["']/i);
  assert.match(html, /<nav[^>]*id=["']controls["']/i);
  assert.match(html, /id=["']message["']/i);
});

test('the on-screen buttons are four arrows and a walk button, with no placeholder left', () => {
  const buttons = [...html.matchAll(/<button\b[^>]*>/gi)].map((m) => m[0]);
  assert.equal(buttons.length, 5, `expected 5 buttons, found ${buttons.length}`);
  const names = buttons.map((b) => (b.match(/data-button=["']([^"']+)["']/) || [])[1]);
  assert.ok(names.includes('turnLeft'), 'expected a turnLeft button');
  assert.ok(names.includes('turnRight'), 'expected a turnRight button');
  assert.ok(names.includes('walkForward'), 'expected a walkForward button');
  assert.doesNotMatch(html, /Placeholder/);
});

test('keyboard input is listened for on the window', () => {
  assert.match(html, /addEventListener\(\s*['"]keydown['"]/);
});
