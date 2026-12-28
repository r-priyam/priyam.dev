'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

import styles from './card.module.css';

/**
 * A full-screen rounded card with the dot grid. The light rests on the child marked `data-light`.
 * Clips with `overflow: clip`, because `hidden` would stop scroll-driven animations inside it.
 */
export function Card({ className = '', children, ...props }: ComponentPropsWithoutRef<'section'>) {
	const ref = useRef<HTMLElement>(null);

	useEffect(() => {
		const card = ref.current;
		if (!card) return;

		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
		const anchor = card.querySelector<HTMLElement>('[data-light]') ?? card;
		const rest = () => {
			const box = card.getBoundingClientRect();
			const mark = anchor.getBoundingClientRect();
			return {
				x: mark.left - box.left + mark.width / 2,
				y: mark.top - box.top + mark.height / 2
			};
		};
		let target = rest();
		const current = rest();
		let frame = 0;

		const follow = () => {
			const step = reducedMotion.matches ? 1 : 0.12;
			current.x += (target.x - current.x) * step;
			current.y += (target.y - current.y) * step;
			card.style.setProperty('--mx', `${current.x.toFixed(1)}px`);
			card.style.setProperty('--my', `${current.y.toFixed(1)}px`);
			const distance = Math.abs(target.x - current.x) + Math.abs(target.y - current.y);
			frame = distance > 0.3 ? requestAnimationFrame(follow) : 0;
		};
		const moveTo = (point: { x: number; y: number }) => {
			target = point;
			frame ||= requestAnimationFrame(follow);
		};

		// Also runs once when it starts observing, which places the light on load.
		const observer = new ResizeObserver(() => {
			target = rest();
			Object.assign(current, target);
			cancelAnimationFrame(frame);
			follow();
		});
		observer.observe(card);

		const listeners = new AbortController();
		if (matchMedia('(hover: hover)').matches) {
			const { signal } = listeners;
			card.addEventListener(
				'pointermove',
				(e) => {
					const box = card.getBoundingClientRect();
					moveTo({ x: e.clientX - box.left, y: e.clientY - box.top });
				},
				{ signal }
			);
			card.addEventListener('pointerleave', () => moveTo(rest()), { signal });
		}

		return () => {
			observer.disconnect();
			listeners.abort();
			cancelAnimationFrame(frame);
		};
	}, []);

	return (
		<section
			{...props}
			ref={ref}
			className={`${styles.card} relative isolate m-4 flex scroll-mt-4 flex-col items-center justify-center overflow-clip rounded-[2.5rem] border border-line bg-surface px-6 text-center ${className}`}
		>
			{children}
		</section>
	);
}
