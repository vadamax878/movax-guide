import { test, expect, type Page, type ConsoleMessage, type Request } from '@playwright/test';

const VIEWPORTS = [
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1280', width: 1280, height: 800 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'mobile-375', width: 375, height: 812 },
];

const SCREENSHOT_DIR = 'tests/e2e/screenshots';

function collectConsoleErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (msg: ConsoleMessage) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

function collectFailedRequests(page: Page) {
  const failed: string[] = [];
  page.on('requestfailed', (req: Request) => failed.push(req.url()));
  return failed;
}

async function setLanguage(page: Page, code: 'ar' | 'en') {
  await page.evaluate((c: string) => {
    localStorage.setItem('movax-lang', c);
    sessionStorage.setItem('movax-intro-seen', '1');
  }, code);
  await page.reload();
  await page.waitForLoadState('load');
  await page.waitForTimeout(500);
}

async function takeScreenshots(page: Page, prefix: string, vpName: string) {
  await page.waitForTimeout(1000);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-initial.png`,
    fullPage: false,
  });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-scrolled.png`,
    fullPage: false,
  });
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-fullpage.png`,
    fullPage: true,
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`Visual Audit Phase 1.2: ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Arabic RTL — hero CTA visibility and screenshots', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      await page.goto('/');
      await page.waitForLoadState('load');
      await page.waitForTimeout(1000);

      const dir = await page.getAttribute('html', 'dir');
      expect(dir).toBe('rtl');

      // Specifically target hero CTA buttons inside command-panel (not sidebar links)
      const heroCtas = page.locator('.command-panel a');
      const ctaCount = await heroCtas.count();
      console.log(`\n=== ${vp.name} AR RTL === Hero CTA count: ${ctaCount}`);

      // All 4 CTAs should be visible
      for (let i = 0; i < ctaCount; i++) {
        await expect(heroCtas.nth(i)).toBeVisible();
      }

      await takeScreenshots(page, 'home-ar-v2', vp.name);

      console.log(`Console errors: ${errors.length}`);
      console.log(`Failed requests: ${failed.length}`);
      if (failed.length > 0) {
        console.log('Failed URLs:', failed.slice(0, 20));
      }

      expect(errors).toEqual([]);
    });

    test('English LTR — hero CTA visibility and screenshots', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      await page.goto('/');
      await page.waitForLoadState('load');
      await setLanguage(page, 'en');

      const dir = await page.getAttribute('html', 'dir');
      expect(dir).toBe('ltr');

      const heroCtas = page.locator('.command-panel a');
      const ctaCount = await heroCtas.count();
      console.log(`\n=== ${vp.name} EN LTR === Hero CTA count: ${ctaCount}`);

      for (let i = 0; i < ctaCount; i++) {
        await expect(heroCtas.nth(i)).toBeVisible();
      }

      await takeScreenshots(page, 'home-en-v2', vp.name);

      console.log(`Console errors: ${errors.length}`);
      console.log(`Failed requests: ${failed.length}`);
      if (failed.length > 0) {
        console.log('Failed URLs:', failed.slice(0, 20));
      }

      expect(errors).toEqual([]);
    });
  });
}