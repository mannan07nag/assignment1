import { test, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';

// These tests start their OWN copy of the app on port 3002 with a separate, temporary
// database. The app you are running on port 3001 is not touched.
const APP_DIR = path.resolve(process.env.APP_DIR || '..');
const PORT = process.env.RESTART_PORT || '3002';
const BASE = `http://127.0.0.1:${PORT}`;
const DATA_DIR = path.join(APP_DIR, 'data-restart-test');
const env = { ...process.env, PORT, DATA_DIR };
delete env.DB_PATH;

let app;
let output = '';

function run(script) {
  output = '';
  const child = spawn(process.execPath, [script, '--challenge'], { cwd: APP_DIR, env });
  child.stdout.on('data', (d) => (output += d));
  child.stderr.on('data', (d) => (output += d));
  return child;
}

async function startApp(request) {
  app = run('src/server.js');
  await expect(async () => {
    expect(app.exitCode, `the app stopped early:\n${output}`).toBeNull();
    expect((await request.get(`${BASE}/api/health`, { timeout: 1000 })).status()).toBe(200);
  }).toPass({ timeout: 15000 });
}

// Stop the whole process and wait until it has really ended
async function stopApp() {
  if (!app || app.exitCode !== null || app.signalCode !== null) return;
  const ended = once(app, 'exit');
  app.kill('SIGINT');
  await ended;
  // Windows ends the process at once, so the app cannot remove its own lock file.
  // The process has ended, so removing this test database's lock is safe (see README).
  fs.rmSync(path.join(DATA_DIR, 'challenge.sqlite.lock'), { recursive: true, force: true });
}

async function resetData() {
  const reset = run('scripts/reset.js');
  const [code] = await once(reset, 'exit');
  expect(code, `reset failed:\n${output}`).toBe(0);
}

const removeData = () => fs.rmSync(DATA_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });

test.beforeEach(async ({ request }) => {
  // Never test against an app that somebody else started on this port
  const busy = await request.get(`${BASE}/api/health`, { timeout: 1000 }).then(() => true, () => false);
  expect(busy, `port ${PORT} is already in use`).toBe(false);
  removeData();
  fs.mkdirSync(DATA_DIR);
  await startApp(request);
});

test.afterEach(async () => {
  await stopApp();
  removeData();
});

test('TC-14 UI + API: changes are still there after the app restarts', async ({ page, request }) => {
  const added = await request.post(`${BASE}/api/bookmarks`, {
    data: { url: 'https://example.com/tc14', title: 'TC14 Restart', tags: ['restart'] },
  });
  expect(added.status()).toBe(201);
  const { id } = await added.json();

  // Edit the tags, not the title, so DEF-04 does not affect this test
  const five = await (await request.get(`${BASE}/api/bookmarks/5`)).json();
  const edited = await request.put(`${BASE}/api/bookmarks/5`, { data: { ...five, tags: ['tc14-edited'] } });
  expect(edited.status()).toBe(200);

  const newBefore = await (await request.get(`${BASE}/api/bookmarks/${id}`)).json();
  const fiveBefore = await (await request.get(`${BASE}/api/bookmarks/5`)).json();
  expect(fiveBefore.tags).toEqual(['tc14-edited']);

  // The real restart: same database, no reset
  const oldProcess = app.pid;
  await stopApp();
  await startApp(request);
  expect(app.pid).not.toBe(oldProcess);

  const newAfter = await request.get(`${BASE}/api/bookmarks/${id}`);
  expect(newAfter.status(), 'the new bookmark should survive the restart').toBe(200);
  expect(await newAfter.json()).toEqual(newBefore);
  expect(await (await request.get(`${BASE}/api/bookmarks/5`)).json()).toEqual(fiveBefore);

  await page.goto(BASE);
  await page.getByLabel('Search title or URL').fill('TC14 Restart');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.getByTestId(/^bookmark-\d+$/)).toHaveCount(1);
  await expect(page.getByTestId(`bookmark-${id}`)).toBeVisible();
});

test('TC-18 UI: an empty library shows a message, and adding a bookmark replaces it', async ({ page, request }) => {
  const { bookmarks } = await (await request.get(`${BASE}/api/bookmarks`)).json();
  for (const { id } of bookmarks) await request.delete(`${BASE}/api/bookmarks/${id}`);

  await page.goto(BASE);
  const cards = page.getByTestId(/^bookmark-\d+$/);
  const emptyMessage = page.locator('#empty');
  await expect(emptyMessage).toBeVisible();
  await expect(emptyMessage.getByRole('heading')).not.toBeEmpty();
  await expect(cards).toHaveCount(0);

  await page.getByRole('textbox', { name: /^URL/ }).fill('https://example.com/tc18');
  await page.getByRole('button', { name: 'Save bookmark' }).click();
  await expect(cards).toHaveCount(1);
  await expect(emptyMessage).toBeHidden();
});

test('TC-22 API: reset brings back the original 20 bookmarks', async ({ request }) => {
  await request.delete(`${BASE}/api/bookmarks/1`);
  await request.post(`${BASE}/api/bookmarks`, { data: { url: 'https://example.com/tc22', title: 'TC22' } });

  await stopApp();
  await resetData();
  await startApp(request);

  const original = JSON.parse(fs.readFileSync(path.join(APP_DIR, 'synthetic-data.json'), 'utf8'));
  const { bookmarks } = await (await request.get(`${BASE}/api/bookmarks`)).json();
  expect(bookmarks.sort((a, b) => a.id - b.id)).toEqual(original);
});
