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

test('the next section shows below the hero', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('#about h2')).toBeInViewport();
});

test('navigation follows the section on screen', async ({ page }) => {
	await page.goto('/');
	const about = page.getByRole('navigation').getByRole('link', { name: 'About me' });
	await about.click();
	await expect(about).toHaveAttribute('aria-current', 'location');
	await expect(page.locator('#about h2')).toBeInViewport();
});

test('the address follows the section on screen without adding history', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	const entries = await page.evaluate(() => history.length);
	const scrollTo = (id: string) =>
		page.evaluate((target) => document.getElementById(target)?.scrollIntoView(), id);
	// The menu marks a section only once its script runs, and a scroll before that leaves the address alone.
	await scrollTo('blogs');
	await expect(
		page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Blogs' })
	).toHaveAttribute('aria-current', 'location');
	await scrollTo('about');
	await expect(page).toHaveURL('/#about');
	await scrollTo('blogs');
	await expect(page).toHaveURL('/#blogs');
	await scrollTo('home');
	await expect(page).toHaveURL('/');
	expect(await page.evaluate(() => history.length)).toBe(entries);
});

test('opening a post after scrolling keeps its address clean', async ({ page }) => {
	await page.goto('/');
	await page.evaluate(() => document.getElementById('blogs')?.scrollIntoView());
	await expect(page).toHaveURL('/#blogs');
	await page.locator('#blogs h3 a').click();
	await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
	await page.waitForTimeout(600);
	await expect(page).toHaveURL(post);
});

test('a post opens on a slow connection right after scrolling', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.route(/\.txt/, async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 600));
		await route.continue();
	});
	await page.goto('/');
	await page.evaluate(() => {
		document.getElementById('blogs')?.scrollIntoView();
		document.querySelector<HTMLElement>('#blogs h3 a')?.click();
	});
	await expect(page).toHaveURL(post);
});

test('the menu marks Blogs at the end of the page on a tall screen', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 2400 });
	await page.goto('/');
	const blogs = page.getByRole('navigation').getByRole('link', { name: 'Blogs' });
	await blogs.click();
	await expect(blogs).toHaveAttribute('aria-current', 'location');
});

test('Tab continues from the section a menu link opens', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('navigation').getByRole('link', { name: 'About me' }).press('Enter');
	await expect(page).toHaveURL('/#about');
	await page.keyboard.press('Tab');
	await expect(page.locator('#about a').first()).toBeFocused();
});

