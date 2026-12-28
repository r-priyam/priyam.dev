import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import type { MDXContent } from 'mdx/types';
import type { StaticImageData } from 'next/image';

const folder = path.join(process.cwd(), 'content/blog');
const WORDS_PER_MINUTE = 200;

interface PostModule {
	default: MDXContent;
	frontmatter: {
		title: string;
		description: string;
		/** Publish date, as YYYY-MM-DD. */
		date: string;
		series?: string;
		part?: number;
		/** How many posts the series will have. */
		parts?: number;
		/** Describes `hero` and `share`. */
		heroAlt?: string;
	};
	/** The picture on the home page card: `export { default as cover } from './cover.webp';` */
	cover?: StaticImageData;
	/** A copy of `cover`, 960 px wide. */
	coverSmall?: StaticImageData;
	/** The picture at the top of the post, 1536 px wide, and copies 1040 px and 800 px wide. */
	hero?: StaticImageData;
	heroMedium?: StaticImageData;
	heroSmall?: StaticImageData;
	/** The link preview, 1200 x 630. Not WebP: some apps cannot show it. */
	share?: StaticImageData;
}

async function loadPost(slug: string) {
	const [source, post] = await Promise.all([
		readFile(path.join(folder, slug, 'post.mdx'), 'utf8'),
		import(`../../content/blog/${slug}/post.mdx`) as Promise<PostModule>
	]);
	const { default: Body, frontmatter, cover, coverSmall, share } = post;
	const { hero, heroMedium, heroSmall } = post;
	const text = source.replace(/^---\n.*?\n---\n/s, '');

	return {
		...frontmatter,
		slug,
		Body,
		cover,
		coverSmall,
		hero,
		heroMedium,
		heroSmall,
		share,
		month: new Intl.DateTimeFormat('en', {
			month: 'long',
			year: 'numeric',
			timeZone: 'UTC'
		}).format(new Date(frontmatter.date)),
		minutes: Math.ceil(text.split(/\s+/).length / WORDS_PER_MINUTE)
	};
}

/** Every post in `content/blog`, newest first. The folder name is the slug. */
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
