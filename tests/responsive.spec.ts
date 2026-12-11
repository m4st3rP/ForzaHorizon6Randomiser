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

  test('custom category and settings controls are visibly styled and usable on a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const categoryName = page.getByLabel('Category name', { exact: true });
    const addCategory = page.getByRole('button', { name: 'Add category', exact: true });
    const exportButton = page.getByRole('button', { name: 'Export JSON' });
    const json = page.getByLabel('Settings JSON');

    await expect(addCategory).toBeDisabled();
    await categoryName.fill('Test category');
    await expect(addCategory).toBeEnabled();
    for (const control of [categoryName, addCategory, exportButton, json]) {
      await expect(control).toBeVisible();
      const style = await control.evaluate(element => {
        const css = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return {
          background: css.backgroundColor,
          border: css.borderTopStyle,
          radius: parseFloat(css.borderTopLeftRadius),
          withinViewport: rect.left >= 0 && rect.right <= window.innerWidth
        };
      });
      expect(style.background).not.toBe('rgba(0, 0, 0, 0)');
      expect(style.border).toBe('solid');
      expect(style.radius).toBeGreaterThan(0);
      expect(style.withinViewport).toBe(true);
    }

    await addCategory.focus();
    await expect(addCategory).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Category name Test category')).toHaveValue('Test category');
    await exportButton.click();
    await expect(json).toHaveValue(/"customCategoryDefinitions"/);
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
