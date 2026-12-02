import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const par: Record<string, string> = {
  id: 'l1-phone-buttons',
  drillId: 'sample',
  level: '1',
};

const src = readFileSync('src/routes.tsx', 'utf8');
const paths = [...src.matchAll(/path: '([^']+)'/g)]
  .map((m) => m[1])
  .filter((p) => p !== '*' && p !== '/author')
  .map((p) => p.replace(/:(\w+)/g, (_, k: string) => par[k] ?? 'x'));

for (const p of paths) {
  test(`axe has no serious or critical violations on ${p}`, async ({ page }) => {
    await page.goto('/#' + p);
    await expect(page.getByRole('main')).toBeVisible();
    const r = await new AxeBuilder({ page }).analyze();
    const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodes`)).toEqual([]);
  });
}
