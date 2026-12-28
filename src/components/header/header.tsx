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
		const onScroll = () => {
			setScrolled(scrollY > 24);
			const index = sections.findLastIndex(
				(s) => s && s.getBoundingClientRect().top <= innerHeight / 2
			);
			setActive(Math.max(index, 0));
		};
		onScroll();
		addEventListener('scroll', onScroll, { passive: true });
		return () => removeEventListener('scroll', onScroll);
	}, []);

	const marked = (id: string, i: number) => {
		if (current) return id === current ? 'true' : undefined;
		return i === active ? 'location' : undefined;
	};

	return (
		<>
			<a
				href="#main"
				className="fixed top-4 left-4 z-20 -translate-y-24 rounded-full bg-ink px-6 py-3 text-sm font-medium text-on-ink focus:translate-y-0"
			>
				Skip to content
			</a>
			<header
				data-scrolled={scrolled || undefined}
				className={`${styles.header} fixed inset-x-0 top-9 z-10 flex items-center justify-between px-5 transition-[top] duration-300 data-scrolled:top-4.5 motion-reduce:transition-none sm:justify-center sm:px-11`}
			>
				{/* Plain links: next/link would scroll without moving the Tab position. */}
				<nav aria-label="Main" className="flex flex-wrap">
					{links.map(({ id, label }, i) => (
						<a
							key={id}
							href={current ? `/#${id}` : `#${id}`}
							aria-current={marked(id, i)}
							className={`${styles.link} flex h-11 items-center px-2.5 text-sm font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 sm:px-6.5`}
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
