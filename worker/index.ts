import type { D1Database, Fetcher } from '@cloudflare/workers-types';

interface Env {
	ASSETS: Fetcher;
	DB: D1Database;
}

// `localhost` has its own database, which the tests use.
const COUNTED_HOSTS = new Set(['priyam.dev', 'localhost']);

export default {
	async fetch(request: Request, env: Env) {
		const { pathname, hostname } = new URL(request.url);
		const slug = /^\/api\/views\/([\w-]+)$/.exec(pathname)?.[1];
		if (!slug || !COUNTED_HOSTS.has(hostname)) return new Response(null, { status: 404 });
		if (request.method !== 'POST') {
			return new Response(null, { status: 405, headers: { Allow: 'POST' } });
		}
		// Older browsers do not send this header, and their visits still count.
		const from = request.headers.get('Sec-Fetch-Site');
		if (from && from !== 'same-origin') return new Response(null, { status: 403 });

		const post = await env.ASSETS.fetch(new URL(`/blogs/${slug}`, request.url).href);
		if (!post.ok) return new Response(null, { status: 404 });

		const views = await env.DB.prepare(
			`INSERT INTO blog_views (slug, count) VALUES (?, 1)
			ON CONFLICT (slug) DO UPDATE SET count = count + 1
			RETURNING count`
		)
			.bind(slug)
			.first<number>('count');
		return Response.json({ views });
	}
};
