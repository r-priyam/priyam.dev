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
				<h1 className="heading">Page not found</h1>
				<p className="mt-4 text-copy leading-[1.6] text-balance text-ink-soft">
					The link may be old, or the address has a typo.
				</p>
				<Link href="/" prefetch={false} className="mt-8 button">
					Go to the home page
				</Link>
			</Card>
		</main>
	);
}
