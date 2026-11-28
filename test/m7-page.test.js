// Interface tests for module M7 (page): index.html at the repo root.
// Source for these tests: the M7 task in the planning brief for node 26, which says index.html has the scene,
// the on-screen buttons and a link to the README; loads with no build step; and plays on a phone via GitHub Pages.
// The approved M7 interface text on node 6 could not be read by this worker, so the tests below cover only what
// the task text states. Open items (VERIFY WITH USER:) are listed in the commit report, not guessed here:
//   - the scene element's id or shape (the task text does not name one)
//   - the names of the functions the page module exports (the task text names none)
//   - whether three.js is vendored into the repo or loaded from a CDN (the user has not chosen yet)
// Worker choices pending user confirmation (VERIFY WITH USER:): index.html lives at the repo root, where GitHub Pages
// serves it; "on-screen buttons" is read as at least one <button> element; "no build step" is read as every local
// file the page references existing in the repo as-is.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGE = join(ROOT, 'index.html');

// Returns the list of local (non-URL) targets of src and href attributes in the page.
function localReferences(html) {
  const refs = [];
  const attr = /\s(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = attr.exec(html)) !== null) {
    const target = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(target)) continue; // URLs, protocol-relative, in-page anchors
    refs.push(target);
  }
  return refs;
}

test('index.html exists at the repo root', () => {
  assert.equal(existsSync(PAGE), true, `expected ${PAGE}`);
});

test('index.html has at least one on-screen button', () => {
  const html = readFileSync(PAGE, 'utf8');
  assert.match(html, /<button[\s>]/i, 'expected a <button> element in index.html');
});

test('index.html links to the README', () => {
  const html = readFileSync(PAGE, 'utf8');
  const links = [...html.matchAll(/<a\s[^>]*href\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const readmeLinks = links.filter((href) => /(^|\/)README\.md$/i.test(href));
  assert.ok(readmeLinks.length > 0, `expected an <a href="...README.md"> link, found links: ${JSON.stringify(links)}`);
});

test('index.html loads with no build step: every local file it references exists in the repo', () => {
  const html = readFileSync(PAGE, 'utf8');
  for (const target of localReferences(html)) {
    const path = target.split(/[?#]/)[0];
    assert.equal(existsSync(join(ROOT, path)), true, `index.html references ${target}, which is not in the repo`);
  }
});

test('index.html uses relative local paths, so it works under a GitHub Pages project URL', () => {
  const html = readFileSync(PAGE, 'utf8');
  for (const target of localReferences(html)) {
    assert.ok(!target.startsWith('/'), `index.html uses root-absolute path ${target}; GitHub Pages serves the repo under a sub-path`);
  }
});
