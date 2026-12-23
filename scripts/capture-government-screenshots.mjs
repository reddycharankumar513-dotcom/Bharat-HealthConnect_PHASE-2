import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const serverEntry = path.join(rootDir, 'server', 'dist', 'index.js');
const seedsEntry = path.join(rootDir, 'server', 'dist', 'seeds', 'index.js');
const outDir = path.join(rootDir, 'project-screenshots', '38-Government-Ecosystem');

fs.mkdirSync(outDir, { recursive: true });
const DEMO_PASSWORD = process.env.SCREENSHOT_DEMO_PASSWORD || process.env.DEMO_PASSWORD || 'Demo@1234';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
};

async function startServer() {
  process.env.NODE_ENV = 'test';
  delete process.env.VERCEL;
  const serverMod = require(serverEntry);
  const app = serverMod.default || serverMod;
  const seedMod = require(seedsEntry);
  await seedMod.runModularSeed('standard');

  const apiServer = http.createServer(app);
  await new Promise((r) => apiServer.listen(0, '127.0.0.1', r));
  const apiPort = apiServer.address().port;

  const webServer = http.createServer(async (req, res) => {
    const reqUrl = req.url || '/';
    if (reqUrl.startsWith('/api/')) {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const headers = { ...req.headers };
      delete headers.host;
      const upstream = await fetch(`http://127.0.0.1:${apiPort}${reqUrl}`, {
        method: req.method,
        headers,
        body: ['GET', 'HEAD'].includes(req.method || 'GET') ? undefined : body,
      });
      res.writeHead(upstream.status, Object.fromEntries(upstream.headers.entries()));
      res.end(Buffer.from(await upstream.arrayBuffer()));
      return;
    }
    const clean = reqUrl.split('?')[0];
    let filePath = path.join(distDir, clean === '/' ? 'index.html' : clean);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });

  await new Promise((r) => webServer.listen(0, '127.0.0.1', r));
  return { apiServer, webServer, baseUrl: `http://127.0.0.1:${webServer.address().port}` };
}

async function loginRole(baseUrl, email, roleKey) {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: email, password: DEMO_PASSWORD }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(`Failed login ${email}`);
  return { roleKey, token: data.token, user: data.user, permissions: data.permissions || [] };
}

async function setSession(page, baseUrl, sess) {
  if (!page.url().startsWith(baseUrl)) {
    await page.goto(`${baseUrl}/login`, { waitUntil: 'domcontentloaded' });
  }
  await page.evaluate((s) => {
    localStorage.setItem('bhc_auth_token', s.token);
    localStorage.setItem('bhc_user', JSON.stringify(s.user));
    localStorage.setItem('bhc_permissions', JSON.stringify(s.permissions));
    localStorage.setItem('bhc_current_role', s.roleKey);
    localStorage.setItem('bhc_onboarding_completed_v2', '1');
    localStorage.setItem('bhc_reduce_motion', '1');
  }, sess);
}

async function main() {
  const { apiServer, webServer, baseUrl } = await startServer();
  const browser = await chromium.launch({ headless: true }).catch(() => chromium.launch({ channel: 'chrome', headless: true }));
  const pageErrors = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    page.on('pageerror', (e) => pageErrors.push(e.message));

    const national = await loginRole(baseUrl, 'national.admin@gov.bharathealth.in', 'gov_national');
    const apState = await loginRole(baseUrl, 'ap.state.admin@gov.bharathealth.in', 'gov_state');
    const gunturDmho = await loginRole(baseUrl, 'dmho.guntur@gov.bharathealth.in', 'gov_district');
    const asha = await loginRole(baseUrl, 'asha.chinakakani@gov.bharathealth.in', 'asha');
    const patient = await loginRole(baseUrl, 'patient@bharathealth.in', 'patient');

    const shots = [];
    const snap = async (filename, waitMs = 800) => {
      await page.waitForTimeout(waitMs);
      const p = path.join(outDir, filename);
      await page.screenshot({ path: p, animations: 'disabled' });
      shots.push(filename);
      console.log(`Captured 38-Government-Ecosystem/${filename}`);
    };

    // 1. National Command Centre + Interactive India Map
    await setSession(page, baseUrl, national);
    await page.goto(`${baseUrl}/gov/national`, { waitUntil: 'networkidle' });
    await snap('01-national-command-centre-india-map.png');

    // 2. State Command Centre (Andhra Pradesh Pilot)
    await setSession(page, baseUrl, apState);
    await page.goto(`${baseUrl}/gov/state`, { waitUntil: 'networkidle' });
    await snap('02-ap-state-command-centre.png');

    // 3. District & Mandal Coordination (Guntur Pilot)
    await setSession(page, baseUrl, gunturDmho);
    await page.goto(`${baseUrl}/gov/district`, { waitUntil: 'networkidle' });
    await snap('03-guntur-district-mandal-phc-alerts.png');

    // 4. Rural PHC Assistance Request & Intelligent PHC Selection (Patient/Citizen)
    await setSession(page, baseUrl, patient);
    await page.goto(`${baseUrl}/gov/rural`, { waitUntil: 'networkidle' });
    await snap('04-rural-phc-intelligent-selection.png');

    // 5. Module Operational Strip + Real-Time Multilingual Feedback Modal
    const fbBtn = page.locator('button:has-text("Module Feedback")').first();
    if (await fbBtn.count()) {
      await fbBtn.click();
      await snap('05-module-realtime-feedback-drawer.png', 500);
      const closeBtn = page.locator('button[aria-label="Close Feedback Modal"]').first();
      if (await closeBtn.count()) await closeBtn.click();
    }

    // 6. Government Grievances & AI Feedback NLP Tabs
    await setSession(page, baseUrl, apState);
    await page.goto(`${baseUrl}/gov/grievances`, { waitUntil: 'networkidle' });
    await snap('06-gov-grievances-escalation-queue.png');

    const nlpTab = page.locator('button:has-text("AI Feedback Intelligence")').first();
    if (await nlpTab.count()) {
      await nlpTab.click();
      await snap('07-gov-feedback-nlp-intelligence.png', 500);
    }

    // 7. 28+ Module Real-Time Health & Government Interop Adapters
    await page.goto(`${baseUrl}/gov/monitoring`, { waitUntil: 'networkidle' });
    await snap('08-gov-28-modules-monitoring-adapters.png');

    // 8. ASHA Worker Mobile-First Console at 360px Mobile Viewport
    await page.setViewportSize({ width: 360, height: 800 });
    await setSession(page, baseUrl, asha);
    await page.goto(`${baseUrl}/asha`, { waitUntil: 'networkidle' });
    await snap('09-asha-mobile-360px-workspace.png');

    console.log(`Captured ${shots.length} government ecosystem screenshots cleanly. Page errors: ${pageErrors.length}`);
    if (pageErrors.length > 0) console.error('Page errors:', pageErrors);
    await context.close();
  } finally {
    await browser.close();
    apiServer.closeAllConnections?.();
    webServer.closeAllConnections?.();
    apiServer.close();
    webServer.close();
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
