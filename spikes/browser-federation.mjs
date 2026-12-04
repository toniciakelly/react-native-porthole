// Spike: does the prebuilt shell (federation host) load a screen from a
// separately built Vite remote at run time, sharing one copy of React 19?
// It also shows when CORS headers are needed. Runs in headless Chromium,
// which stands in for the WebView engine. Not a phone test.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';

// Playwright is installed globally in the dev container, so resolve it with require.
const { chromium } = createRequire(import.meta.url)('playwright');

const root = resolve(import.meta.dirname, '..');
const SHELL = join(root, 'packages/shell/dist');
const REMOTE = join(root, 'examples/remote-app/dist');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function serve(dir, port, { cors }) {
  return new Promise((ok) => {
    const s = createServer(async (req, res) => {
      const path = new URL(req.url, 'http://x').pathname;
      try {
        const body = await readFile(join(dir, path === '/' ? 'index.html' : path));
        const headers = { 'content-type': TYPES[extname(path)] || 'text/html' };
        if (cors) headers['access-control-allow-origin'] = '*';
        res.writeHead(200, headers).end(body);
      } catch {
        res.writeHead(404).end('not found');
      }
    }).listen(port, () => ok(s));
  });
}

async function run(label, { shellUrl, remoteOrigin, intercept }) {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const requests = [];
  const errors = [];
  page.on('request', (r) => requests.push(r.url()));
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (intercept) await intercept(page);

  const t0 = Date.now();
  await page.goto(shellUrl);
  await page.waitForFunction(() => (window.__portholeOutbox || []).some((m) => m.type === 'ready'));
  await page.evaluate((entry) => {
    window.__portholeReceive({ porthole: 1, type: 'mount', payload: { name: 'myTasks', entry, module: './TasksScreen', props: {} } });
  }, `${remoteOrigin}/remoteEntry.js`);

  const out = { label, pass: false };
  try {
    await page.waitForSelector('[data-testid=task-t1]', { timeout: 10000 });
    out.msToScreen = Date.now() - t0;
    out.shellReact = await page.evaluate(() => window.__portholeOutbox.find((m) => m.type === 'ready').payload.reactVersion);
    // Hooks (the checkbox state) only work if host and remote use the SAME React instance.
    await page.locator('[data-testid=task-t1] input[type=checkbox]').check();
    await page.waitForTimeout(150);
    out.event = await page.evaluate(
      () => window.__portholeOutbox.filter((m) => m.type === 'event' && m.payload.name === 'tasks-changed').at(-1)?.payload.detail,
    );
    // Props update from the native side must not reset the screen's state.
    await page.evaluate(() => window.__portholeReceive({ porthole: 1, type: 'props', payload: { anything: 1 } }));
    await page.waitForTimeout(150);
    out.stateKeptAfterPropsUpdate = await page.locator('[data-testid=task-t1] input[type=checkbox]').isChecked();
    // Wrong protocol version must be rejected.
    await page.evaluate(() => window.__portholeReceive({ porthole: 99, type: 'mount', payload: {} }));
    out.rejectsWrongProtocol = await page.evaluate(() =>
      window.__portholeOutbox.some((m) => m.type === 'error' && m.payload.code === 'protocol_mismatch'),
    );
    out.remoteCssApplied = (await page.evaluate(() => getComputedStyle(document.querySelector('.task')).display)) === 'flex';
    out.sizeReported = await page.evaluate(() => window.__portholeOutbox.some((m) => m.type === 'size' && m.payload.height > 0));
    const remoteJs = requests.filter((u) => u.startsWith(remoteOrigin) && !u.includes('__porthole__') && u.endsWith('.js'));
    out.remoteJsFiles = remoteJs.length;
    out.remoteDownloadedItsOwnReactDom = remoteJs.some((u) => /react_mf_2_dom_mf_1_client/.test(u));
    out.pass =
      out.event?.done === 2 &&
      out.stateKeptAfterPropsUpdate &&
      out.rejectsWrongProtocol &&
      out.sizeReported &&
      out.remoteCssApplied &&
      !out.remoteDownloadedItsOwnReactDom;
  } catch (e) {
    out.error = String(e).split('\n')[0];
  }
  out.errors = errors.slice(0, 3);
  await browser.close();
  return out;
}

const shellServer = await serve(SHELL, 4173, { cors: false });
const remoteCors = await serve(REMOTE, 4174, { cors: true });
const remoteNoCors = await serve(REMOTE, 4175, { cors: false });

const results = [];
// A: shell and remote on different addresses, remote server sends CORS headers.
results.push(await run('A different address, CORS on', { shellUrl: 'http://localhost:4173/', remoteOrigin: 'http://localhost:4174' }));
// B: different addresses, NO CORS headers. Expected to fail; shows why C matters.
results.push(await run('B different address, CORS off', { shellUrl: 'http://localhost:4173/', remoteOrigin: 'http://localhost:4175' }));
// C: "same-address trick". The shell HTML string is served as if it lived on
// the remote's address, like WebView source={{ html, baseUrl }}.
results.push(
  await run('C same address, CORS off', {
    shellUrl: 'http://localhost:4175/__porthole__/index.html',
    remoteOrigin: 'http://localhost:4175',
    intercept: async (page) => {
      const html = await readFile(join(SHELL, 'index.html'));
      await page.route('http://localhost:4175/__porthole__/**', (route) => route.fulfill({ body: html, contentType: 'text/html' }));
    },
  }),
);

console.log(JSON.stringify(results, null, 2));
shellServer.close();
remoteCors.close();
remoteNoCors.close();
const expected = results[0].pass && !results[1].pass && results[2].pass;
process.exit(expected ? 0 : 1);
