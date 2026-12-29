import { RiRssFill } from '@remixicon/react';
import Link from 'next/link';

import { SocialLinks } from '@/components/social-links';
import { site } from '@/lib/site';

const year = new Date().getFullYear();

export function Footer() {
	return (
		<footer className="mx-auto flex w-(--content-width) flex-wrap items-center justify-between gap-x-6 border-t border-line py-6 text-sm text-ink-soft">
			<p>
				© {year} {site.name} •{' '}
				<Link
					href="/privacy"
					prefetch={false}
					className="inline-flex min-h-11 items-center underline-offset-4 transition-colors hover:text-ink hover:underline"
				>
					Privacy
				</Link>
			</p>
			{/* Pulled out by the space around the icons, so they meet the column edge. */}
			<div className="-mx-2.5 flex">
				<SocialLinks
					className=""
					linkClassName="size-11 transition-colors hover:text-ink"
				/>
				{/* oxlint-disable-next-line next/no-html-link-for-pages -- the feed is a file, not a page */}
				<a
					href="/rss.xml"
					title="RSS feed"
					className="grid size-11 place-items-center rounded-full transition-colors hover:text-ink"
				>
					<RiRssFill className="size-6" aria-hidden="true" />
				</a>
			</div>
		</footer>
	);
}
