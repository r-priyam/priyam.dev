import { RiArrowDownLine, RiGithubFill, RiLinkedinFill, RiTwitterXFill } from '@remixicon/react';
import { Fragment } from 'react';

import avatar200 from '@/assets/avatar-200.webp';
import avatar400 from '@/assets/avatar-400.webp';
import avatar800 from '@/assets/avatar-800.webp';
import avatar1024 from '@/assets/avatar-1024.webp';
import { Card } from '@/components/card/card';
import { typeHeadline } from '@/lib/headline';
import { site } from '@/lib/site';

import { Header } from './_home/header';
import { StrikeType } from './_home/strike-type';

import styles from './page.module.css';

const greeting = `Hi, I’m ${site.name}`;
const { words: headline, caretEndsAt } = typeHeadline(greeting);

const phrases = ['from scratch', 'that scale', 'that last', 'engineers build on', 'people rely on'];
const secondLine = 'I’m also the engineer you want around when they break.';

const social = [
	{ label: 'LinkedIn', href: site.social.linkedin, Icon: RiLinkedinFill },
	{ label: 'GitHub', href: site.social.github, Icon: RiGithubFill },
	{ label: 'X', href: site.social.x, Icon: RiTwitterXFill }
];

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

export default function Home() {
	return (
		<>
			{/* Wait for the whole hero before the first paint, so its centred content never jumps. */}
			<link rel="expect" href="#home" blocking="render" />
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
			/>
			<a
				href="#main"
				className="fixed top-4 left-4 z-20 -translate-y-24 rounded-full bg-ink px-6 py-3 text-sm font-medium text-on-ink focus:translate-y-0"
			>
				Skip to content
			</a>
			<Header />
			<main id="main" tabIndex={-1} className="outline-none">
				<Card id="home" className={styles.hero}>
					<div className={styles.avatar} data-light>
						<div className={styles.figure}>
							{/* oxlint-disable-next-line nextjs/no-img-element -- a static export cannot resize images */}
							<img
								src={avatar1024.src}
								srcSet={`${avatar200.src} 200w, ${avatar400.src} 400w, ${avatar800.src} 800w`}
								sizes="(min-width: 721px) clamp(155px, 31svh, 405px), 202px"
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
						className={`${styles.actions} ${styles.rise} flex flex-col items-center gap-8 sm:flex-row sm:gap-12`}
					>
						<ul className="flex gap-5 sm:gap-6">
							{social.map(({ label, href, Icon }) => (
								<li key={label}>
									<a
										href={href}
										rel="me"
										aria-label={label}
										title={label}
										className={`${styles.lift} grid size-15 place-items-center rounded-full border-[1.5px] border-line bg-chip`}
									>
										<Icon className="size-7.5" aria-hidden="true" />
									</a>
								</li>
							))}
						</ul>
						<a
							href={mail}
							className={`${styles.cta} ${styles.lift} flex h-15 items-center rounded-full border border-transparent bg-ink px-6 text-sm font-medium tracking-[0.06em] text-on-ink`}
						>
							<span className={styles['cta-text']}>
								<span className="uppercase">Get in touch</span>
								<span className="tracking-normal">{site.email}</span>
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
					className="flex min-h-svh flex-col items-center justify-center px-6 pt-28 pb-20"
				>
					<div className={`${styles.copy} w-(--about-width)`}>
						<h2
							className={`${styles.title} leading-[1.1] font-semibold tracking-[-0.035em] text-balance`}
						>
							Calm in a crisis, unreasonable about dessert.
						</h2>
						<p
							className={`${styles.text} mt-[0.8em] leading-normal font-medium tracking-[-0.01em]`}
						>
							I’m {site.name}, a {site.role} in Bangalore.
						</p>
						<div
							className={`${styles.text} mt-[1.8em] space-y-[1em] leading-normal tracking-[-0.01em] text-ink-soft`}
						>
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
													className="font-medium whitespace-nowrap text-ink underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink"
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
			</main>
		</>
	);
}
