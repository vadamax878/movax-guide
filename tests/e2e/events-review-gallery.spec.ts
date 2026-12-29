import { expect, test, type Page } from '@playwright/test';

const GRID = '[data-testid="gallery-grid"]';
const ORIGINAL_GRID = '[data-testid="original-grid"]';
const UNASSOCIATED_GRID = '[data-testid="unassociated-grid"]';

const mappedCards = (page: Page) =>
  page.locator(`${GRID} .photo-card[data-association="mapped"]`);

const originalCards = (page: Page) =>
  page.locator(`${ORIGINAL_GRID} .photo-card[data-association="original"]`);

const unassociatedCards = (page: Page) =>
  page.locator(`${UNASSOCIATED_GRID} .photo-card[data-association="unassociated"]`);

async function openEnglish(page: Page) {
  await page.goto('/gallery.html');
  await expect(page.getByTestId('validation-panel')).toHaveAttribute('data-checked', 'true', {
    timeout: 30000,
  });
  await page.getByTestId('language-toggle').click();
  await expect(page.locator('.gallery-app')).toHaveAttribute('dir', 'ltr');
}

function stat(page: Page, label: string) {
  const stat = page.locator('.stat').filter({ hasText: label });
  expect(stat).toHaveCount(1);
  return stat.locator('strong');
}