for (const path of ['/', post, '/privacy']) {
	test(`the menu on ${path} stays clear of the content at 200% on a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 195, height: 422 });
		await page.goto(path);
		const menu = await page.getByRole('banner').boundingBox();
		const content = await page.locator('main img, h1').first().boundingBox();
		expect(content!.y).toBeGreaterThanOrEqual(menu!.y + menu!.height);
		await expect(page.getByRole('button', { name: 'Dark mode' })).toBeInViewport({ ratio: 1 });
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(195);
	});
}

test('Shift+Tab never hides a link behind the menu', async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 800 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await page.locator('#blogs h3 a').focus();
	for (const name of ['Say hi', 'SteelEye', 'RegSensus']) {
		// oxlint-disable-next-line no-await-in-loop -- key presses happen in order
		await page.keyboard.press('Shift+Tab');
		const link = page.locator('#about').getByRole('link', { name });
		// oxlint-disable-next-line no-await-in-loop
		await expect(link).toBeFocused();
		// oxlint-disable-next-line no-await-in-loop
		expect((await link.boundingBox())?.y).toBeGreaterThanOrEqual(80);
	}
});

test('a touch screen shows the email address on the button', async ({ page, isMobile }) => {
	await page.goto('/');
	const address = page.locator('#home').getByText(site.email);
	await expect(address).toHaveCSS('opacity', isMobile ? '1' : '0');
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

for (const path of ['/', post, '/privacy']) {
	test(`the footer on ${path} links to every profile, the feed and the privacy page`, async ({
		page
	}) => {
		await page.goto(path);
		const footer = page.getByRole('contentinfo');
		await expect(footer).toContainText(`© ${new Date().getFullYear()} ${site.name}`);
		const hrefs = await footer
			.getByRole('link')
			.evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
		expect(hrefs.toSorted()).toEqual(
			['/privacy', '/rss.xml', ...Object.values(site.social)].toSorted()
		);
	});
}

test('the reading bar fills as a post scrolls', async ({ page }) => {
	await page.goto(post);
	const bar = page.locator('[class*="progress"]');
	const filled = () => bar.evaluate((e) => e.getBoundingClientRect().right / innerWidth);
	expect(await filled()).toBeLessThanOrEqual(0);
	await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
	await expect.poll(filled).toBeCloseTo(1, 1);
});

test('hovering the blog card lifts the card, and only its button lifts the button', async ({
	page,
	isMobile
}) => {
	test.skip(isMobile, 'touch screens do not hover');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await page.goto('/#blogs');
	const card = page.locator('#blogs article').first();
	const button = card.getByText('Read blog');
	const raised = 'matrix(1, 0, 0, 1, 0, -3)';
	await card.getByRole('heading').hover();
	await expect(card).toHaveCSS('transform', raised);
	await expect(button).toHaveCSS('transform', 'none');
	await button.hover();
	await expect(button).toHaveCSS('transform', raised);
	await button.click();
	await expect(page).toHaveURL(/\/blogs\/[\w-]+$/);
});

test('the site is dark until the visitor picks light, also after a reload', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('/');
	const toggle = page.getByRole('button', { name: 'Dark mode' });
	const scheme = () =>
		page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	expect(await scheme()).toBe('dark');

	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	await page.reload();
	await expect(toggle).toHaveAttribute('aria-pressed', 'false');
	expect(await scheme()).toBe('light');

	await toggle.click();
	await expect(toggle).toHaveAttribute('aria-pressed', 'true');
	expect(await scheme()).toBe('dark');
});

test('the browser bar has the colour of the page', async ({ page }) => {
	await page.goto('/privacy');
	const matches = async () => {
		const bar = page.locator('meta[name="theme-color"]');
		await expect(bar).toHaveCount(1);
		const colour = await page.evaluate(() => {
			const probe = document.createElement('i');
			probe.style.color = 'var(--page)';
			document.body.append(probe);
			const [r = 0, g = 0, b = 0] = getComputedStyle(probe).color.match(/\d+/g)!.map(Number);
			probe.remove();
			return `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
		});
		await expect(bar).toHaveAttribute('content', colour);
		return colour;
	};
	expect(await matches()).toBe('#0d0d0c');
	await page.getByRole('button', { name: 'Dark mode' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
	expect(await matches()).toBe('#ffffff');
	await page.reload();
	expect(await matches()).toBe('#ffffff');
	await page.goto('/#blogs');
	await page.getByText('Read blog').click();
	await expect(page).toHaveURL(post);
	expect(await matches()).toBe('#ffffff');
	await page.getByRole('button', { name: 'Dark mode' }).click();
	await expect(page.locator('html')).not.toHaveAttribute('data-theme');
	expect(await matches()).toBe('#0d0d0c');
});

test('the tagline is not left blank after scrolling away and back', async ({ page }) => {
	await page.goto('/');
	const phrase = page.locator('[class$="_phrase"]');
	await expect(phrase).toBeEmpty({ timeout: 15_000 });
	await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
	await expect(phrase).not.toBeInViewport();
	await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
	await expect(phrase).not.toBeEmpty({ timeout: 700 });
});

test('the tagline starts over after its last phrase', async ({ page }) => {
	await page.clock.install();
	await page.goto('/');
	const phrase = page.locator('[class$="_phrase"]');
	const seen = async (text: string) => {
		await expect(async () => {
			await page.clock.runFor(400);
			await expect(phrase).toHaveText(text, { timeout: 50 });
		}).toPass({ intervals: [0] });
	};
	await seen('people rely on.');
	await seen('from scratch.');
});

test('turning reduced motion off does not start a shimmer', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.locator('html')).toHaveAttribute('data-still');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(page.locator('[class$="_ch"]').first()).toHaveCSS('animation-name', /_type$/);
});

test('the headline shimmer rests while the hero is off screen', async ({ page }) => {
	await page.goto('/');
	const states = () =>
		page
			.locator('[class$="_ch"]')
			.first()
			.evaluate((e) =>
				e
					.getAnimations()
					.filter((a) => a.effect?.getTiming().iterations === Infinity)
					.map((a) => a.playState)
			);
	const scrollTo = (top: number) =>
		page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top);
	await expect.poll(states).toEqual(['running']);
	await scrollTo(100_000);
	await expect.poll(states).toEqual(['paused']);
	await scrollTo(0);
	await expect.poll(states).toEqual(['running']);
	await scrollTo(100_000);
	await expect.poll(states).toEqual(['paused']);
	await page.keyboard.press('Escape');
	await expect.poll(states).toEqual([]);
	await expect(page.locator('[data-away]')).not.toBeAttached();
});

