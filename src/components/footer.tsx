import { SocialLinks } from '@/components/social-links';
import { site } from '@/lib/site';

const year = new Date().getFullYear();

export function Footer() {
	return (
		<footer className="mx-auto flex w-(--content-width) flex-wrap items-center justify-between border-t border-line py-6 text-sm text-ink-soft">
			<p>
				© {year} {site.name}
			</p>
			{/* Pulled out by the space around the last icon, so the icon meets the column edge. */}
			<SocialLinks
				className="-mr-2.5"
				linkClassName="size-11 transition-colors hover:text-ink"
			/>
		</footer>
	);
}
