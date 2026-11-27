import { expect, test } from '@playwright/test';

test.describe('PWA', () => {
  // Il comportamento del service worker non dipende dal viewport: basta il progetto desktop.
  test.skip(({ isMobile }) => isMobile, 'verificato sul progetto desktop');

  test('manifest valido e icone raggiungibili', async ({ page, request }) => {
    await page.goto('/');
    const href = await page.locator('link[rel="manifest"]').getAttribute('href');
    expect(href).toBeTruthy();
    const response = await request.get(href!);
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest).toMatchObject({ name: 'Cinema', lang: 'it', display: 'standalone', start_url: '/' });
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) {
      const r = await request.get(`/${icon.src}`);
      expect(r.ok(), icon.src).toBe(true);
      expect(r.headers()['content-type']).toContain('image/png');
    }
    expect((await request.get('/apple-touch-icon-180x180.png')).ok()).toBe(true);
  });

  test('service worker attivo e app shell disponibile offline', async ({ page, context }) => {
    await page.goto('/');
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
    });
    // Ricarica sotto il controllo del service worker, poi passa offline.
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

    await context.setOffline(true);
    await page.goto('/favorites');
    await expect(page.getByRole('heading', { level: 1, name: 'Preferiti' })).toBeVisible();
    await context.setOffline(false);
  });
});
