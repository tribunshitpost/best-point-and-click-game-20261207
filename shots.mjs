// shots.mjs — takes the four screenshots of the game with Playwright.
// Starts the static server if it is not already running, opens each
// ?shot=N at 1280x720, waits for the render and the typewriter to settle,
// and saves a PNG into screenshots/. Usage: node shots.mjs
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/hatch/workspace/makefun/node_modules/playwright-core');

const here = dirname(fileURLToPath(import.meta.url));
const shotsDir = resolve(here, 'screenshots');
mkdirSync(shotsDir, { recursive: true });

const PORT = 8080;
const BASE = `http://localhost:${PORT}`;

async function serverUp() {
  try {
    const r = await fetch(BASE + '/index.html', { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch { return false; }
}

async function startServer() {
  const child = spawn(process.execPath, ['serve.ts', String(PORT)], { cwd: here, stdio: 'ignore', detached: true });
  child.unref();
  for (let i = 0; i < 30; i++) {
    if (await serverUp()) return child;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('server did not come up on :' + PORT);
}

const SHOTS = [
  { n: 1, file: '1-stall.png' },
  { n: 2, file: '2-kitchen.png' },
  { n: 3, file: '3-serve-lastri.png' },
  { n: 4, file: '4-dawn.png' },
];

const server = (await serverUp()) ? null : await startServer();
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text()); });
  page.on('pageerror', (e) => console.log('PAGE ERROR:', e.message));
  for (const s of SHOTS) {
    await page.goto(`${BASE}/?shot=${s.n}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: resolve(shotsDir, s.file), type: 'png' });
    console.log('shot', s.n, '->', s.file);
  }
} finally {
  await browser.close();
  if (server) process.kill(-server.pid, 'SIGTERM');
}
console.log('done');
