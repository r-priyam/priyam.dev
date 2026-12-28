import { RiArrowDownLine, RiMailLine } from '@remixicon/react';
import Link from 'next/link';
import { Fragment } from 'react';

import avatar200 from '@/assets/avatar-200.webp';
import avatar400 from '@/assets/avatar-400.webp';
import avatar800 from '@/assets/avatar-800.webp';
import avatar1024 from '@/assets/avatar-1024.webp';
import { Card } from '@/components/card/card';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header/header';
import { SocialLinks } from '@/components/social-links';
import { typeHeadline } from '@/lib/headline';
import { getPosts } from '@/lib/posts';
import { site } from '@/lib/site';
import { srcSet } from '@/lib/src-set';

import { StrikeType } from './_home/strike-type';

import styles from './page.module.css';

const greeting = `Hi, I’m ${site.name}`;
const { words: headline, caretEndsAt } = typeHeadline(greeting);

const phrases = ['from scratch', 'that scale', 'that last', 'engineers build on', 'people rely on'];
const secondLine = 'I’m also the engineer you want around when they break.';

const mail = `mailto:${site.email}`;

const structuredData = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'name': site.name,
			'alternateName': new URL(site.url).host,
			'url': site.url
		},
		{
			'@type': 'ProfilePage',
			'url': site.url,
			'mainEntity': {
				'@type': 'Person',
				'name': site.name,
				'jobTitle': site.role,
				'worksFor': { '@type': 'Organization', ...site.employer },
				'description': site.description,
				'image': `${site.url}${avatar1024.src}`,
				'url': site.url,
				'sameAs': Object.values(site.social)
			}
		}
	]
};

type Part = string | { text: string; href?: string };

// Plain strings are soft; objects are picked out in the main text colour.
const about: Part[][] = [
	[
		'I currently work at ',
		{ text: site.employer.name, href: site.employer.url },
		' (formerly ',
		{ text: 'SteelEye', href: 'https://www.steel-eye.com/' },
		'), where I do ',
		{ text: 'platform engineering' },
		': building the foundations other engineers rely on.'
	],
	[
		'Give me a tricky problem and I’m happy. Give me a tricky problem and good people to solve it with, and I’m even happier. I love ',
		{ text: 'building things from scratch' },
		', and I ask “but why?” more than is strictly necessary.'
	],
	[
		{ text: 'I don’t panic, I don’t give up easily,' },
		' and I’ll happily talk about systems for far\u00A0too\u00A0long.'
	],
	[
		'Away from the keyboard, I’m usually at the gym or out cycling. A surprising number of bugs get solved there.'
	],
	[
		'Got a tricky problem, or just want to talk shop? ',
		{ text: 'Say hi', href: mail },
		'. You bring the problem and the dessert, and I’ll help you finish both.'
	]
];

// A link stays whole, so its underline has no seams. A no-break space after a one-letter word keeps
// it from hanging at the end of a line.
const wordsIn = (part: Part) => {
	if (typeof part !== 'string' && part.href) return [part.text];
	const text = typeof part === 'string' ? part : part.text;
	return text.replace(/(?<=\b[AIa]) /g, '\u00A0').split(/( +)/);
};
const wordCount = about.flat().flatMap(wordsIn).length;

let wordIndex = 0;
const paragraphs = about.map((parts) =>
	parts.map((part) => ({
		href: typeof part === 'string' ? undefined : part.href,
		strong: typeof part !== 'string',
		words: wordsIn(part).map((word) => ({ word, place: (wordIndex++ / wordCount).toFixed(3) }))
	}))
);

