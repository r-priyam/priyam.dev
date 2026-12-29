import { GoogleAnalytics } from '@next/third-parties/google';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';

import { site } from '@/lib/site';

import './globals.css';

export const metadata: Metadata = {
	metadataBase: new URL(site.url),
	title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
	description: site.description,
	authors: { name: site.name, url: site.url },
	alternates: {
		canonical: './',
		types: { 'application/rss+xml': [{ url: '/rss.xml', title: site.name }] }
	},
	icons: { icon: '/favicon.svg', apple: '/apple-touch-icon.png' },
	openGraph: {
		type: 'website',
		siteName: site.name,
		url: './',
		images: { url: '/og.png', width: 1200, height: 630, alt: `${site.name} — ${site.role}` }
	},
	twitter: { card: 'summary_large_image' }
};

// Keep the two colours the same as --page in globals.css. React would add a second theme-color tag next to
// one that changed before it started, so the script makes the tag itself.
const themeScript = `{
	const root = document.documentElement;
	try {
		if (localStorage.getItem('theme') === 'light') root.dataset.theme = 'light';
	} catch {}
	const bar = document.createElement('meta');
	bar.name = 'theme-color';
	const paint = () => {
		bar.content = root.dataset.theme === 'light' ? '#ffffff' : '#0d0d0c';
	};
	paint();
	document.head.append(bar);
	new MutationObserver(paint).observe(root, { attributeFilter: ['data-theme'] });
}`;

// Cloudflare sets this branch name, so local runs, tests and previews are not counted.
const isLiveBuild = process.env.WORKERS_CI_BRANCH === 'main';

export default function RootLayout({ children }: LayoutProps<'/'>) {
	return (
		// The theme script changes this element before React starts.
		<html
			lang="en"
			className={GeistSans.variable}
			data-scroll-behavior="smooth"
			suppressHydrationWarning
		>
			<head>
				<script dangerouslySetInnerHTML={{ __html: themeScript }} />
			</head>
			<body>
				{children}
				{isLiveBuild && <GoogleAnalytics gaId={site.analyticsId} />}
			</body>
		</html>
	);
}