test('the headline shimmer repeats until Escape is pressed', async ({ page }) => {
	await page.goto('/');
	const repeats = () =>
		page
			.locator('[class$="_ch"]')
			.first()
			.evaluate((e) => e.getAnimations().map((a) => a.effect?.getTiming().iterations));
	expect(await repeats()).toContain(Infinity);
	await expect(async () => {
		await page.keyboard.press('Escape');
		expect(await repeats()).not.toContain(Infinity);
	}).toPass();
});

test('a post opens at its top, and the dust leaves nothing behind', async ({ page }) => {
	await page.goto('/#blogs');
	await page.getByText('Read blog').click();
	const dust = page.locator('body > canvas');
	await expect(dust).toBeAttached();
	await expect(page).toHaveURL(post);
	await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
	await expect(dust).not.toBeAttached();
	expect(await page.evaluate(() => scrollY)).toBe(0);
	await page.goBack();
	await expect(page.locator('#blogs article')).toBeInViewport();
});

for (const way of ['a menu link', 'Back']) {
	test(`${way} during the dust keeps the visitor off the post`, async ({ page }) => {
		await page.goto('/');
		const menu = page.getByRole('navigation', { name: 'Main' });
		await menu.getByRole('link', { name: 'Blogs' }).click();
		await expect(page).toHaveURL('/#blogs');
		await page.getByText('Read blog').click();
		const dust = page.locator('body > canvas');
		await expect(dust).toBeAttached();
		if (way === 'Back') await page.goBack();
		else await menu.getByRole('link', { name: 'About me' }).click();
		await expect(dust).not.toBeAttached({ timeout: 500 });
		await page.waitForTimeout(1800);
		expect(new URL(page.url()).pathname).toBe('/');
	});
}

test('a menu link also stops a post that is slow to arrive', async ({ page }) => {
	await page.route(/blogs.*\.txt/, async (route) => {
		await new Promise((resolve) => setTimeout(resolve, 3500));
		await route.continue();
	});
	await page.goto('/#blogs');
	await page.getByText('Read blog').click();
	await page.waitForTimeout(1800);
	await page
		.getByRole('navigation', { name: 'Main' })
		.getByRole('link', { name: 'About me' })
		.click();
	await expect(page.locator('body > canvas')).not.toBeAttached({ timeout: 500 });
	await page.waitForTimeout(3500);
	await expect(page).toHaveURL('/#about');
});

test('clicking a card again during the dust opens its post once', async ({ page }) => {
	await page.goto('/#blogs');
	const entries = await page.evaluate(() => history.length);
	await page.getByText('Read blog').click();
	await page.locator('#blogs h3 a').click();
	await expect(page.locator('body > canvas')).toHaveCount(1);
	await expect(page).toHaveURL(post);
	await page.waitForTimeout(1500);
	expect(await page.evaluate(() => history.length)).toBe(entries + 1);
});

test('with reduced motion a post opens without dust', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/#blogs');
	await page.getByText('Read blog').click();
	await expect(page.locator('body > canvas')).not.toBeAttached({ timeout: 100 });
	await expect(page).toHaveURL(post);
});

for (const way of ['Escape', 'click']) {
	test(`${way} stops both animations, also after a visit to a post`, async ({ page }) => {
		await page.goto('/');
		const phrase = page.locator('[class$="_phrase"]');
		const expectStill = async () => {
			await expect(page.locator('[data-visible]')).not.toBeAttached();
			await expect(phrase).toHaveText('people rely on.', { useInnerText: true });
			await expect(page.locator('[class$="_ch"]').first()).toHaveCSS(
				'animation-name',
				/_type$/
			);
		};

		await expect(page.locator('[data-visible]')).toBeAttached();
		if (way === 'Escape') await page.keyboard.press('Escape');
		else await phrase.click();
		await expectStill();
		await page.locator('#blogs h3 a').click();
		await expect(page).toHaveURL(post);
		await page.goBack();
		await expectStill();
	});
}

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });

	test('nothing repeats', async ({ page }) => {
		await page.goto('/');
		await expect(page.locator('[class$="_phrase"]')).toHaveText('people rely on.', {
			useInnerText: true
		});
		await expect(page.locator('[class$="_ch"]').first()).toHaveCSS('animation-name', /_type$/);
	});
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

