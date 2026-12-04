// Spike: the myTasks screens, loaded through the Porthole shell the same way
// the mobile app loads them (shell HTML string on the remote's own address).
// Headless Chromium stands in for the WebView. Not a phone test.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(import.meta.dirname, '..');
const SHELL = join(root, 'packages/shell/dist/index.html');
const REMOTE = join(root, 'examples/remote-app/dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const ORIGIN = 'http://localhost:4181';

const server = createServer(async (req, res) => {
  const path = new URL(req.url, ORIGIN).pathname;
  try {
    const body = await readFile(join(REMOTE, path === '/' ? 'index.html' : path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'text/html' }).end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((ok) => server.listen(4181, ok));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const shellHtml = await readFile(SHELL);
await page.route(`${ORIGIN}/__porthole__/**`, (r) => r.fulfill({ body: shellHtml, contentType: 'text/html' }));

const checks = [];
const check = (name, ok, info) => checks.push({ name, ok: !!ok, ...(info !== undefined ? { info } : {}) });
const outbox = () => page.evaluate(() => window.__portholeOutbox);
const lastEvent = async (name) => (await outbox()).filter((m) => m.type === 'event' && m.payload.name === name).at(-1)?.payload.detail;
const lastHeight = async () => (await outbox()).filter((m) => m.type === 'size').at(-1)?.payload.height;
const settle = () => page.waitForTimeout(150);

try {
  await page.goto(`${ORIGIN}/__porthole__/`);
  await page.waitForFunction(() => (window.__portholeOutbox || []).some((m) => m.type === 'ready'));
  await page.evaluate((entry) => {
    window.__portholeReceive({ porthole: 1, type: 'mount', payload: { name: 'myTasks', entry, module: './TasksScreen', props: {} } });
  }, `${ORIGIN}/remoteEntry.js`);

  await page.waitForSelector('[data-testid=task-t1]');
  await settle();
  check('list shows 4 tasks', (await page.locator('.task').count()) === 4);
  check('host told 4 total, 1 done', JSON.stringify(await lastEvent('tasks-changed')) === '{"total":4,"done":1}', await lastEvent('tasks-changed'));
  const h1 = await lastHeight();
  check('height reported and smaller than the window', h1 > 100 && h1 < 800, h1);

  await page.locator('[data-testid=task-t1] input[type=checkbox]').check();
  await settle();
  check('check off a task', JSON.stringify(await lastEvent('tasks-changed')) === '{"total":4,"done":2}', await lastEvent('tasks-changed'));

  await page.click('[data-testid=task-t2] button:has-text("Edit")');
  await page.fill('[data-testid=task-t2] input[aria-label="Task title"]', 'Book dentist for Tuesday');
  await page.click('[data-testid=task-t2] button:has-text("Save")');
  check('edit a task title', (await page.textContent('[data-testid=task-t2] .task-title span')) === 'Book dentist for Tuesday');

  await page.click('[data-testid=task-t4] button:has-text("Delete")');
  await settle();
  const h2 = await lastHeight();
  check('delete a task', (await page.locator('.task').count()) === 3);
  check('height shrinks after delete', h2 < h1, { before: h1, after: h2 });

  await page.fill('input[aria-label="New task"]', 'Water the plants');
  await page.click('.add-task button');
  await settle();
  check('add a task', (await page.locator('.task').count()) === 4);

  await page.click('[data-testid=task-t2] .task-title');
  await page.waitForSelector('[data-testid=task-detail]');
  await settle();
  check('details page opens inside the same page', page.url() === `${ORIGIN}/__porthole__/`, page.url());
  check('details show the edited title and notes', (await page.textContent('[data-testid=task-detail]')).includes('Book dentist for Tuesday') && (await page.textContent('[data-testid=task-detail]')).includes('morning slot'));
  check('host told the page changed', (await lastEvent('page-changed'))?.path === '/tasks/t2', await lastEvent('page-changed'));

  await page.click('button:has-text("Mark as done")');
  check('mark done from details', (await page.textContent('[data-testid=detail-status]')) === 'Done');

  await page.click('button:has-text("Edit title")');
  await page.fill('input[aria-label="Task title"]', 'Dentist booked');
  await page.click('button:has-text("Save")');
  await page.click('.back');
  await page.waitForSelector('[data-testid=task-t2]');
  await settle();
  check('back to the list keeps changes', (await page.textContent('[data-testid=task-t2] .task-title span')) === 'Dentist booked' && (await page.locator('[data-testid=task-t2].done').count()) === 1);

  await page.click('[data-testid=task-t3] .task-title');
  await page.waitForSelector('[data-testid=task-detail]');
  await page.click('button:has-text("Delete task")');
  await page.waitForSelector('.task-list');
  await settle();
  check('delete from details returns to the list', (await page.locator('[data-testid=task-t3]').count()) === 0 && (await lastEvent('page-changed'))?.path === '/');
} catch (e) {
  check('ran to the end', false, String(e).split('\n')[0]);
}
check('no page errors', errors.length === 0, errors.slice(0, 3));

await page.screenshot({ path: join(root, 'spikes/tasks-screens.png') });
await browser.close();
server.close();
console.log(JSON.stringify(checks, null, 1));
process.exit(checks.every((c) => c.ok) ? 0 : 1);
