import { test, expect } from '@playwright/test';

const tg = /ഭാഷ മാറ്റുക|Change language/;

test('home loads at 360x640', async ({ page }) => {
  await page.goto('/');
  expect(page.viewportSize()).toEqual({ width: 360, height: 640 });
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByRole('main')).toBeVisible();
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(w).toBeLessThanOrEqual(360);
});

test('language toggle cycles ml, en, both', async ({ page }) => {
  await page.goto('/');
  const b = page.getByRole('banner').getByRole('button', { name: tg });
  await expect(b).toContainText('മലയാളം');
  await b.click();
  await expect(b).toContainText('English');
  await b.click();
  await expect(b).toContainText('രണ്ടും');
  await b.click();
  await expect(b).toContainText('മലയാളം');
});
