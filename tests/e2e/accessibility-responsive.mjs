import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:3000';

const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 640 },
];

async function main() {
  const browser = await chromium.launch({ headless: true });

  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem('vi_opening_seen', '1');
      } catch {}
    });
    await page.goto(BASE_URL, { waitUntil: 'networkidle' });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(100);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      assert.equal(overflow, false, `Horizontal overflow at ${vp.width}x${vp.height}`);
    }

    // Reduced-motion static ./ Code Matrix check
    const rmCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const rmPage = await rmCtx.newPage();
    await rmPage.goto(BASE_URL, { waitUntil: 'networkidle' });
    assert.equal(await rmPage.locator('[data-testid="opening-sequence"]').count(), 0);
    assert.equal(await rmPage.locator('[data-testid="code-matrix-canvas"]').isVisible(), true);
    const caption = await rmPage.locator('[data-testid="code-matrix-caption"]').innerText();
    assert.ok(caption.includes('./'), 'Reduced-motion Code Matrix should hold ./ symbol');
    await rmCtx.close();

    console.log(JSON.stringify({ status: 'PASSED_ACCESSIBILITY_RESPONSIVE' }));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
