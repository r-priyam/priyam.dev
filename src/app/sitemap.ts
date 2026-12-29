import type { MetadataRoute } from 'next';

import { getPosts } from '@/lib/posts';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const posts = await getPosts();
	return [
		{ url: site.url },
		{ url: `${site.url}/privacy` },
		...posts.map(({ url, date }) => ({ url, lastModified: date }))
	];
}
