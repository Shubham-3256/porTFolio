import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  const pageErrors = [];

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => pageErrors.push(e.message));

    // 1. Opening sequence & porTFolio branding
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="opening-sequence"]', { timeout: 5000 });
    const openingText = await page.locator('[data-testid="opening-sequence"]').innerText();
    assert.ok(openingText.includes('porTFolio'), 'Opening curtain should render porTFolio');
    await page.waitForSelector('[data-testid="opening-sequence"]', {
      state: 'detached',
      timeout: 6000,
    });

    // 1b. Code Matrix canvas, caption, Next symbol, and Pause/Play controls
    await page.waitForSelector('[data-testid="code-matrix-canvas"]');
    const initialCaption = await page.locator('[data-testid="code-matrix-caption"]').innerText();
    await page.getByRole('button', { name: 'Next symbol' }).click();
    await page.waitForTimeout(120);
    const nextCaption = await page.locator('[data-testid="code-matrix-caption"]').innerText();
    assert.notEqual(nextCaption, initialCaption, 'Next symbol button should advance Code Matrix');
    await page.getByRole('button', { name: /Pause symbol sequence/i }).click();
    await page.getByRole('button', { name: /Play symbol sequence/i }).click();

    // 2. Background accordions
    const bg = page.locator('#about');
    await bg.scrollIntoViewIfNeeded();
    const accordions = await bg.locator('button[aria-expanded]').count();
    assert.ok(accordions >= 1, 'Expected at least one background accordion');

    // 3. All 4 mathematical labs
    const skills = page.locator('#skills');
    await skills.scrollIntoViewIfNeeded();
    await skills.getByRole('button', { name: /Train Model/i }).click();
    await skills.getByRole('tab', { name: /Deep Learning/i }).click();
    await skills.getByRole('button', { name: /Run Forward Pass/i }).click();
    await skills.getByRole('tab', { name: /Data Science/i }).click();
    await skills.getByRole('button', { name: /Resample|Generate/i }).click();
    await skills.getByRole('tab', { name: /Generative AI/i }).click();
    await skills.locator('[role="grid"] button').first().waitFor({ timeout: 8000 });
    const matrixCells = await skills.locator('[role="grid"] button').count();
    assert.ok(matrixCells >= 4, 'Attention matrix should render token buttons');

    // 4. Open Source showcases, archive & calendar
    const os = page.locator('#open-source');
    if ((await os.count()) > 0) {
      await os.scrollIntoViewIfNeeded();
      assert.ok((await os.locator('article').count()) >= 1, 'Expected repository showcases');
      assert.ok(
        (await os.locator('svg[aria-label*="GitHub contribution graph"] rect').count()) > 0,
        'Expected contribution calendar cells',
      );
    }

    // 5. Contact validation + controlled submission (no production DB write)
    const contact = page.locator('#contact');
    await contact.scrollIntoViewIfNeeded();
    const submitBtn = contact.locator('button[type="submit"]');
    if (!(await submitBtn.isDisabled())) {
      await submitBtn.click();
      assert.equal(await contact.locator('[role="alert"]').count(), 3);

      await page.route('**/api/contact', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Controlled test dispatch confirmed.' }),
        });
      });
      await page.fill('#contact-name', 'Test User');
      await page.fill('#contact-email', 'test@example.com');
      await page.fill('#contact-message', 'Automated regression verification.');
      await submitBtn.click();
      await page.waitForSelector('#contact [role="status"]');
    }

    // 6. Manifest, icon, and 404
    const manifestRes = await page.request.get(`${BASE_URL}/manifest.webmanifest`);
    assert.equal(manifestRes.status(), 200);
    const manifest = await manifestRes.json();
    assert.equal(manifest.name, 'porTFolio');
    assert.equal((await page.request.get(`${BASE_URL}/icon.svg`)).status(), 200);
    assert.equal((await page.request.get(`${BASE_URL}/nonexistent-route-check`)).status(), 404);

    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join(' | ')}`);
    console.log(JSON.stringify({ status: 'PASSED_PUBLIC_REGRESSION' }));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
