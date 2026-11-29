// Browser tests for module M7 (page): index.html served over HTTP and driven in headless Chromium.
// Real entry points and real modules; the only test-side setup is a seeded Math.random, so the page's
// maze is the same maze this test computes with src/maze-grid.js. Skips with a message when no Chromium is found.
// Set CHROME_PATH to choose the browser binary.

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createServer as createNetServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SEED = 7;
const MAZE_SIZE = 12;
const CHROME = [process.env.CHROME_PATH, '/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome']
  .filter(Boolean)
  .find((p) => existsSync(p));

const COMPASS = ['north', 'east', 'south', 'west'];
const LEFT = { north: 'west', west: 'south', south: 'east', east: 'north' };
const RIGHT = { north: 'east', east: 'south', south: 'west', west: 'north' };
const OPPOSITE = { north: 'south', east: 'west', south: 'north', west: 'east' };
const DELTA = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };

// Random draws the page makes while three.js is imported, before the page calls generateMaze. Measured:
// with three 0.187.0 the page's maze matches the Node maze only after these draws are skipped.
const PAGE_DRAWS_BEFORE_MAZE = 80;

// Seeded Math.random (mulberry32) that has already skipped `skip` draws. It is self-contained because
// its source text is injected into the page as well as called in Node.
function makeRandom(seed, skip) {
  let a = seed >>> 0;
  const next = function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < skip; i += 1) next();
  return next;
}

async function expectedMaze() {
  const realRandom = Math.random;
  Math.random = makeRandom(SEED, PAGE_DRAWS_BEFORE_MAZE);
  try {
    const { generateMaze } = await import(pathToFileURL(join(ROOT, 'src', 'maze-grid.js')).href);
    return generateMaze(MAZE_SIZE);
  } finally {
    Math.random = realRandom;
  }
}

// Breadth-first search over open passages; returns the compass directions from start to exit.
function shortestRoute(maze) {
  const key = (cell) => `${cell.x},${cell.y}`;
  const from = new Map([[key(maze.start), null]]);
  const queue = [maze.start];
  for (let i = 0; i < queue.length; i += 1) {
    const cell = queue[i];
    if (key(cell) === key(maze.exit)) break;
    for (const dir of COMPASS) {
      if (maze.hasWall(cell, dir)) continue;
      const next = { x: cell.x + DELTA[dir][0], y: cell.y + DELTA[dir][1] };
      if (!from.has(key(next))) {
        from.set(key(next), { parent: cell, dir });
        queue.push(next);
      }
    }
  }
  const route = [];
  let step = from.get(key(maze.exit));
  assert.ok(step, 'exit must be reachable');
  while (step) {
    route.unshift(step.dir);
    step = from.get(key(step.parent));
  }
  return route;
}

// Key presses that turn from one facing to another (left, right, or two lefts for a U-turn).
function turnKeys(from, to) {
  if (from === to) return [];
  if (LEFT[from] === to) return ['ArrowLeft'];
  if (RIGHT[from] === to) return ['ArrowRight'];
  return ['ArrowLeft', 'ArrowLeft'];
}

// Keyboard route: w forward, s back, a sidestep left, d sidestep right; facing never changes.
function keyboardRoute(route) {
  return route.map((dir) => ({ north: 'w', south: 's', west: 'a', east: 'd' })[dir]);
}

