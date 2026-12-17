import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chromium } from 'playwright';

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';

async function main() {
  const envPath = new URL('../../.env.local', import.meta.url);
  let githubToken = '';
  let serviceRoleKey = '';
  if (fs.existsSync(envPath)) {
    const raw = fs.readFileSync(envPath, 'utf8');
    githubToken = (raw.match(/GITHUB_TOKEN\s*=\s*([^\r\n]+)/)?.[1] ?? '').trim();
    serviceRoleKey = (
      raw.match(/SUPABASE_SERVICE_ROLE_KEY\s*=\s*([^\r\n]+)/)?.[1] ?? ''
    ).trim();
  }

  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });

  const consoleErrors = [];
  const pageErrors = [];

  try {
    const desktopCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await desktopCtx.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(e.message));

    await page.goto(BASE_URL, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(800);

    const html = await page.content();
    assert.ok(!githubToken || !html.includes(githubToken), 'GITHUB_TOKEN leaked');
    assert.ok(
      !serviceRoleKey || !html.includes(serviceRoleKey),
      'SUPABASE_SERVICE_ROLE_KEY leaked',
    );

    for (const id of ['#top', '#about', '#skills', '#open-source', '#contact']) {
      assert.equal(await page.locator(id).count(), 1, `Missing section ${id}`);
    }

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(desktopOverflow, false, 'Desktop horizontal overflow detected');

    // Mobile 390x844
    const mobileCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileCtx.newPage();
    mobilePage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    mobilePage.on('pageerror', (e) => pageErrors.push(e.message));

    await mobilePage.goto(BASE_URL, { waitUntil: 'load', timeout: 45000 });
    await mobilePage.waitForTimeout(800);
    const mobileOverflow = await mobilePage.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    assert.equal(mobileOverflow, false, 'Mobile horizontal overflow detected');

    // Route & auth checks
    const adminRes = await page.request.get(`${BASE_URL}/admin`, {
      maxRedirects: 0,
    });
    assert.ok(adminRes.status() === 307 || adminRes.status() === 302);
    assert.equal((await page.request.get(`${BASE_URL}/robots.txt`)).status(), 200);
    assert.equal((await page.request.get(`${BASE_URL}/sitemap.xml`)).status(), 200);
    assert.equal(
      (await page.request.get(`${BASE_URL}/nonexistent-smoke-route`)).status(),
      404,
    );

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);

    console.log(
      JSON.stringify({
        status: 'PASSED_PORTFOLIO_E2E_SMOKE',
        desktopOverflow,
        mobileOverflow,
        adminRedirect: adminRes.status(),
      }),
    );
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
