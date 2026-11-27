import { expect, test } from '@playwright/test';

const UUID = '3f2b8c1e-9a4d-4e5f-8b6a-1c2d3e4f5a6b';

const PAGES: Array<[string, string]> = [
  ['/', 'Home'],
  ['/search', 'Cerca'],
  ['/title/movie/550', 'Film'],
  ['/genre/28', 'Genere'],
  [`/watch/${UUID}`, 'Riproduzione'],
  ['/favorites', 'Preferiti'],
  ['/history', 'Cronologia'],
  ['/profile', 'Profilo'],
  ['/admin', 'Amministrazione'],
  ['/login', 'Accedi'],
];

test.describe('rotte', () => {
  for (const [path, heading] of PAGES) {
    test(`${path} → ${heading}`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page).toHaveTitle(/Cinema/);
      expect(errors).toEqual([]);
    });
  }

  for (const path of ['/inesistente', '/title/person/1', '/watch/non-valido']) {
    test(`${path} → 404`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeVisible();
      await page.getByRole('link', { name: 'Torna alla home' }).click();
      await expect(page).toHaveURL('/');
      await expect(page.getByRole('heading', { level: 1, name: 'Home' })).toBeVisible();
    });
  }
});

test('navigazione principale adattiva', async ({ page, isMobile }) => {
  await page.goto('/');
  const desktopNav = page.getByRole('navigation', { name: 'Principale', exact: true });
  const mobileNav = page.getByRole('navigation', { name: 'Principale mobile' });
  const nav = isMobile ? mobileNav : desktopNav;

  await expect(nav).toBeVisible();
  await expect(isMobile ? desktopNav : mobileNav).toBeHidden();

  for (const [label, heading, url] of [
    ['Cerca', 'Cerca', '/search'],
    ['Preferiti', 'Preferiti', '/favorites'],
    ['Cronologia', 'Cronologia', '/history'],
    ['Profilo', 'Profilo', '/profile'],
    ['Home', 'Home', '/'],
  ] as const) {
    await nav.getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(nav.getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page');
  }
});

test('nessuno scroll orizzontale e target touch adeguati', async ({ page, isMobile }) => {
  await page.goto('/search');
  await expect(page.getByRole('heading', { level: 1, name: 'Cerca' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  if (isMobile) {
    const links = page.getByRole('navigation', { name: 'Principale mobile' }).getByRole('link');
    for (const box of await links.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()))) {
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
  }
});

test('ricerca: invio del modulo aggiorna l\'URL', async ({ page }) => {
  await page.goto('/search');
  await page.getByRole('searchbox', { name: 'Titolo da cercare' }).fill('Il Padrino');
  await page.getByRole('searchbox', { name: 'Titolo da cercare' }).press('Enter');
  await expect(page).toHaveURL(/\/search\?q=Il\+Padrino$/);
  await expect(page.getByRole('heading', { name: 'Nessun risultato per “Il Padrino”' })).toBeVisible();
});

test('avviso di configurazione Supabase mancante', async ({ page }) => {
  await page.goto('/');
  // La build di test non ha variabili VITE_SUPABASE_*: l'avviso deve essere visibile.
  await expect(page.getByRole('status').filter({ hasText: 'Configurazione Supabase incompleta' })).toBeVisible();
});
