'use client';

import { useEffect, useRef, useState } from 'react';

import { ThemeToggle } from '@/components/theme-toggle';

import styles from './header.module.css';

const links = [
	{ id: 'home', label: 'Home' },
	{ id: 'about', label: 'About me' }
];

export function Header() {
	const [active, setActive] = useState(0);
	const [scrolled, setScrolled] = useState(false);
	const [ready, setReady] = useState(false);
	const nav = useRef<HTMLElement>(null);
	const pill = useRef<HTMLSpanElement>(null);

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

	useEffect(() => {
		const element = nav.current;
		if (!element) return;
		const observer = new ResizeObserver(() => {
			const link = element.querySelectorAll('a')[active];
			if (!link || !pill.current) return;
			pill.current.style.width = `${link.offsetWidth}px`;
			pill.current.style.transform = `translateX(${link.offsetLeft}px)`;
			requestAnimationFrame(() => setReady(true));
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, [active]);

	return (
		<header
			data-scrolled={scrolled || undefined}
			className={`${styles.header} fixed inset-x-0 top-9 z-10 flex items-center justify-between px-6 transition-[top] duration-300 data-scrolled:top-3 motion-reduce:transition-none sm:justify-center sm:px-11`}
		>
			<nav
				ref={nav}
				aria-label="Main"
				data-ready={ready || undefined}
				className={`${styles.nav} relative flex rounded-full border-[1.5px] border-line bg-chip p-[4.5px] shadow-xs`}
			>
				<span
					ref={pill}
					className={`${styles.pill} absolute left-0 h-11 rounded-full bg-ink`}
					aria-hidden="true"
				/>
				{links.map(({ id, label }, i) => (
					<a
						key={id}
						href={`#${id}`}
						aria-current={i === active ? 'location' : undefined}
						className={`${styles.link} relative flex h-11 items-center rounded-full px-4 text-sm font-medium tracking-[0.06em] whitespace-nowrap uppercase transition-colors duration-300 sm:px-6.5`}
					>
						{label}
					</a>
				))}
			</nav>
			<div className="sm:absolute sm:right-11">
				<ThemeToggle />
			</div>
		</header>
	);
}
