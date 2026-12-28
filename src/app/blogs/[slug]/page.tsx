import type { Metadata, ResolvingMetadata } from 'next';
import localFont from 'next/font/local';
import { ViewTransition } from 'react';

import avatar132 from '@/assets/avatar-132.webp';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header/header';
import { getPost, getPosts } from '@/lib/posts';
import { site } from '@/lib/site';
import { srcSet } from '@/lib/src-set';

import styles from './page.module.css';

// The Geist package ships real italics but does not load them, and browsers would only slant the text.
const italic = localFont({
	src: '../../../../node_modules/geist/dist/fonts/geist-sans/Geist-Italic.woff2',
	variable: '--font-geist-italic',
	style: 'italic',
	weight: '400',
	// The home page shares this CSS file, and would preload a font it never shows.
	preload: false
});

export const dynamicParams = false;

export async function generateStaticParams() {
	return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata(
	{ params }: PageProps<'/blogs/[slug]'>,
	parent: ResolvingMetadata
): Promise<Metadata> {
	const { title, description, date, share, heroAlt } = await getPost((await params).slug);
	const { openGraph } = await parent;
	return {
		title,
		description,
		openGraph: {
			type: 'article',
			siteName: site.name,
			url: './',
			images: share
				? { url: share.src, width: share.width, height: share.height, alt: heroAlt }
				: openGraph?.images,
			publishedTime: date,
			authors: site.url
		}
	};
}

export default async function BlogPost({ params }: PageProps<'/blogs/[slug]'>) {
	const post = await getPost((await params).slug);
	const { slug, title, description, date, published, minutes, Body } = post;
	const { series, part, parts, hero, heroMedium, heroSmall, heroAlt, share } = post;

	const structuredData = {
		'@context': 'https://schema.org',
		'@type': 'BlogPosting',
		'headline': title,
		description,
		'datePublished': date,
		'image': share && `${site.url}${share.src}`,
		'url': `${site.url}/blogs/${slug}`,
		'author': { '@type': 'Person', 'name': site.name, 'url': site.url }
	};

	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>
			<Header current="blogs" />
			<main
				id="main"
				tabIndex={-1}
				className="flex justify-center px-6 pt-30 pb-20 outline-none sm:pt-36 narrow:pt-8"
			>
				<article className="w-(--content-width)">
					{/* Keep this name the same as on the home page card, or the title stops animating. */}
					<ViewTransition name={`post-${slug}`} share="post-title" default="none">
						<h1 className="heading">{title}</h1>
					</ViewTransition>
					<div className="mt-6 flex items-center gap-3 text-sm text-ink-soft">
						<span className={styles.photo}>
							<img src={avatar132.src} alt="" width={132} height={132} />
						</span>
						<div>
							<p>
								{/* oxlint-disable-next-line next/no-html-link-for-pages -- next/link would not move the Tab position */}
								<a href="/#about" className="link">
									{site.name}
								</a>{' '}
								· <time dateTime={date}>{published}</time> · {minutes} min read
							</p>
							{series && (
								<p>
									{series} · Part {part} of {parts}
								</p>
							)}
						</div>
					</div>
					{hero && (
						<img
							src={hero.src}
							srcSet={srcSet(heroSmall, heroMedium, hero)}
							sizes="(min-width: 648px) 600px, calc(100vw - 3rem)"
							alt={heroAlt}
							width={hero.width}
							height={hero.height}
							fetchPriority="high"
							className="mt-8 rounded-[1.25rem]"
						/>
					)}
					<div
						className={`${italic.variable} ${styles.prose} text-copy leading-[1.6] text-ink-soft`}
					>
						<Body />
					</div>
					<p className="mt-10 text-copy leading-[1.6] text-ink-soft">
						Got a tricky problem, or just want to talk shop?{' '}
						<a href={`mailto:${site.email}`} className="link">
							Say hi
						</a>
						.
					</p>
				</article>
			</main>
			<Footer />
		</>
	);
}
