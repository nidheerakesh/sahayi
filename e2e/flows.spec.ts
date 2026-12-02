import { test, expect } from '@playwright/test';

test.fixme('open lesson and step forward with next, needs lesson player PR 42', async ({ page }) => {
  await page.goto('/#/lesson/l1-phone-buttons');
  await expect(page.getByTestId('listen')).toBeVisible();
  await page.getByTestId('next').click();
  await expect(page.getByTestId('next').or(page.getByTestId('done'))).toBeVisible();
});

test.fixme('complete lesson reaches done, needs lesson player PR 42', async ({ page }) => {
  await page.goto('/#/lesson/l1-phone-buttons');
  for (let i = 0; i < 50; i++) {
    if (await page.getByTestId('done').isVisible()) break;
    await page.getByTestId('next').click();
  }
  await page.getByTestId('done').click();
  await expect(page).toHaveURL(/#\/(learn|$)/);
});

test.fixme('skill tree lists lessons, needs skill tree PR 40', async ({ page }) => {
  await page.goto('/#/learn');
  await expect(page.getByTestId('lesson-l1-phone-buttons')).toBeVisible();
});

test.fixme('settings text scale persists after reload, needs settings feature', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByTestId('scale-up').click();
  await page.reload();
  await expect(page.getByTestId('scale-value')).toContainText('125');
});

test.fixme('service worker registers on built preview, needs PWA PR 39', async ({ page }) => {
  await page.goto('/');
  const ok = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return !!r.active;
  });
  expect(ok).toBe(true);
});

test.fixme('manifest is served and installable, needs PWA PR 39', async ({ request }) => {
  const r = await request.get('/manifest.webmanifest');
  expect(r.ok()).toBe(true);
  const m = await r.json();
  expect(m.display).toBe('standalone');
  expect(m.icons.length).toBeGreaterThanOrEqual(2);
});

test.fixme('offline reload still renders home, needs PWA PR 39', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('main')).toBeVisible();
});

test.fixme('update banner appears when a new version is waiting, needs PWA PR 39', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('update-banner')).toBeVisible();
});
