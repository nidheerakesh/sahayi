import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const fill: Record<string, string> = {
  '/lesson/:id': '/lesson/l1-phone-buttons',
  '/symbols/:id': '/symbols/send',
  '/practice/:drillId': '/practice/open-messages',
  '/certificate/:level': '/certificate/1',
};

const src = readFileSync('src/routes.tsx', 'utf8');
const routes = [...src.matchAll(/path: '([^']+)'/g)]
  .map((m) => m[1])
  .filter((p) => p !== '*' && p !== '/author');
const paths = routes.map((p) => fill[p] ?? p);

for (const p of paths) {
  test(`axe has no serious or critical violations on ${p}`, async ({ page }) => {
    await page.goto('/#' + p);
    await expect(page.getByRole('main')).toBeVisible();
    const r = await new AxeBuilder({ page }).analyze();
    const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodes`)).toEqual([]);
  });
}

for (const p of paths) {
  test(`${p} has Back and Home, 56px targets and no overflow at 360px`, async ({ page }) => {
    await page.goto('/#' + p);
    await expect(page.getByRole('main')).toBeVisible();
    await expect(page.locator('.hdr button.hbtn').first()).toBeVisible();
    await expect(page.locator('.hdr a.hbtn[href="#/"]')).toBeVisible();
    expect(await page.locator('.screen .big.primary').count()).toBeLessThanOrEqual(1);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('.screen a[href], .screen button, .screen input, .screen [role="radio"], .screen [role="switch"]')]
        .filter((e) => e.getClientRects().length > 0)
        .map((e) => {
          const b = e.getBoundingClientRect();
          return { t: (e.textContent || e.getAttribute('aria-label') || e.tagName).trim().slice(0, 30), w: Math.round(b.width), h: Math.round(b.height) };
        })
        .filter((x) => x.h < 56 || x.w < 56),
    );
    expect(small).toEqual([]);
    const wide = await page.evaluate(() => {
      const over = [...document.querySelectorAll('.screen *')]
        .filter((e) => e.getClientRects().length > 0 && e.getBoundingClientRect().right > window.innerWidth + 1)
        .map((e) => e.tagName + '.' + e.className);
      return { sw: document.documentElement.scrollWidth, over };
    });
    expect(wide.sw).toBeLessThanOrEqual(360);
    expect(wide.over).toEqual([]);
  });
}
