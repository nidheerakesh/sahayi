import { test, expect } from '@playwright/test';

const lesson = 'l1-phone-buttons';

test('open lesson and step forward with next', async ({ page }) => {
  await page.goto(`/#/lesson/${lesson}`);
  await expect(page.getByTestId('listen')).toBeVisible();
  await expect(page.getByTestId('prev')).toHaveCount(0);
  await page.getByTestId('next').click();
  await expect(page.getByTestId('prev')).toBeVisible();
  await expect(page.getByTestId('listen')).toBeVisible();
});

for (const [w, h] of [[360, 640], [375, 812]] as const) {
  test(`Next is above the fold on a picture step at ${w}x${h}`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(`/#/lesson/${lesson}`);
    await page.getByTestId('next').click();
    await page.getByTestId('next').click();
    await expect(page.locator('.player-pic img')).toBeVisible();
    const box = await page.getByTestId('next').boundingBox();
    expect(box && box.y + box.height <= h).toBe(true);
  });
}

for (const sc of [1, 2]) {
  test(`Prev and Next labels are not clipped at 360px, text scale ${sc}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.addInitScript((v) => {
      localStorage.setItem('sahayi', JSON.stringify({ state: { settings: { lang: 'ml', scale: v } }, version: 3 }));
    }, sc);
    await page.goto(`/#/lesson/${lesson}`);
    await page.getByTestId('next').click();
    const bad = await page.evaluate(() =>
      [...document.querySelectorAll('.player-nav .big')]
        .filter((b) => b.scrollWidth > b.clientWidth + 1)
        .map((b) => b.textContent),
    );
    expect(bad).toEqual([]);
  });
}

test('complete lesson shows the finished screen and marks it done in Learn', async ({ page }) => {
  await page.goto(`/#/lesson/${lesson}`);
  for (let i = 0; i < 50 && !(await page.getByTestId('done').isVisible()); i++) {
    await page.getByTestId('next').click();
  }
  await page.getByTestId('done').click();
  await expect(page.getByTestId('again')).toBeVisible();
  await page.goto('/#/learn');
  await expect(page.getByTestId(`lesson-${lesson}`).locator('.tile-s.ok')).toBeVisible();
});

test('skill tree lists lessons and locks later levels', async ({ page }) => {
  await page.goto('/#/learn');
  await expect(page.getByTestId(`lesson-${lesson}`)).toBeVisible();
  await expect(page.getByTestId('lesson-l2-gmail-read')).toHaveClass(/locked/);
});

test('settings text scale persists after reload', async ({ page }) => {
  await page.goto('/#/settings');
  await page.getByTestId('scale-1.25').click();
  await expect(page.getByTestId('scale-1.25')).toHaveAttribute('aria-checked', 'true');
  await page.reload();
  await expect(page.getByTestId('scale-1.25')).toHaveAttribute('aria-checked', 'true');
  const v = await page.evaluate(() => document.documentElement.style.getPropertyValue('--scale'));
  expect(v).toBe('1.25');
});

test('service worker registers on built preview', async ({ page }) => {
  await page.goto('/');
  const ok = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return !!r.active;
  });
  expect(ok).toBe(true);
});

test('manifest is served and installable', async ({ request }) => {
  const r = await request.get('/manifest.webmanifest');
  expect(r.ok()).toBe(true);
  const m = await r.json();
  expect(m.display).toBe('standalone');
  expect(m.icons.length).toBeGreaterThanOrEqual(2);
});

test('offline reload still renders home', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('continue')).toBeVisible();
});

test.fixme('update banner appears when a new version is waiting (fixme: Playwright cannot intercept service worker update fetches, unit test in pwa.test.tsx covers the banner)', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const sw = await (await page.request.get('/sw.js')).text();
  await context.route('**/sw.js', (r) => r.fulfill({ body: `${sw}\n// update`, contentType: 'application/javascript' }));
  await page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
  await expect.poll(() => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(true);
  await expect(page.getByTestId('update-banner')).toBeVisible();
});
