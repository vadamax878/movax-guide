import { test, expect, type Page } from '@playwright/test';

const SECTIONS = [
  { key: 'solo', count: 27, path: '/events/category/solo', term: 'lucky wheel' },
  { key: 'alliance', count: 14, path: '/events/category/alliance', term: 'showdown' },
  { key: 'rookie', count: 11, path: '/events/category/rookie', term: 'city' },
  { key: 'holiday', count: 4, path: '/events/category/holiday', term: 'dreamscape' },
];

const DETAILS = [
  'lucky-wheel',
  'state-of-power',
  'canyon-clash',
  'flame-and-fangs',
  'frosty-fortune-skin-event',
  'crazy-joe',
  'dream-memory',
  'hall-of-chiefs',
];

const RAW_DATA = /"(repeat|runs|kind|unit|startWeekday)"\s*:|startWeekday|"schedule"\s*:/i;

function track(page: Page) {
  const errors: string[] = [];
  const failed: { url: string; errorText: string }[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('requestfailed', (req) => failed.push({ url: req.url(), errorText: req.failure()?.errorText ?? 'unknown' }));
  return { errors, failed };
}

async function open(page: Page, path: string, lang: 'ar' | 'en' = 'ar') {
  await page.goto(path);
  await page.waitForLoadState('load');
  await page.evaluate((code: string) => {
    localStorage.setItem('movax-lang', code);
    sessionStorage.setItem('movax-intro-seen', '1');
  }, lang);
  await page.reload();
  await page.waitForLoadState('load');
  await expect(page.locator('body')).toBeVisible();
}

async function scrollAll(page: Page) {
  await page.evaluate(async () => {
    const step = 600;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

async function waitEventImages(page: Page) {
  await page.evaluate(() => {
    document.querySelectorAll('img[src*="/images/events/"]').forEach((node) => {
      (node as HTMLImageElement).loading = 'eager';
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(300);
  await page.waitForFunction(
    () => {
      const imgs = Array.from(document.images).filter((img) => img.src.includes('/images/events/'));
      return imgs.length > 0 && imgs.every((img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0);
    },
    null,
    { timeout: 30000 },
  ).catch(async () => {
    const info = await page.evaluate(() =>
      Array.from(document.images)
        .filter((img) => img.src.includes('/images/events/'))
        .map((img) => ({ src: (img as HTMLImageElement).src, complete: (img as HTMLImageElement).complete, width: (img as HTMLImageElement).naturalWidth })),
    );
    throw new Error(`event images did not load: ${JSON.stringify(info.slice(0, 12))}`);
  });
}

async function expectClean(page: Page, errors: string[], failed: { url: string; errorText: string }[]) {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(RAW_DATA);
  expect(text).not.toMatch(/External Sources|Raw Schedule|JSON/);
  expect(await page.locator('a[href^="http"]').count()).toBe(0);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
  const origin = (() => { try { return new URL(page.url()).origin; } catch { return ''; } })();
  const appFailed = failed.filter((f) => {
    if (/ERR_ABORTED/.test(f.errorText)) return false;
    if (!origin) return true;
    try { return new URL(f.url).origin === origin; } catch { return false; }
  });
  expect(appFailed.map((f) => `${f.url} :: ${f.errorText}`)).toEqual([]);
}

test.describe('Events encyclopedia desktop', () => {
  test('index Arabic RTL: four sections, no raw data, no external links', async ({ page }) => {
    const { errors, failed } = track(page);
    await open(page, '/events', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('موسوعة الفعاليات');

    const categoryLinks = page.locator('main').locator('a[href^="/events/category/"]');
    const hrefs = await categoryLinks.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
    for (const section of SECTIONS) {
      expect(hrefs).toContain(section.path);
    }
    expect(new Set(hrefs).size).toBe(4);

    await scrollAll(page);
    await waitEventImages(page);
    await expectClean(page, errors, failed);

    await page.screenshot({
      path: 'tests/e2e/screenshots/phase111-index-ar-desktop.png',
      fullPage: true,
    });
  });

  for (const section of SECTIONS) {
    test(`section ${section.key}: count, images, search, cleanup`, async ({ page }) => {
      const { errors, failed } = track(page);
      await open(page, section.path, 'en');
      await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
      await expect(page.locator('h1')).toContainText(
        section.key === 'solo' ? 'Solo Events' : section.key === 'alliance' ? 'Alliance Events' : section.key === 'rookie' ? 'Rookie & State-Age Events' : 'Holiday & Special Events',
      );

      const cards = page.locator('main').locator('a[href^="/events/"]:not([href="/events"])');
      await expect(cards).toHaveCount(section.count);

      await scrollAll(page);
      await waitEventImages(page);

      const imgs = page.locator('main').locator('img[src*="/images/events/"]');
      expect(await imgs.count()).toBe(section.count);
      const broken = await imgs.evaluateAll((nodes) => nodes.filter((img) => !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0).length);
      expect(broken).toBe(0);

      const search = page.locator('main').locator('input[type="text"]');
      await search.fill(section.term);
      const filtered = page.locator('main').locator('a[href^="/events/"]:not([href="/events"])');
      expect(await filtered.count()).toBeGreaterThan(0);
      expect(await filtered.count()).toBeLessThan(section.count);
      await search.fill('zzzz-no-match');
      await expect(page.locator('text=No results')).toBeVisible();
      await search.fill('');
      await expect(page.locator('main').locator('a[href^="/events/"]:not([href="/events"])')).toHaveCount(section.count);

      await scrollAll(page);
      await expectClean(page, errors, failed);

      await page.screenshot({
        path: `tests/e2e/screenshots/phase111-section-${section.key}-en-desktop.png`,
        fullPage: true,
      });
    });
  }

  for (const slug of DETAILS) {
    test(`detail ${slug}: content, image, no raw data or external links`, async ({ page }) => {
      const { errors, failed } = track(page);
      await open(page, `/events/${slug}`, 'ar');
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('text=EVENT 404')).toHaveCount(0);
      await waitEventImages(page);

      const imgs = page.locator('main').locator('img[src*="/images/events/"]');
      expect(await imgs.count()).toBeGreaterThan(0);
      const broken = await imgs.evaluateAll((nodes) => nodes.filter((img) => !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0).length);
      expect(broken).toBe(0);

      await scrollAll(page);
      await expectClean(page, errors, failed);

      const text = await page.locator('body').innerText();
      expect(text).toMatch(/مؤكد|موثق من المجتمع|يعتمد على الإصدار|يعتمد على عمر المقاطعة|غير مؤكد/);

      await page.screenshot({
        path: `tests/e2e/screenshots/phase111-detail-${slug}-ar-desktop.png`,
        fullPage: true,
      });
    });
  }

  test('all 56 event images load exactly once across sections', async ({ page }) => {
    test.setTimeout(180_000);
    const { errors, failed } = track(page);
    const seen = new Set<string>();

    for (const section of SECTIONS) {
      await open(page, section.path, 'en');
      await scrollAll(page);
      await waitEventImages(page);
      const imgs = page.locator('main').locator('img[src*="/images/events/"]');
      const broken = await imgs.evaluateAll((nodes) => nodes.filter((img) => !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0).length);
      expect(broken).toBe(0);
      const urls = await imgs.evaluateAll((nodes) => nodes.map((img) => (img as HTMLImageElement).src));
      urls.forEach((url) => seen.add(url));
    }

    expect(seen.size).toBe(56);
    await expectClean(page, errors, failed);
  });

  test('all manifest event pages render (56 encyclopedia + daybreak-expedition)', async ({ page }) => {
    test.setTimeout(300_000);
    const { errors, failed } = track(page);
    const manifestRes = await page.request.get('/images/manifest.json');
    expect(manifestRes.ok()).toBeTruthy();
    const manifest = await manifestRes.json();
    const slugs = Object.keys(manifest.events.bySlug);
    expect(slugs).toHaveLength(57);

    for (const slug of slugs) {
      await page.goto(`/events/${slug}`, { waitUntil: 'load' });
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('text=EVENT 404')).toHaveCount(0);

      const imgs = page.locator('main img[src*="/images/events/"]');
      expect(await imgs.count(), `${slug}: no event image`).toBeGreaterThan(0);
      const broken = await imgs.evaluateAll((nodes) =>
        nodes.filter((img) => !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0).length,
      );
      expect(broken, `${slug}: broken event image`).toBe(0);

      const text = await page.locator('body').innerText();
      expect(text, `${slug}: raw data`).not.toMatch(RAW_DATA);
      expect(text, `${slug}: raw debug`).not.toMatch(/External Sources|Raw Schedule|JSON/);
      expect(await page.locator('a[href^="http"]').count(), `${slug}: external link`).toBe(0);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `${slug}: horizontal overflow`).toBeLessThanOrEqual(1);
    }

    expect(errors).toEqual([]);
    const appFailed = failed.filter((f) => !/ERR_ABORTED/.test(f.errorText));
    expect(appFailed.map((f) => `${f.url} :: ${f.errorText}`)).toEqual([]);
  });

  test('English LTR index', async ({ page }) => {
    const { errors, failed } = track(page);
    await open(page, '/events', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('h1')).toContainText('Events Encyclopedia');
    await scrollAll(page);
    await waitEventImages(page);
    await expectClean(page, errors, failed);
    await page.screenshot({
      path: 'tests/e2e/screenshots/phase111-index-en-desktop.png',
      fullPage: true,
    });
  });
});

test.describe('Events encyclopedia mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mobile index and rookie section: usable layout, images, no overflow', async ({ page }) => {
    const { errors, failed } = track(page);
    await open(page, '/events', 'ar');
    await expect(page.locator('h1')).toContainText('موسوعة الفعاليات');
    await scrollAll(page);
    await waitEventImages(page);
    await expectClean(page, errors, failed);

    await open(page, '/events/category/rookie', 'ar');
    const cards = page.locator('main').locator('a[href^="/events/"]:not([href="/events"])');
    await expect(cards).toHaveCount(11);
    await scrollAll(page);
    await waitEventImages(page);
    await expectClean(page, errors, failed);

    await page.screenshot({
      path: 'tests/e2e/screenshots/phase111-mobile-rookie-ar.png',
      fullPage: true,
    });
  });
});