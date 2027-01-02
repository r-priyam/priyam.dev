import type { Metadata } from 'next';

import { Footer } from '@/components/footer';
import { Header } from '@/components/header/header';
import { site } from '@/lib/site';

export const metadata: Metadata = {
	title: 'Privacy',
	description: `What ${new URL(site.url).host} collects when you visit, who receives it, and how to opt out.`
};

const updated = '1 January 2027';

const sections = [
	{
		title: 'Google Analytics',
		body: (
			<>
				<p>
					Google Analytics shows me which pages people read, for how long, and which site
					sent them here. It also shows their rough location, device and browser. Google
					uses your IP address to work out the location and filter spam, and says it
					discards the address afterwards.
				</p>
				<p>
					It saves two cookies in your browser. <code>_ga</code> tells a returning visitor
					from a new one, and <code>_ga_{site.analyticsId.replace('G-', '')}</code> keeps
					track of your visit. They last up to two years after your last visit, and some
					browsers delete them sooner. Google explains{' '}
					<a
						href="https://policies.google.com/technologies/partner-sites"
						className="link"
					>
						how it uses data from sites like this one
					</a>
					.
				</p>
			</>
		)
	},
	{
		title: 'Cloudflare',
		body: (
			<p>
				Cloudflare hosts this site, so it sees every request, including your IP address. I
				also use its Web Analytics, which counts visits and measures how fast pages load,
				without cookies. Cloudflare explains what it does with data in{' '}
				<a href="https://www.cloudflare.com/privacypolicy/" className="link">
					its privacy policy
				</a>
				.
			</p>
		)
	},
	{
		title: 'View counts',
		body: (
			<p>
				Each time someone opens a blog post, the site adds one to that post’s total. It
				saves only the total, and nothing about who opened it.
			</p>
		)
	},
	{
		title: 'Light or dark mode',
		body: <p>If you switch the theme, your browser saves your choice. It is not sent to me.</p>
	},
	{
		title: 'How to opt out',
		body: (
			<p>
				<a href="https://tools.google.com/dlpage/gaoptout" className="link">
					Google’s opt-out add-on
				</a>{' '}
				stops Google Analytics in Chrome, Safari, Firefox and Edge. You can also block or
				delete its cookies in your browser settings. The site works the same either way.
			</p>
		)
	},
	{
		title: 'Questions',
		body: (
			<p>
				The code for this site is open source, and you can read it{' '}
				<a href={`${site.social.github}/priyam.dev`} className="link">
					on GitHub
				</a>
				. If you have a question or a concern, email me at{' '}
				<a href={`mailto:${site.email}`} className="link">
					{site.email}
				</a>
				. I use your address only to reply.
			</p>
		)
	}
];

export default function Privacy() {
	return (
		<>
			<Header current="privacy" />
			<main
				id="main"
				tabIndex={-1}
				className="flex justify-center px-6 pt-30 pb-20 outline-none sm:pt-36 narrow:pt-8"
			>
				<div className="w-(--content-width) text-copy leading-[1.6] wrap-break-word text-ink-soft">
					<h1 className="heading text-ink">Privacy</h1>
					<p className="mt-6 text-sm">Last updated {updated}</p>
					<p className="mt-8 font-medium text-pretty text-ink">
						This site has no accounts, forms or ads. Google Analytics and Cloudflare
						show me what people read, but not who they are.
					</p>
					{sections.map(({ title, body }) => (
						<section key={title} className="mt-10">
							<h2 className="text-xl leading-tight font-semibold tracking-[-0.02em] text-ink">
								{title}
							</h2>
							<div className="mt-4 space-y-4 text-pretty">{body}</div>
						</section>
					))}
				</div>
			</main>
			<Footer />
		</>
	);
}
