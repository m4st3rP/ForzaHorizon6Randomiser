import { test, expect } from '@playwright/test';

test.describe('Forza Horizon 6 Randomizer E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should load the application and allow rolling', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Forza Horizon 6 Randomiser');

    // Wait for data to load - check for the Configuration section to be sure
    await expect(page.getByText('Configuration')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Class', exact: true }).first()).toHaveAttribute('aria-pressed', 'true');

    // Click Roll
    await page.getByRole('button', { name: 'Roll', exact: true }).click();

    // Verify results appear
    await expect(page.getByText('Your Event')).toBeVisible();
    await expect(page.getByText('Seed:')).toBeVisible();
  });

  test('should persist settings in localStorage', async ({ page }) => {
    await expect(page.getByText('Configuration')).toBeVisible();

    // Deactivate all first
    await page.getByTitle('Select no categories').click();

    await page.reload();

    // Verify it's still empty (look for active buttons)
    // Active buttons have red text color (text-red-400)
    const activeButtons = page.locator('button.text-red-400');
    await expect(activeButtons).toHaveCount(0);
  });

  test('should support deep linking with seeds', async ({ page }) => {
    const seed = 'test123';
    await page.goto(`/?seed=${seed}`);

    await expect(page.locator('code')).toContainText(seed);
    await expect(page.getByText('Your Event')).toBeVisible();
  });

  test('legacy seed rerolls share and restore the new result ahead of local settings', async ({ browser, page }) => {
    await page.goto('/?seed=legacy-seed-before-reroll');
    await expect(page.locator('code')).toHaveText('legacy-seed-before-reroll');
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const newSeed = await page.locator('code').innerText();
    expect(newSeed).not.toBe('legacy-seed-before-reroll');
    await expect.poll(() => new URL(page.url()).searchParams.has('settings')).toBe(true);
    expect(new URL(page.url()).searchParams.has('seed')).toBe(false);
    const sharedUrlWithStaleSeed = new URL(page.url());
    // Exercise precedence even when a legacy query survives alongside settings.
    sharedUrlWithStaleSeed.searchParams.set('seed', 'legacy-seed-before-reroll');
    const sharedUrl = sharedUrlWithStaleSeed.toString();
    const displayedResults = await page.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();

    const context = await browser.newContext();
    const sharedPage = await context.newPage();
    await sharedPage.addInitScript(() => localStorage.setItem('randomizer-settings', JSON.stringify({
      version: 1,
      settings: {
        activeCategories: ['car_class'], outputCount: 2, disabledAcquiredVia: [],
        lockedResults: {}, minLaps: 1, maxLaps: 50, uniqueCombinations: true
      },
      seed: 'local-only-seed',
      language: 'en'
    })));
    await sharedPage.goto(sharedUrl);
    await expect(sharedPage.locator('code')).toHaveText(newSeed);
    const restoredResults = await sharedPage.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();
    expect(restoredResults).toBe(displayedResults);
    expect(new URL(sharedPage.url()).searchParams.has('seed')).toBe(false);
    await context.close();
  });

  test('roll URLs contain a complete versioned configuration and seed', async ({ page }) => {
    await expect(page.getByText('Configuration')).toBeVisible();
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const url = new URL(page.url());
    const encoded = url.searchParams.get('settings');
    expect(encoded).toBeTruthy();
    expect(url.searchParams.has('seed')).toBe(false);

    const shared = await page.evaluate((value) => {
      const base64 = value!.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    }, encoded);

    expect(shared.version).toBe(1);
    expect(shared.seed).toBeTruthy();
    expect(shared.settings).toMatchObject({
      outputCount: 1,
      minLaps: 1,
      maxLaps: 50,
      uniqueCombinations: true
    });
  });

  test('settings and locks keep the displayed roll identical to its shared URL', async ({ page }) => {
    await expect(page.getByText('Configuration')).toBeVisible();
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const seedBeforeChange = await page.locator('code').innerText();

    await page.getByLabel('Outputs').fill('2');
    await expect(page.getByText(seedBeforeChange, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /Lock Category/ }).first().click();

    const currentUrl = page.url();
    const visibleResults = await page.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();
    const shared = new URL(currentUrl).searchParams.get('settings');
    expect(shared).toBeTruthy();

    await page.goto(currentUrl);
    await expect(page.getByText('Your Event')).toBeVisible();
    await expect(page.getByRole('button', { name: /Unlock Category/ }).first()).toBeVisible();
    const reloadedResults = await page.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();
    expect(reloadedResults).toBe(visibleResults);
  });

  test('reducing output count prunes out-of-range locks from URL and storage', async ({ page }) => {
    await expect(page.getByText('Configuration')).toBeVisible();
    await page.getByLabel('Outputs').fill('3');
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    await page.getByRole('button', { name: /Lock Category Class/ }).click();

    const url = new URL(page.url());
    const encoded = url.searchParams.get('settings');
    expect(encoded).toBeTruthy();
    const preparedUrl = await page.evaluate(({ encodedValue, href }) => {
      const base64 = encodedValue.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
      const document = JSON.parse(new TextDecoder().decode(bytes));
      document.settings.locks.only_high_position = { 2: 'out-of-range' };
      document.settings.locks.empty_lock = {};
      document.settings.lockedResults.legacy_three = ['one', 'two', 'three'];
      document.settings.lockedResults.empty_legacy = [];
      const encodedDocument = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(document))))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
      const next = new URL(href);
      next.searchParams.set('settings', encodedDocument);
      return next.toString();
    }, { encodedValue: encoded!, href: url.toString() });
    await page.goto(preparedUrl);
    await expect(page.getByText('Your Event')).toBeVisible();
    await page.getByRole('button', { name: 'Save these settings to this browser' }).click();
    const expectedClassLocks = await page.evaluate(() => {
      const locks = JSON.parse(localStorage.getItem('randomizer-settings') || '{}').settings.locks.car_class || {};
      return Object.fromEntries(Object.entries(locks).filter(([position]) => Number(position) < 2));
    });
    const expectedClassResults = await page.evaluate(() => {
      const values = JSON.parse(localStorage.getItem('randomizer-settings') || '{}').settings.lockedResults.car_class || [];
      return values.slice(0, 2).filter((value: string) => value.trim().length > 0);
    });
    const outputCount = page.getByLabel('Outputs');
    await outputCount.fill('2');
    await outputCount.press('Tab');
    await expect(outputCount).toHaveValue('2');
    const updatedUrl = new URL(page.url());
    const updatedEncoded = updatedUrl.searchParams.get('settings');
    expect(updatedEncoded).toBeTruthy();
    const readSettings = async (value: string) => page.evaluate((encodedValue) => {
      const base64 = encodedValue.replace(/-/g, '+').replace(/_/g, '/');
      const binary = atob(base64 + '='.repeat((4 - base64.length % 4) % 4));
      const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    }, value);

    const shared = await readSettings(updatedEncoded!);
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('randomizer-settings') || '{}'));
    expect(shared.settings.outputCount).toBe(2);
    expect(stored.settings.outputCount).toBe(2);
    for (const document of [shared, stored]) {
      expect(document.settings.outputCount).toBe(2);
      expect(document.settings.locks.car_class || {}).toEqual(expectedClassLocks);
      expect(document.settings.locks).not.toHaveProperty('only_high_position');
      expect(document.settings.locks).not.toHaveProperty('empty_lock');
      expect(Object.values(document.settings.locks)).not.toContain({});
      expect(document.settings.lockedResults.car_class || []).toEqual(expectedClassResults);
      expect(document.settings.lockedResults.legacy_three).toEqual(['one', 'two']);
      expect(document.settings.lockedResults).not.toHaveProperty('empty_legacy');
      expect(Object.values(document.settings.lockedResults)).not.toContain([]);
    }

    const displayed = await page.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();
    await page.reload();
    await expect(page.getByText('Your Event')).toBeVisible();
    const afterReload = await page.locator('h3').filter({ hasText: 'Your Event' })
      .locator('xpath=../..').innerText();
    expect(afterReload).toBe(displayed);
  });

  test('shared settings restore unique Touge rolls, positional locks, custom categories, and placeholders in an isolated browser', async ({ browser, page }) => {
    const fs = await import('node:fs/promises');
    const carsFixture = await fs.readFile('tests/fixtures/cars.csv', 'utf8');
    const tougeFixture = await fs.readFile('tests/fixtures/races-touge-integration.csv', 'utf8');
    await page.route('**/data/cars.csv', route => route.fulfill({
      status: 200, contentType: 'text/csv', body: carsFixture
    }));
    await page.route('**/data/races.csv', route => route.fulfill({
      status: 200, contentType: 'text/csv', body: tougeFixture
    }));
    await page.goto('/?seed=touge-integration-15');
    await expect(page.getByText('Configuration')).toBeVisible();
    await page.getByTitle('Select no categories').click();
    await page.getByRole('button', { name: 'Racing', exact: true }).click();
    await page.getByLabel('Outputs').fill('6');
    await page.getByLabel('Outputs').press('Tab');
    await expect(page.getByRole('checkbox', { name: /No duplicate combinations/ })).toBeChecked();

    await page.locator('#new-category').fill('Race Notes');
    await page.getByRole('button', { name: 'Add category' }).click();
    await page.locator('#option-custom_race_notes').fill('Clean run');
    await page.getByRole('button', { name: 'Add option' }).click();
    await page.locator('#option-custom_race_notes').fill('No assists');
    await page.getByRole('button', { name: 'Add option' }).click();
    await page.getByRole('button', { name: 'Race Notes', exact: true }).click();

    // Keep the URL seed through the settings interactions so the fixture-backed
    // initial result is repeatable.
    const cards = page.locator('h3').filter({ hasText: 'Your Event' }).locator('xpath=../..');
    await expect(cards).toBeVisible();
    const valuesByCategory = async (container: typeof cards) => container.evaluate(element => {
      const lines = ((element as HTMLElement).innerText ?? '').split('\n').map(line => line.trim()).filter(Boolean);
      const categories = ['CLASS', 'TYPE', 'RACE NOTES', 'TRACK', 'TYPE', 'LAPS'];
      const found: Record<string, string[]> = {};
      let cursor = lines.indexOf('Car') + 1;
      for (const category of categories) {
        const index = lines.indexOf(category, cursor);
        if (index < 0) continue;
        const next = categories.slice(categories.indexOf(category) + 1)
          .map(name => lines.indexOf(name, index + 1)).find(value => value >= 0);
        found[category === 'TYPE' ? `TYPE_${Object.keys(found).filter(key => key.startsWith('TYPE')).length}` : category] =
          lines.slice(index + 1, next ?? lines.length);
        cursor = next ?? lines.length;
      }
      return found;
    });
    const initialValues = await valuesByCategory(cards);
    const tracks = initialValues.TRACK;
    const classes = initialValues.CLASS;
    expect(tracks).toHaveLength(6);
    expect(tracks.some(track => track.includes('Touge'))).toBe(true);
    expect(tracks.some(track => track.includes('Regular Circuit'))).toBe(true);
    expect(classes.some(value => value !== '---')).toBe(true);
    for (const [position, track] of tracks.entries()) {
      if (track.includes('Touge')) expect(classes[position]).toBe('---');
      else expect(classes[position]).not.toBe('---');
    }
    const assertUniqueRows = (values: Record<string, string[]>) => {
      const categories = Object.values(values);
      const combinations = Array.from({ length: 6 }, (_, index) =>
        JSON.stringify(categories.map(category => category[index])));
      expect(new Set(combinations).size).toBe(combinations.length);
    };
    assertUniqueRows(initialValues);

    const trackLock = cards.getByRole('button', { name: /Lock Category Track/ });
    await trackLock.click();
    const lockedTracks = (await valuesByCategory(cards)).TRACK;
    await page.getByRole('button', { name: 'Roll', exact: true }).click();
    const rerolledValues = await valuesByCategory(cards);
    expect(rerolledValues.TRACK).toEqual(lockedTracks);
    assertUniqueRows(rerolledValues);
    await expect(cards.getByRole('button', { name: /Unlock Category/ }).first()).toBeVisible();

    const sharedUrl = page.url();
    const visibleBeforeShare = await cards.innerText();
    const context = await browser.newContext();
    const restoredPage = await context.newPage();
    await restoredPage.addInitScript(() => localStorage.setItem('randomizer-settings', JSON.stringify({
      version: 1,
      settings: {
        activeCategories: ['car_class'], outputCount: 2, disabledAcquiredVia: [],
        lockedResults: {}, minLaps: 1, maxLaps: 50, uniqueCombinations: true
      },
      language: 'en'
    })));
    await restoredPage.route('**/data/cars.csv', route => route.fulfill({
      status: 200, contentType: 'text/csv', body: carsFixture
    }));
    await restoredPage.route('**/data/races.csv', route => route.fulfill({
      status: 200, contentType: 'text/csv', body: tougeFixture
    }));
    await restoredPage.goto(sharedUrl);
    const restoredCard = restoredPage.locator('h3').filter({ hasText: 'Your Event' }).locator('xpath=../..');
    await expect(restoredCard).toBeVisible();
    await expect(restoredCard.getByRole('button', { name: /Unlock Category/ }).first()).toBeVisible();
    expect(await restoredCard.innerText()).toBe(visibleBeforeShare);
    await expect(restoredPage.getByLabel('Outputs')).toHaveValue('6');
    await expect(restoredPage.getByRole('checkbox', { name: /No duplicate combinations/ })).toBeChecked();
    await expect(restoredCard).toContainText('Race Notes');

    const storedSettings = await restoredPage.evaluate(() => JSON.parse(window.localStorage.getItem('randomizer-settings') || 'null'));
    expect(storedSettings.settings.outputCount).toBe(2);
    expect(storedSettings.settings.activeCategories).toEqual(['car_class']);
    await expect(restoredPage.getByRole('button', { name: 'Save these settings to this browser' })).toBeVisible();
    await context.close();
  });
});