test('every visit to a post counts once, also after a reload and a return', async ({ page }) => {
	let visits = 0;
	await page.route('/api/views/*', async (route) => {
		visits += 1;
		await route.fulfill({ json: { views: 56_499 + visits } });
	});
	await page.goto(post);
	await expect(page.getByText('56,500 views')).toBeVisible();
	await page.reload();
	await expect(page.getByText('56,501 views')).toBeVisible();
	await page
		.getByRole('navigation', { name: 'Main' })
		.getByRole('link', { name: 'Blogs' })
		.click();
	await page.locator('#blogs h3 a').click();
	await expect(page.getByText('56,502 views')).toBeVisible();
	await page.evaluate(() =>
		window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }))
	);
	await expect(page.getByText('56,503 views')).toBeVisible();
	expect(visits).toBe(4);
});

test('the first view reads "1 view"', async ({ page }) => {
	await page.route('/api/views/*', (route) => route.fulfill({ json: { views: 1 } }));
	await page.goto(post);
	await expect(page.getByText(/min read • 1 view$/)).toBeVisible();
});

test('a post shows no views when counting fails', async ({ page }) => {
	await page.route('/api/views/*', (route) => route.fulfill({ status: 500 }));
	const counted = page.waitForResponse(/\/api\/views\//);
	await page.goto(post);
	await counted;
	await page.waitForTimeout(200);
	await expect(page.getByText(/\d min read$/)).toBeVisible();
});

test('only real posts are counted, and only by POST', async ({ request }) => {
	const api = post.replace('/blogs/', '/api/views/');
	const count = async () => {
		const body: { views: number } = await (await request.post(api)).json();
		return body.views;
	};
	const before = await count();
	expect(await count()).toBeGreaterThan(before);
	expect((await request.get(api)).status()).toBe(405);
	expect((await request.post('/api/views/nope')).status()).toBe(404);
});

test('calls from other websites are not counted', async ({ request }) => {
	const api = post.replace('/blogs/', '/api/views/');
	const call = (from: string) => request.post(api, { headers: { 'Sec-Fetch-Site': from } });
	expect((await call('cross-site')).status()).toBe(403);
	expect((await call('same-origin')).status()).toBe(200);
});

test('unknown addresses get the 404 page', async ({ page }) => {
	const response = await page.goto('/nope');
	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
	await page.getByRole('link', { name: 'Go to the home page' }).click();
	await expect(page.getByRole('heading', { level: 1, name: site.name })).toBeVisible();
});

for (const path of ['/', post]) {
	test(`${path} points to the RSS feed`, async ({ page }) => {
		await page.goto(path);
		await expect(page.locator('link[type="application/rss+xml"]')).toHaveAttribute(
			'href',
			`${site.url}/rss.xml`
		);
	});
}

test('the RSS feed is valid and lists the post', async ({ page, request }) => {
	const feed = await (await request.get('/rss.xml')).text();
	const { root, links } = await page.evaluate((xml) => {
		const doc = new DOMParser().parseFromString(xml, 'text/xml');
		const found = [...doc.querySelectorAll('item > link')].map((link) => link.textContent);
		return { root: doc.documentElement.nodeName, links: found };
	}, feed);
	expect(root).toBe('rss');
	expect(links).toContain(`${site.url}${post}`);
});

test('analytics stay out of builds that are not live', async ({ request }) => {
	expect(await (await request.get('/')).text()).not.toContain(site.analyticsId);
});

test('sitemap, robots and security headers are served', async ({ request }) => {
	const sitemap = await (await request.get('/sitemap.xml')).text();
	expect(sitemap).toContain(`<loc>${site.url}</loc>`);
	expect(sitemap).toContain(`<loc>${site.url}/privacy</loc>`);
	expect(sitemap).toContain(`<loc>${site.url}${post}</loc>`);
	expect(await (await request.get('/robots.txt')).text()).toContain(`${site.url}/sitemap.xml`);
	const headers = (await request.get('/')).headers();
	expect(headers['x-content-type-options']).toBe('nosniff');
	expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
});

for (const theme of ['light', 'dark']) {
	for (const path of ['/', post, '/privacy']) {
		test(`no accessibility problems on ${path} in ${theme} mode`, async ({ page }) => {
			await page.emulateMedia({ reducedMotion: 'reduce' });
			await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
			await page.goto(path);
			expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
		});
	}
}
