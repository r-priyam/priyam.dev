import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type { MDXContent } from 'mdx/types';
import type { StaticImageData } from 'next/image';

import { site } from '@/lib/site';

const folder = path.join(process.cwd(), 'content/blog');
const WORDS_PER_MINUTE = 200;

interface PostModule {
	default: MDXContent;
	frontmatter: {
		title: string;
		description: string;
		/** Publish date, as YYYY-MM-DD. */
		date: string;
		/** `parts` is how many posts the series will have. */
		series?: { name: string; part: number; parts: number };
		heroAlt?: string;
	};
	/** The picture on the home page card: `export { default as cover } from './cover.webp';` */
	cover?: StaticImageData;
	coverSmall?: StaticImageData;
	hero?: StaticImageData;
	heroMedium?: StaticImageData;
	heroSmall?: StaticImageData;
	/** The link preview, 1200 x 630. Not WebP: some apps cannot show it. */
	share?: StaticImageData;
}

async function loadPost(slug: string) {
	const [source, post]: [string, PostModule] = await Promise.all([
		readFile(path.join(folder, slug, 'post.mdx'), 'utf8'),
		import(`../../content/blog/${slug}/post.mdx`)
	]);
	const { default: Body, frontmatter, cover, coverSmall, share } = post;
	const { hero, heroMedium, heroSmall } = post;
	if ((hero || share) && !frontmatter.heroAlt) {
		throw new Error(`${slug} has a hero or share picture, so it needs heroAlt`);
	}
	if (/<img\b(?![^>]*\salt=)|!\[\s*\]\(/.test(source)) {
		throw new Error(`${slug} has a picture in its text without alt`);
	}
	const prose = source
		.replace(/^---\n.*?\n---\n/s, '')
		.replace(/^(?:import|export) .*$/gm, '')
		.replace(/<[^>]*>|!\[[^\]]*\]\([^)]*\)/g, '');
	const words = prose.match(/\S*[\p{L}\p{N}]\S*/gu) ?? [];

	return {
		...frontmatter,
		slug,
		url: `${site.url}/blogs/${slug}`,
		Body,
		cover,
		coverSmall,
		hero,
		heroMedium,
		heroSmall,
		share,
		published: new Intl.DateTimeFormat('en-GB', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
			timeZone: 'UTC'
		}).format(new Date(frontmatter.date)),
		minutes: Math.ceil(words.length / WORDS_PER_MINUTE)
	};
}

export async function getPosts() {
	const entries = await readdir(folder, { withFileTypes: true });
	const slugs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
	const posts = await Promise.all(slugs.map(loadPost));
	return posts.toSorted((a, b) => b.date.localeCompare(a.date));
}

export async function getPost(slug: string) {
	const post = (await getPosts()).find((p) => p.slug === slug);
	if (!post) throw new Error(`No post named ${slug}`);
	return post;
}
