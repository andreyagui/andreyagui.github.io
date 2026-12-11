import { test, expect } from '@playwright/test';

for (const lang of ['es', 'en']) {
  test(`CV PDF (${lang}) is served as a real PDF`, async ({ request }) => {
    const response = await request.get(`/assets/cv/andrey-aguirre-cv-${lang}.pdf`);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });
}

test('print CV page renders every section and the WhatsApp number', async ({ page }) => {
  await page.goto('/cv.html?lang=en');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('.cv-section')).toHaveCount(5);
  await expect(page.locator('.cv-name')).toHaveText('Andrey Aguirre Obregón');
  await expect(page.locator('#cv')).toContainText('+506 7106 8850');
});

test('print CV lists real skill names, not stringified objects', async ({ page }) => {
  await page.goto('/cv.html?lang=en');
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
  const skills = page.locator('.cv-skills');
  await expect(skills).not.toContainText('[object Object]');
  await expect(skills).toContainText('.NET 8');
  await expect(skills).toContainText('React');
});

test('both download buttons point at the PDF for the current language', async ({ page }) => {
  await page.goto('/');
  const links = page.locator('a[data-cv-link]');
  await expect(links).toHaveCount(2);
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute('href', 'assets/cv/andrey-aguirre-cv-es.pdf');
    await expect(link).toHaveAttribute('download', '');
  }
});

for (const lang of ['es', 'en']) {
  test(`print CV (${lang}) leaves out the trading bot and the anime store`, async ({ page }) => {
    await page.goto(`/cv.html?lang=${lang}`);
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true');
    const projects = page.locator('.cv-projects');
    await expect(projects.locator('li')).toHaveCount(9);
    await expect(projects).not.toContainText(/trading algor|algorithmic trading|Sparrow|anime/i);
    await expect(projects).toContainText('Rentify');
  });
}
