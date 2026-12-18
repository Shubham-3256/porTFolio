import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';

const ADMIN_ROUTES = [
  '/admin',
  '/admin/profile',
  '/admin/disciplines',
  '/admin/github',
  '/admin/media',
  '/admin/resume',
  '/admin/messages',
  '/admin/settings',
];

const ADMIN_ENDPOINTS = [
  { path: '/api/admin/profile', methods: ['GET', 'PUT', 'POST'] },
  { path: '/api/admin/disciplines', methods: ['GET', 'POST'] },
  { path: '/api/admin/github', methods: ['GET', 'POST', 'DELETE'] },
  { path: '/api/admin/media', methods: ['GET', 'POST', 'DELETE'] },
  { path: '/api/admin/resume', methods: ['GET', 'POST'] },
  { path: '/api/admin/messages', methods: ['GET', 'PATCH', 'DELETE'] },
  { path: '/api/admin/settings', methods: ['GET', 'PUT', 'POST'] },
  { path: '/api/admin/certifications', methods: ['GET', 'POST', 'DELETE'] },
];

async function main() {
  for (const route of ADMIN_ROUTES) {
    const res = await fetch(`${BASE_URL}${route}`, { redirect: 'manual' });
    assert.ok(res.status === 307 || res.status === 302, `${route} returned ${res.status}`);
  }

  for (const ep of ADMIN_ENDPOINTS) {
    for (const method of ep.methods) {
      const res = await fetch(`${BASE_URL}${ep.path}`, {
        method,
        headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
        body: method === 'GET' || method === 'DELETE' ? undefined : '{}',
      });
      assert.ok(
        res.status === 401 ||
          res.status === 403 ||
          res.status === 405 ||
          res.status === 503,
        `${method} ${ep.path} returned ${res.status}`,
      );
    }
  }

  // Public certificate endpoint guards
  const badCertRes = await fetch(`${BASE_URL}/api/certificates/not-a-uuid`);
  assert.ok(
    badCertRes.status === 400 || badCertRes.status === 404,
    `GET /api/certificates/not-a-uuid returned ${badCertRes.status}`,
  );
  assert.equal(
    (await fetch(`${BASE_URL}/api/certificates/00000000-0000-4000-8000-000000000001`)).status,
    404,
  );

  const browser = await chromium.launch({ headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: 'networkidle' });
    const bodyText = await page.locator('body').innerText();
    assert.ok(bodyText.includes('porTFolio'), 'Admin login must display porTFolio brand');

    const emailEnabled = await page.locator('#login-email').isEnabled();
    if (emailEnabled) {
      await page.route('**/auth/v1/token*', async (route) => {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'invalid_grant', error_description: 'Invalid login credentials' }),
        });
      });
      await page.fill('#login-email', 'test@example.com');
      await page.fill('#login-password', 'wrong-pass');
      await page.locator('button[type="submit"]').click();
      await page.waitForSelector('main [role="alert"]');
    } else {
      const statusText = await page.locator('main [role="status"]').innerText();
      assert.ok(statusText.includes('not configured'), 'Expected unconfigured Supabase notice');
      assert.equal(await page.locator('button[type="submit"]').isDisabled(), true);
    }

    console.log(JSON.stringify({ status: 'PASSED_ADMIN_SECURITY_E2E' }));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
