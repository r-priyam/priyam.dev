import { RiRssFill } from '@remixicon/react';

import { SocialLinks } from '@/components/social-links';
import { site } from '@/lib/site';

const year = new Date().getFullYear();

export function Footer() {
	return (
		<footer className="mx-auto flex w-(--content-width) flex-wrap items-center justify-between border-t border-line py-6 text-sm text-ink-soft">
			<p>
				© {year} {site.name}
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