test.describe('Events visual review gallery', () => {
  test('renders all 57 mapped images, one manifest original, and no unassociated files', async ({
    page,
  }) => {
    await openEnglish(page);

    await expect(page.getByTestId('validation-panel')).toContainText(
      'All programmatic checks passed',
    );
    await expect(page.locator('.validation-status')).toContainText(
      'All programmatic checks passed',
    );

    await expect(mappedCards(page)).toHaveCount(57);
    await expect(originalCards(page)).toHaveCount(1);
    await expect(unassociatedCards(page)).toHaveCount(0);
    await expect(page.getByText('No unassociated images')).toBeVisible();

    await expect(page.locator('.status-badge.loaded')).toHaveCount(57);

    await expect(page.locator(`${ORIGINAL_GRID} .slug`)).toHaveText(/tundra-arms-league/);
    await expect(page.locator(`${ORIGINAL_GRID}`)).toContainText('495 × 445');
    await expect(page.locator(`${ORIGINAL_GRID}`)).toContainText(
      'tundra-arms-league.webp',
    );

    await page.locator(`${ORIGINAL_GRID} [data-testid="card-open"]`).click();
    await expect(page.getByTestId('lightbox')).toContainText('tundra-arms-league.png');
    await page.keyboard.press('Escape');

    await expect(stat(page, 'Files on disk')).toHaveText('58');
    await expect(stat(page, 'Displayed images')).toHaveText('57');
    await expect(stat(page, 'Original assets')).toHaveText('1');
    await expect(stat(page, 'Unassociated')).toHaveText('0');
    await expect(stat(page, 'Manifest keys')).toHaveText('57');
    await expect(stat(page, 'Missing files')).toHaveText('0');
    await expect(stat(page, 'Load errors')).toHaveText('0');
    await expect(stat(page, 'Duplicate slugs')).toHaveText('0');
    await expect(stat(page, 'Events without image')).toHaveText('0');
    await expect(stat(page, 'Images without event')).toHaveText('0');
    await expect(stat(page, 'Path mismatches')).toHaveText('0');
  });

  test('filters by participation type, search, status, and rating', async ({ page }) => {
    await openEnglish(page);

    await page.getByTestId('type-filter').selectOption('solo');
    await expect(mappedCards(page)).toHaveCount(27);

    await page.getByTestId('type-filter').selectOption('all');
    await expect(mappedCards(page)).toHaveCount(57);

    await page.getByTestId('search').fill('brothers-in-arms');
    await expect(mappedCards(page)).toHaveCount(1);
    await expect(mappedCards(page).locator('.slug')).toHaveText('brothers-in-arms');

    await page.getByTestId('search').fill('');
    await page.getByTestId('status-filter').selectOption('errors');
    await expect(mappedCards(page)).toHaveCount(0);
    await expect(page.getByText('No results')).toBeVisible();

    await page.getByTestId('status-filter').selectOption('all');

    const firstCard = mappedCards(page).first();
    const firstSlug = await firstCard.locator('.slug').innerText();
    await firstCard.getByTestId('rating-select').selectOption('good');
    await expect(firstCard.getByTestId('rating-select')).toHaveValue('good');

    await page.getByTestId('rating-filter').selectOption('good');
    await expect(mappedCards(page)).toHaveCount(1);
    await expect(mappedCards(page).locator('.slug')).toHaveText(firstSlug);

    await page.getByTestId('rating-filter').selectOption('all');
    await page.getByTestId('reset-ratings').click();
    await expect(mappedCards(page).first().getByTestId('rating-select')).toHaveValue('');
  });

  test('opens a lightbox, navigates with arrows and buttons, and closes with Escape', async ({
    page,
  }) => {
    await openEnglish(page);

    await mappedCards(page).first().getByTestId('card-open').click();
    const lightbox = page.getByTestId('lightbox');
    await expect(lightbox).toBeVisible();

    const initialAlt = await lightbox.locator('img').getAttribute('alt');
    expect(initialAlt).toBeTruthy();
    const slug = await lightbox.locator('.slug').innerText();

    await page.keyboard.press('ArrowRight');
    await expect(lightbox).toBeVisible();
    const nextAlt = await lightbox.locator('img').getAttribute('alt');
    expect(nextAlt).not.toBe(initialAlt);

    await page.keyboard.press('ArrowLeft');
    await expect(lightbox.locator('img')).toHaveAttribute('alt', initialAlt as string);

    await lightbox.getByTestId('lightbox-next').click();
    await expect(lightbox.locator('img')).not.toHaveAttribute('alt', initialAlt as string);

    await lightbox.getByTestId('lightbox-prev').click();
    await expect(lightbox.locator('img')).toHaveAttribute('alt', initialAlt as string);

    await lightbox.getByTestId('lightbox-rating-select').selectOption('improve');
    await expect(lightbox.getByTestId('lightbox-rating-select')).toHaveValue('improve');

    await page.keyboard.press('Escape');
    await expect(lightbox).toBeHidden();

    const card = page
      .locator('.photo-card')
      .filter({ has: page.locator('.slug', { hasText: slug }) });
    await expect(card.getByTestId('rating-select')).toHaveValue('improve');
  });

  test('only issues GET requests and toggles RTL/LTR direction', async ({ page }) => {
    const methods: string[] = [];
    page.on('request', (request) => methods.push(request.method()));

    await openEnglish(page);

    await page.getByTestId('search').fill('tundra');
    await page.getByTestId('sort').selectOption('en');
    await page.getByTestId('type-filter').selectOption('alliance');
    await page.getByTestId('status-filter').selectOption('all');
    await page.getByTestId('rating-filter').selectOption('all');
    await page.getByTestId('reset-ratings').click();

    await page.getByTestId('language-toggle').click();
    await expect(page.locator('.gallery-app')).toHaveAttribute('dir', 'rtl');
    await expect(page.getByTestId('language-toggle')).toHaveText('English');

    await page.getByTestId('language-toggle').click();
    await expect(page.locator('.gallery-app')).toHaveAttribute('dir', 'ltr');
    await expect(page.getByTestId('language-toggle')).toHaveText('العربية');

    expect(methods.filter((method) => ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method))).toEqual([]);
    expect(methods.every((method) => method === 'GET' || method === 'HEAD')).toBe(true);
  });

  test('sorts by English name and keeps the layout free of horizontal overflow', async ({
    page,
  }) => {
    await openEnglish(page);

    const readOrder = async () =>
      page
        .locator(`${GRID} .photo-card`)
        .evaluateAll((cards) =>
          cards.map((card) => ({
            name: card.querySelector('.english-name')?.textContent?.trim() ?? '',
            slug: card.querySelector('.slug')?.textContent?.trim() ?? '',
          })),
        );

    await page.getByTestId('sort').selectOption('ar');
    const arabicOrder = await readOrder();
    await page.getByTestId('sort').selectOption('en');
    const englishOrder = await readOrder();

    expect(englishOrder.length).toBe(57);
    for (let index = 1; index < englishOrder.length; index += 1) {
      expect(
        englishOrder[index - 1].name.localeCompare(englishOrder[index].name, 'en'),
      ).toBeLessThanOrEqual(0);
    }
    expect(englishOrder.map((entry) => entry.slug)).not.toEqual(
      arabicOrder.map((entry) => entry.slug),
    );

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });

  test('mobile layout has no horizontal overflow', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Runs in the mobile project only');

    await openEnglish(page);
    await expect(mappedCards(page)).toHaveCount(57);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});