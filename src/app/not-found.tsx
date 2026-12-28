import type { Metadata } from 'next';
import Link from 'next/link';

import { Card } from '@/components/card/card';

export const metadata: Metadata = {
	title: 'Page not found',
	description: 'This page does not exist.',
	alternates: { canonical: null }
};

export default function NotFound() {
	return (
		<main>
			<Card>
				<h1 className="text-5xl leading-tight font-semibold tracking-[-0.035em] text-balance sm:text-7xl">
					Page not found
				</h1>
				<p className="mt-5 text-lg text-balance text-ink-soft">
					The link may be old, or the address has a typo.
				</p>
				<Link
					href="/"
					className="mt-9 flex h-15 items-center rounded-full border border-transparent bg-ink px-6 text-sm font-medium tracking-[0.06em] text-on-ink uppercase"
				>
					Go to the home page
				</Link>
			</Card>
		</main>
	);
}
