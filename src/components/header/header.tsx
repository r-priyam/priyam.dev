'use client';

import { useEffect, useState } from 'react';

import { ThemeToggle } from '@/components/theme-toggle';

import styles from './header.module.css';

const links = [
	{ id: 'home', label: 'Home' },
	{ id: 'about', label: 'About me' },
	{ id: 'blogs', label: 'Blogs' }
] as const;

interface Props {
	/** The link to mark on a page of its own. On the home page, the mark follows the scroll. */
	current?: (typeof links)[number]['id'];
}

export function Header({ current }: Props) {
	const [active, setActive] = useState(0);
	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		const sections = links.map(({ id }) => document.getElementById(id));
		let timer = 0;
		const markSection = () => {
			setScrolled(scrollY > 24);
			const index = sections.findLastIndex(
				(s) => s && s.getBoundingClientRect().top <= innerHeight / 3
			);
			// On a tall screen the page ends before the last section gets near the top.
			const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
			const next = atEnd ? links.length - 1 : Math.max(index, 0);
			setActive(next);
			return next;
		};
		const followScroll = () => {
			const next = markSection();
			if (current) return;
			clearTimeout(timer);
			// Only once the scroll rests: Safari blocks a page that changes its address too often.
			timer = window.setTimeout(() => {
				// The page can already be gone: a view transition delays this effect's cleanup.
				if (!sections[next]?.isConnected) return;
				const hash = next === 0 ? '' : `#${links[next]?.id}`;
				if (location.hash === hash) return;
				// With any other state, Next.js takes this for a navigation and drops one that is still loading.
				history.replaceState(
					history.state,
					'',
					hash || location.pathname + location.search
				);
			}, 150);
		};
		markSection();
		addEventListener('scroll', followScroll, { passive: true });
		return () => {
			clearTimeout(timer);
			removeEventListener('scroll', followScroll);
		};
	}, [current]);

	const marked = (id: string, i: number) => {
		if (current) return id === current ? 'true' : undefined;
		return i === active ? 'location' : undefined;
	};

	return (
		<>
			<a
				href="#main"
				className="fixed top-4 left-4 z-20 -translate-y-24 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-on-ink focus:translate-y-0"
			>
				Skip to content
			</a>
			<header
				data-scrolled={scrolled || undefined}
				className={`${styles.header} absolute inset-x-0 top-9 z-10 flex items-center justify-between transition-[top,padding] duration-300 motion-reduce:transition-none sm:justify-center sm:px-11 narrow:static narrow:pt-4 roomy:fixed roomy:data-scrolled:top-4.5 ${current ? 'px-3.5' : 'px-5 data-scrolled:px-3.5'}`}
			>
				{/* Plain links: next/link would scroll without moving the Tab position. */}
				<nav aria-label="Main" className="flex flex-wrap">
					{links.map(({ id, label }, i) => (
						<a
							key={id}
							href={current ? `/#${id}` : `#${id}`}
							aria-current={marked(id, i)}
							className={`${styles.link} flex min-h-11 items-center px-2.5 text-sm font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 sm:px-6.5`}
						>
							{label}
						</a>
					))}
				</nav>
				<div className="sm:absolute sm:right-11">
					<ThemeToggle />
				</div>
			</header>
		</>
	);
}
