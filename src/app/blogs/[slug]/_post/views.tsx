'use client';

import { useEffect, useState } from 'react';

export function Views({ slug }: { slug: string }) {
	const [views, setViews] = useState<number | 'failed'>();

	useEffect(() => {
		async function count() {
			try {
				const response = await fetch(`/api/views/${slug}`, {
					method: 'POST',
					keepalive: true
				});
				if (!response.ok) throw new Error(response.statusText);
				const body: { views: number } = await response.json();
				setViews(body.views);
			} catch {
				// The post reads fine without the number.
				setViews('failed');
			}
		}
		// Coming back from another site can restore the page as it was, without running the effect again.
		function countReturn(event: PageTransitionEvent) {
			if (event.persisted) void count();
		}
		void count();
		window.addEventListener('pageshow', countReturn);
		return () => window.removeEventListener('pageshow', countReturn);
	}, [slug]);

	if (views === 'failed') return null;
	return (
		<>
			{' '}
			{/* As wide as "• 56,500 views", so that on a phone the line wraps before the number arrives. */}
			<span className="inline-block min-w-24">
				{views && `• ${views.toLocaleString('en-GB')} ${views === 1 ? 'view' : 'views'}`}
			</span>
		</>
	);
}