// Button route: turnLeft / turnRight to face the next cell, then walkForward.
function buttonRoute(route) {
  const names = [];
  let facing = 'north';
  for (const dir of route) {
    for (const key of turnKeys(facing, dir)) names.push(key === 'ArrowLeft' ? 'turnLeft' : 'turnRight');
    facing = dir;
    names.push('walkForward');
  }
  return names;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createNetServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.md': 'text/markdown', '.css': 'text/css' };

function startStaticServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const file = join(ROOT, path === '/' ? 'index.html' : path);
      if (!file.startsWith(ROOT) || !existsSync(file)) {
        res.writeHead(404);
        res.end('not found');
        return;
      }
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      res.end(readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class Cdp {
  constructor(url) {
    this.socket = new WebSocket(url);
    this.nextId = 0;
    this.pending = new Map();
    this.events = [];
    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== undefined) {
        const waiter = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
        else waiter.resolve(message.result);
      } else {
        this.events.push(message);
      }
    };
  }

  open() {
    return new Promise((resolve, reject) => {
      this.socket.onopen = () => resolve();
      this.socket.onerror = () => reject(new Error('DevTools socket failed'));
    });
  }

  send(method, params = {}) {
    const id = ++this.nextId;
    this.socket.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(`page evaluate failed: ${expression}`);
    return result.result.value;
  }

  async key(key) {
    const isLetter = key.length === 1;
    const codes = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
    const common = {
      key,
      code: isLetter ? `Key${key.toUpperCase()}` : key,
      windowsVirtualKeyCode: isLetter ? key.toUpperCase().charCodeAt(0) : codes[key],
    };
    await this.send('Input.dispatchKeyEvent', { type: 'keyDown', text: isLetter ? key : undefined, ...common });
    await this.send('Input.dispatchKeyEvent', { type: 'keyUp', ...common });
  }

  async button(name) {
    await this.evaluate(`document.querySelector('[data-button="${name}"]').click()`);
  }

  // Clicks the on-screen Arrow up ('up') or Arrow down ('down') button.
  async tiltButton(direction) {
    await this.evaluate(`document.querySelector('[data-tilt="${direction}"]').click()`);
  }

  // Waits for two animation frames so the picture shows the last key press (the page renders in its animation loop).
  async screenshot() {
    await this.evaluate('new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    return data;
  }

  async winShown() {
    return this.evaluate(`document.getElementById('message').hidden === false`);
  }

  // Errors raised by the page. The browser's automatic request for /favicon.ico is not a page error.
  errors() {
    return this.events.filter(
      (e) =>
        e.method === 'Runtime.exceptionThrown' ||
        (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') ||
        (e.method === 'Log.entryAdded' &&
          e.params.entry.level === 'error' &&
          !String(e.params.entry.url || '').endsWith('/favicon.ico')),
    );
  }
}

describe('M7 page in headless Chromium', { skip: CHROME ? false : 'no Chromium found; set CHROME_PATH' }, () => {
  let server;
  let base;
  let browser;
  let profile;
  let cdp;
  let maze;
  let route;

  before(async () => {
    maze = await expectedMaze();
    route = shortestRoute(maze);
    server = await startStaticServer();
    base = `http://127.0.0.1:${server.address().port}/`;
    const port = await freePort();
    profile = mkdtempSync(join(tmpdir(), 'm7-chrome-'));
    browser = spawn(
      CHROME,
      [
        '--headless=new',
        '--no-sandbox',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader',
        '--remote-debugging-port=' + port,
        '--user-data-dir=' + profile,
        'about:blank',
      ],
      { stdio: 'ignore' },
    );
    let pageUrl;
    for (let i = 0; i < 100 && !pageUrl; i += 1) {
      await sleep(200);
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
        pageUrl = list.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
      } catch {
        // Chromium is still starting.
      }
    }
    assert.ok(pageUrl, 'Chromium DevTools did not start');
    cdp = new Cdp(pageUrl);
    await cdp.open();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      // No skip here: three.js makes its own draws during import, and those are the PAGE_DRAWS_BEFORE_MAZE draws.
      source: `Math.random = (${makeRandom.toString()})(${SEED}, 0);`,
    });
  });

  after(() => {
    cdp?.socket.close();
    browser?.kill();
    server?.close();
    if (profile) rmSync(profile, { recursive: true, force: true });
  });

  // Loads the page fresh and waits until the three.js canvas exists. Returns the time taken in ms.
  async function load() {
    cdp.events.length = 0;
    await cdp.send('Page.navigate', { url: base });
    const started = Date.now();
    while (!(await cdp.evaluate(`!!document.querySelector('#scene canvas')`))) {
      if (Date.now() - started > 30000) throw new Error('scene canvas never appeared');
      await sleep(100);
    }
    return Date.now() - started;
  }

  it('draws the three.js scene: a canvas appears and turning the view changes the picture', async () => {
    const ms = await load();
    console.log(`page: canvas appeared after ${ms} ms in headless Chromium on localhost`);
    const start = await cdp.screenshot();
    assert.ok(start.length > 5000, 'screenshot should not be a blank page');
    await cdp.key('ArrowLeft');
    const turned = await cdp.screenshot();
    assert.notEqual(turned, start, 'ArrowLeft should turn the view');
    await cdp.key('ArrowRight');
    assert.equal(await cdp.screenshot(), start, 'ArrowRight should turn the view back');
    await cdp.key('ArrowUp');
    const tilted = await cdp.screenshot();
    assert.notEqual(tilted, start, 'ArrowUp should tilt the view');
    await cdp.key('ArrowDown');
    assert.equal(await cdp.screenshot(), start, 'ArrowDown should tilt the view back');
    assert.deepEqual(cdp.errors(), [], 'the page should raise no errors');
  });

  it('on-screen Arrow up and Arrow down buttons tilt the view up and back down', async () => {
    await load();
    const start = await cdp.screenshot();
    await cdp.tiltButton('up');
    const tilted = await cdp.screenshot();
    assert.notEqual(tilted, start, 'the Arrow up button should tilt the view');
    await cdp.tiltButton('down');
    assert.equal(await cdp.screenshot(), start, 'the Arrow down button should tilt the view back');
    await cdp.tiltButton('down');
    const tiltedDown = await cdp.screenshot();
    assert.notEqual(tiltedDown, start, 'the Arrow down button should tilt the view down');
    await cdp.tiltButton('up');
    assert.equal(await cdp.screenshot(), start, 'the Arrow up button should tilt the view back');
    assert.deepEqual(cdp.errors(), [], 'the page should raise no errors');
  });

  it('keyboard route: w, a, s, d walk the shortest route and the exit says you win', async () => {
    await load();
    assert.equal(await cdp.winShown(), false, 'win message hidden at the start');
    // A picture can stay the same after a sidestep that faces a wall, so each step is checked by the win message only.
    const keys = keyboardRoute(route);
    for (let i = 0; i < keys.length; i += 1) {
      await cdp.key(keys[i]);
      if (i < keys.length - 1) assert.equal(await cdp.winShown(), false, `no win before the exit (step ${i + 1})`);
    }
    assert.equal(await cdp.winShown(), true, 'win message shown on the exit');
    assert.deepEqual(cdp.errors(), [], 'the page should raise no errors');
  });

  it('on-screen buttons: turn buttons and walkForward reach the exit and say you win', async () => {
    await load();
    for (const name of buttonRoute(route)) await cdp.button(name);
    assert.equal(await cdp.winShown(), true, 'win message shown on the exit');
    assert.deepEqual(cdp.errors(), [], 'the page should raise no errors');
  });

  it('walls stop you: walking into a wall leaves the picture unchanged; walking into open space changes it', async () => {
    await load();
    const wall = COMPASS.find((dir) => maze.hasWall(maze.start, dir));
    const open = COMPASS.find((dir) => !maze.hasWall(maze.start, dir));
    assert.ok(wall && open, 'the start cell needs both a wall and an open side for this test');
    let facing = 'north';
    for (const key of turnKeys(facing, wall)) await cdp.key(key);
    facing = wall;
    const beforeBump = await cdp.screenshot();
    await cdp.key('w');
    assert.equal(await cdp.screenshot(), beforeBump, 'walking into a wall should not move the view');
    for (const key of turnKeys(facing, open)) await cdp.key(key);
    facing = open;
    const beforeWalk = await cdp.screenshot();
    await cdp.key('w');
    assert.notEqual(await cdp.screenshot(), beforeWalk, 'walking into open space should move the view');
    assert.deepEqual(cdp.errors(), [], 'the page should raise no errors');
  });
});
