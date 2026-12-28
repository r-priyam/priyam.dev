import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { site } from '../src/lib/site';

const post = '/blogs/failed-three-papers-started-building';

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
	await expect(page.locator('#about h2')).toBeInViewport();
});

test('Tab continues from the section a menu link opens', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', 'Safari does not Tab to links by default');
	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'About me' }).press('Enter');
	await expect(page).toHaveURL('/#about');
	await page.keyboard.press('Tab');
	await expect(page.locator('#about a').first()).toBeFocused();
});

test('the theme button stays on screen when text is enlarged', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/');
	await page.addStyleTag({ content: 'html { font-size: 150% }' });
	await expect(page.getByRole('button', { name: 'Dark mode' })).toBeInViewport({ ratio: 1 });
});

test('a blog card on the home page opens its post', async ({ page }) => {
	await page.goto('/#blogs');
	const card = page.locator('#blogs article').first();
	const title = await card.getByRole('heading').innerText();
	await card.click();
	await expect(page).toHaveURL(/\/blogs\/[\w-]+$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
	await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/blogs\//);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		new RegExp(`^${site.url}/.+\\.jpg$`)
	);
	await page
		.getByRole('navigation', { name: 'Main' })
		.getByRole('link', { name: 'About me' })
		.click();
	await expect(page.locator('#about h2')).toBeInViewport();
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
	const sitemap = await (await request.get('/sitemap.xml')).text();
	expect(sitemap).toContain(`<loc>${site.url}</loc>`);
	expect(sitemap).toContain(`<loc>${site.url}${post}</loc>`);
	expect(await (await request.get('/robots.txt')).text()).toContain(`${site.url}/sitemap.xml`);
	const headers = (await request.get('/')).headers();
	expect(headers['x-content-type-options']).toBe('nosniff');
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
});

for (const colorScheme of ['light', 'dark'] as const) {
	for (const path of ['/', post]) {
		test(`no accessibility problems on ${path} in ${colorScheme} mode`, async ({ page }) => {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			await page.goto(path);
			expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
		});
	}
}