export default async function Home() {
	const posts = await getPosts();

	return (
		<>
			{/* Wait for the whole hero before the first paint, so its centred content never jumps. */}
			<link rel="expect" href="#home" blocking="render" />
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>
			<Header />
			<main id="main" tabIndex={-1} className="outline-none">
				<Card id="home" className={styles.hero}>
					<div className={styles.avatar} data-light>
						<div className={styles.figure}>
							<img
								src={avatar1024.src}
								srcSet={`${avatar200.src} 200w, ${avatar400.src} 400w, ${avatar800.src} 800w`}
								sizes="(min-width: 721px) clamp(155px, 25svh, 237px), 219px"
								alt={`Illustrated portrait of ${site.name}`}
								width={1024}
								height={1024}
								fetchPriority="high"
								decoding="sync"
							/>
						</div>
					</div>

					<h1
						className={`${styles.headline} font-semibold tracking-[-0.035em] text-balance`}
						aria-label={greeting}
					>
						{headline.map((word, w) => (
							<Fragment key={word[0]?.at}>
								{w > 0 && ' '}
								<span className="inline-block" aria-hidden="true">
									{word.map(({ char, at, caret, waveAt }) => (
										<span
											key={at}
											className={styles.ch}
											style={{
												'--at': `${at}ms`,
												'--caret': `${caret}ms`,
												'--wave-at': `${waveAt}ms`
											}}
										>
											{char}
										</span>
									))}
								</span>
							</Fragment>
						))}
					</h1>

					<p className={`${styles.lede} ${styles.rise} text-balance text-ink-soft`}>
						<span className="sr-only">
							I build things {phrases.at(-1)}. {secondLine}
						</span>
						<span aria-hidden="true">
							<span className={styles['line-1']}>
								I build things{' '}
								<StrikeType phrases={phrases} suffix="." delay={caretEndsAt} />
							</span>
							<span className="block">{secondLine}</span>
						</span>
					</p>

					<div
						className={`${styles.actions} ${styles.rise} flex flex-col items-center gap-8 sm:flex-row sm:gap-10`}
					>
						<SocialLinks
							className="justify-center gap-4"
							linkClassName={`${styles.lift} size-12 border-[1.5px] border-line bg-chip`}
						/>
						<a href={mail} className={`${styles.cta} ${styles.lift} button gap-2.5`}>
							<RiMailLine className="size-5 narrow:hidden" aria-hidden="true" />
							<span className={styles['cta-text']}>
								<span>Get in touch</span>
								<span className="tracking-normal normal-case">{site.email}</span>
							</span>
						</a>
					</div>

					<a
						href="#about"
						aria-label="Scroll to About me"
						className={`${styles.more} ${styles.rise} absolute bottom-2 size-11 place-items-center rounded-full text-ink-soft transition-colors hover:text-ink`}
					>
						<RiArrowDownLine className="size-6" aria-hidden="true" />
					</a>
				</Card>

				<section
					id="about"
					aria-label="About me"
					className="flex scroll-mt-[calc(var(--bar)*-1)] flex-col items-center px-6 pt-28"
				>
					<div className={`${styles.copy} w-(--content-width)`}>
						<h2 className="heading">Calm in a crisis, unreasonable about dessert.</h2>
						<p className="mt-[0.8em] text-copy leading-[1.6] font-medium">
							I’m {site.name}, a {site.role} in Bangalore.
						</p>
						<div className="mt-[1.8em] space-y-[1.25em] text-copy leading-[1.6] text-ink-soft">
							{paragraphs.map((parts) => (
								<p key={parts[0]?.words[0]?.place} className="text-pretty">
									{parts.map(({ href, strong, words }) => {
										const key = words[0]?.place;
										const text = words.map(({ word, place }) => (
											<span
												key={place}
												className={styles.word}
												style={{ '--p': place }}
											>
												{word}
											</span>
										));
										if (href) {
											return (
												<a
													key={key}
													href={href}
													className="link whitespace-nowrap"
												>
													{text}
												</a>
											);
										}
										return (
											<span
												key={key}
												className={
													strong ? 'font-medium text-ink' : undefined
												}
											>
												{text}
											</span>
										);
									})}
								</p>
							))}
						</div>
					</div>
				</section>

				<section
					id="blogs"
					aria-labelledby="blogs-title"
					className="flex scroll-mt-[calc(var(--bar)*-1)] flex-col items-center px-6 pt-28 pb-20"
				>
					<h2 id="blogs-title" className="w-(--content-width) heading">
						My blogs
					</h2>
					<div className="mt-8 flex w-(--content-width) flex-wrap gap-4">
						{posts.map(
							({
								slug,
								title,
								description,
								cover,
								coverSmall,
								month,
								minutes,
								series,
								part,
								parts = 0
							}) => (
								<article
									key={slug}
									className={`${styles.lift} flex w-full flex-col rounded-[2rem] border border-line bg-surface p-3 sm:not-only:w-[calc(50%-0.5rem)]`}
								>
									<div className={styles.cover}>
										{cover && (
											<img
												src={cover.src}
												srcSet={srcSet(coverSmall, cover)}
												sizes="(min-width: 648px) 574px, calc(100vw - 4.625rem)"
												alt=""
												width={cover.width}
												height={cover.height}
												loading="lazy"
											/>
										)}
									</div>
									<div className="flex grow flex-col items-start px-2 pt-5 pb-2">
										{part && (
											<div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-soft">
												<p>
													{series} · Part {part} of {parts}
												</p>
												<span aria-hidden="true" className="flex gap-1">
													{Array.from({ length: parts }, (_, i) => (
														<span
															key={i}
															className={`h-1 w-5 rounded-full ${i < part ? 'bg-accent' : 'bg-line'}`}
														/>
													))}
												</span>
											</div>
										)}
										<h3 className="text-lg leading-tight font-semibold tracking-[-0.02em] text-balance">
											<Link
												href={`/blogs/${slug}`}
												className={styles['post-link']}
											>
												{title}
											</Link>
										</h3>
										<p className="mt-3 text-sm leading-[1.6] text-pretty text-ink-soft">
											{description}
										</p>
										<p className="mt-3 mb-6 text-sm text-ink-soft">
											{month} · {minutes} min read
										</p>
										{/* A second link to the post, for the pointer only. */}
										<Link
											href={`/blogs/${slug}`}
											aria-hidden="true"
											tabIndex={-1}
											className={`${styles.lift} z-2 mt-auto button`}
										>
											Read blog
										</Link>
									</div>
								</article>
							)
						)}
					</div>
				</section>
			</main>
			<Footer />
		</>
	);
}
