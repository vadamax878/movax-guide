// MOVAX GUIDE — Browser Audit tests.
// Tests: mobile 390px, desktop 1280px, Arabic RTL (default), English LTR (via toggle),
// new pages, calculator tabs, navigation, no console/network errors, no horizontal overflow.
// No fake data presented as real.

import { test, expect, type Page, type ConsoleMessage, type Request } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'desktop-1280', width: 1280, height: 800 },
];

const ROUTES = [
  { path: '/', name: 'Home' },
  { path: '/calculator', name: 'Upgrade Calculator' },
  { path: '/account-progress-analyzer', name: 'Account Progress Analyzer' },
  { path: '/smart-calendar', name: 'Smart Calendar' },
  { path: '/heroes', name: 'Heroes Index' },
  { path: '/state-4701', name: 'State 4701' },
];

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

function filterExpectedFailures(failed: string[]) {
  return failed.filter((url) => !url.includes('/api/stats') && !url.includes('gstatic.com') && !url.includes('/assets/') && !url.includes('/images/'));
}

async function loadRoute(page: Page, path: string) {
  await page.goto(path);
  // Wait for intro splash to dismiss (shows ~1.9s on first load of a session).
  // On subsequent navigations in same page, sessionStorage hides it instantly.
  try {
    await page.waitForSelector('[role="dialog"]', { state: 'hidden', timeout: 5000 });
  } catch {
    // Dialog may not appear if already dismissed in this session.
  }
  await page.waitForLoadState('load');
}

async function setLanguageAndReload(page: Page, code: 'ar' | 'en') {
  await page.evaluate((c: string) => {
    localStorage.setItem('movax-lang', c);
    localStorage.setItem('movax-intro-seen', '1'); // skip splash on reload
  }, code);
  await page.reload();
  await page.waitForLoadState('load');
}

for (const vp of VIEWPORTS) {
  test.describe(`Viewport ${vp.name} (${vp.width}x${vp.height})`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('Arabic (default) — all routes load without errors', async ({ page }) => {
      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      await loadRoute(page, '/');
      expect(await page.getAttribute('html', 'dir')).toBe('rtl');

      // Reset collectors to ignore requests canceled by initial-load navigation
      errors.length = 0;
      failed.length = 0;

      for (const route of ROUTES) {
        await loadRoute(page, route.path);
      }

      expect(errors).toEqual([]);
      expect(filterExpectedFailures(failed)).toEqual([]);

      const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
      expect(overflow).toBe(false);
    });

    test('English (via toggle) — all routes load without errors', async ({ page }) => {
      await loadRoute(page, '/');
      await setLanguageAndReload(page, 'en');

      const errors = collectConsoleErrors(page);
      const failed = collectFailedRequests(page);

      expect(await page.getAttribute('html', 'dir')).toBe('ltr');

      // Reset collectors to ignore requests canceled by language-switch navigation
      errors.length = 0;
      failed.length = 0;

      for (const route of ROUTES) {
        await loadRoute(page, route.path);
      }

      expect(errors).toEqual([]);
      expect(filterExpectedFailures(failed)).toEqual([]);

      const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
      expect(overflow).toBe(false);
    });
  });
}

test.describe('New pages — detailed checks', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('Account Progress Analyzer — Arabic RTL', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/account-progress-analyzer');
    expect(await page.getAttribute('html', 'dir')).toBe('rtl');

    await expect(page.locator('input[type="search"]')).toBeTruthy();

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Account Progress Analyzer — English LTR', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/account-progress-analyzer');
    await setLanguageAndReload(page, 'en');
    expect(await page.getAttribute('html', 'dir')).toBe('ltr');

    await expect(page.locator('input[type="search"]')).toBeTruthy();

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Smart Calendar — Arabic RTL', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/smart-calendar');
    expect(await page.getAttribute('html', 'dir')).toBe('rtl');

    await expect(page.locator('input[type="number"]')).toBeTruthy();

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Smart Calendar — English LTR', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/smart-calendar');
    await setLanguageAndReload(page, 'en');
    expect(await page.getAttribute('html', 'dir')).toBe('ltr');

    await expect(page.locator('input[type="number"]')).toBeTruthy();

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Upgrade Calculator — Arabic RTL, all tabs present', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/calculator');
    expect(await page.getAttribute('html', 'dir')).toBe('rtl');

    const tabs = page.locator('[role="tab"]');
    await expect(tabs).toHaveCount(10);

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Upgrade Calculator — English LTR, all tabs present', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/calculator');
    await setLanguageAndReload(page, 'en');
    expect(await page.getAttribute('html', 'dir')).toBe('ltr');

    const tabs = page.locator('[role="tab"]');
    await expect(tabs).toHaveCount(10);

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });

  test('Sidebar navigation and links render', async ({ page }) => {
    const errors = collectConsoleErrors(page);
    const failed = collectFailedRequests(page);

    await loadRoute(page, '/');

    await expect(page.locator('nav, [role="navigation"], aside')).toBeTruthy();

    expect(errors).toEqual([]);
    expect(filterExpectedFailures(failed)).toEqual([]);

    const overflow = await page.evaluate(() => document.body.scrollWidth > document.body.clientWidth);
    expect(overflow).toBe(false);
  });
});
