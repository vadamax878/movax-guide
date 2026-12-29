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
}

async function takeScreenshots(page: Page, prefix: string, vpName: string) {
  // Initial viewport
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-initial.png`,
    fullPage: false,
  });
  // Scrolled view
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-scrolled.png`,
    fullPage: false,
  });
  // Full page
  await page.screenshot({
    path: `${SCREENSHOT_DIR}/${prefix}-${vpName}-fullpage.png`,
    fullPage: true,
  });
}

for (const vp of VIEWPORTS) {
  test.describe(`Visual Audit: ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Arabic RTL — homepage screenshots and error check', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      await page.goto('/');
      await page.waitForLoadState('load');
      await page.waitForTimeout(1000);

      await takeScreenshots(page, 'home-ar', vp.name);

      const dir = await page.getAttribute('html', 'dir');
      expect(dir).toBe('rtl');

      // Check hero section exists
      await expect(page.locator('section').first()).toBeVisible();

      // Check 4 CTA buttons
      const ctas = page.locator('a[href="/calculator"], a[href="/heroes"], a[href="/hero-comparer"], a[href="/state-4701"]');
      await expect(ctas.first()).toBeVisible();

      console.log(`\n=== ${vp.name} AR RTL ===`);
      console.log(`Console errors: ${errors.length}`);
      console.log(`Failed requests: ${failed.length}`);
      if (failed.length > 0) {
        console.log('Failed URLs:', failed.slice(0, 20));
      }

      expect(errors).toEqual([]);
    });

    test('English LTR — homepage screenshots and error check', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      await page.goto('/');
      await page.waitForLoadState('load');
      await setLanguage(page, 'en');

      const dir = await page.getAttribute('html', 'dir');
      expect(dir).toBe('ltr');

      await takeScreenshots(page, 'home-en', vp.name);

      console.log(`\n=== ${vp.name} EN LTR ===`);
      console.log(`Console errors: ${errors.length}`);
      console.log(`Failed requests: ${failed.length}`);
      if (failed.length > 0) {
        console.log('Failed URLs:', failed.slice(0, 20));
      }

      expect(errors).toEqual([]);
    });
  });
}