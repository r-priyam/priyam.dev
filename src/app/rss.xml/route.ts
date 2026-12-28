import { getPosts } from '@/lib/posts';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

const escape = (text: string) => text.replaceAll('&', '&#x26;').replaceAll('<', '&#x3C;');

export async function GET() {
	const items = (await getPosts()).map(({ slug, title, description, date }) => {
		const url = `${site.url}/blogs/${slug}`;
		return `<item>
<title>${escape(title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<pubDate>${new Date(date).toUTCString()}</pubDate>
<description>${escape(description)}</description>
</item>`;
	});

	const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escape(site.name)}</title>
<link>${site.url}</link>
<description>${escape(site.description)}</description>
<language>en</language>
<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items.join('\n')}
</channel>
</rss>
`;
	return new Response(feed, { headers: { 'Content-Type': 'application/rss+xml' } });
}
