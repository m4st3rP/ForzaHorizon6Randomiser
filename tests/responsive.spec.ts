import { expect, test } from '@playwright/test';

test.describe('responsive and accessible interface', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('group', { name: 'Allow Cars By Source' })).toBeVisible();
  });

  test('source list changes from one column on narrow screens to two on wide screens', async ({ page }) => {
    const sourceList = page.getByRole('group', { name: 'Allow Cars By Source' });

    await page.setViewportSize({ width: 375, height: 812 });
    await expect.poll(() => sourceList.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length))
      .toBe(1);

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect.poll(() => sourceList.evaluate(element => getComputedStyle(element).gridTemplateColumns.split(' ').length))
      .toBe(2);
  });

  test('source checkboxes have accessible names and can be toggled with the keyboard', async ({ page }) => {
    const sourceList = page.getByRole('group', { name: 'Allow Cars By Source' });
    const sourceCheckbox = sourceList.getByRole('checkbox').first();

    await expect(sourceCheckbox).toHaveAccessibleName(/.+/);
    await sourceCheckbox.focus();
    await expect(sourceCheckbox).toBeFocused();
    const wasChecked = await sourceCheckbox.isChecked();
    await page.keyboard.press('Space');
    await expect(sourceCheckbox).toHaveJSProperty('checked', !wasChecked);
  });

  test('switches the UI between English and German', async ({ page }) => {
    const language = page.getByRole('combobox', { name: 'Language' });

    await expect(page.getByRole('heading', { name: 'Configuration' })).toBeVisible();
    await language.selectOption('de');
    await expect(page.getByRole('combobox', { name: 'Sprache' })).toHaveValue('de');
    await expect(page.getByRole('heading', { name: 'Konfiguration' })).toBeVisible();
    await expect(page.getByRole('group', { name: 'Autos nach Quelle zulassen' })).toBeVisible();

    await page.getByRole('combobox', { name: 'Sprache' }).selectOption('en');
    await expect(page.getByRole('heading', { name: 'Configuration' })).toBeVisible();
  });

  test('integrates a working SVG favicon', async ({ page, request }) => {
    const favicon = page.locator('link[rel="icon"]');
    await expect(favicon).toHaveAttribute('href', /.+/);

    const href = await favicon.getAttribute('href');
    let svg: string;
    if (href!.startsWith('data:')) {
      svg = await page.evaluate((dataUrl) => {
        const [metadata, data] = dataUrl.split(',', 2);
        if (!metadata || data === undefined || !metadata.includes('image/svg+xml')) {
          throw new Error('Favicon data URL is not an SVG');
        }
        return metadata.includes(';base64') ? atob(data) : decodeURIComponent(data);
      }, href!);
    } else {
      const response = await request.get(new URL(href!, page.url()).toString());
      expect(response.ok()).toBe(true);
      expect(response.headers()['content-type']).toContain('image/svg+xml');
      svg = await response.text();
    }
    expect(svg).toMatch(/<svg[\s>]/i);
  });
});
