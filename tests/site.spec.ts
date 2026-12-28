import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { site } from '../src/lib/site';

test('home page has its share tags and no script errors', async ({ page }) => {
	const errors: Error[] = [];
	page.on('pageerror', (error) => errors.push(error));
	await page.goto('/');
	await expect(page).toHaveTitle(`${site.name} — ${site.role}`);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', site.url);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		`${site.url}/og.png`
	);
	expect(errors).toEqual([]);
});

test('navigation follows the section on screen', async ({ page }) => {
	await page.goto('/');
	const about = page.getByRole('navigation').getByRole('link', { name: 'About me' });
	await about.click();
	await expect(about).toHaveAttribute('aria-current', 'location');
	await expect(page.getByRole('heading', { level: 2 })).toBeInViewport();
});

test('theme choice survives a reload', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	const toggle = page.getByRole('button', { name: 'Dark mode' });
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

test('Escape skips the tagline animation to its last phrase', async ({ page }) => {
	await page.goto('/');
	const tagline = page.locator('[data-visible]');
	await expect(tagline).toBeAttached();
	await page.keyboard.press('Escape');
	await expect(tagline).not.toBeAttached();
	await expect(page.locator('p span[aria-hidden]').first()).toContainText(
		'I build things people rely on.'
	);
});

test('unknown addresses get the 404 page', async ({ page }) => {
	const response = await page.goto('/nope');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
	await page.getByRole('link', { name: 'Go to the home page' }).click();
	await expect(page.getByRole('heading', { level: 1, name: site.name })).toBeVisible();
});

test('sitemap, robots and security headers are served', async ({ request }) => {
	expect(await (await request.get('/sitemap.xml')).text()).toContain(`<loc>${site.url}</loc>`);
	expect(await (await request.get('/robots.txt')).text()).toContain(`${site.url}/sitemap.xml`);
	const headers = (await request.get('/')).headers();
	expect(headers['x-content-type-options']).toBe('nosniff');
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
});

for (const colorScheme of ['light', 'dark'] as const) {
	test(`no accessibility problems in ${colorScheme} mode`, async ({ page }) => {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		await page.goto('/');
		expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
	});
}
