'use client';

import { useEffect, useRef, useState } from 'react';

import { blowAway } from './dust';

import styles from './dust-type.module.css';

// The phrases and the headline shimmer never end. Motion over five seconds needs a way to stop it: keep
// Escape and click working.
const HOLD_MS = 2000;
// Shorter than the dust itself, so the next phrase starts while the last specks drift off.
const DUST_MS = 1600;
const TYPE_MS = 65;
const TYPE_JITTER_MS = 25;

interface Props {
	phrases: string[];
	delay?: number;
}

interface Frame {
	text: string;
	dust?: boolean;
	caret?: boolean;
	ms: number;
}

function* play(phrases: string[]): Generator<Frame, never> {
	yield { text: phrases[0] ?? '', caret: true, ms: HOLD_MS };

	for (let i = 1; ; i++) {
		const next = phrases[i % phrases.length] ?? '';

		yield { text: '', dust: true, ms: DUST_MS };

		for (let n = 1; n <= next.length; n++) {
			const typing = TYPE_MS + (Math.random() * 2 - 1) * TYPE_JITTER_MS;
			yield { text: next.slice(0, n), caret: true, ms: n === next.length ? HOLD_MS : typing };
		}
	}
}

/**
 * Hidden from screen readers, so put a static version of the sentence next to it.
 */
export function DustType({ phrases, delay = 0 }: Props) {
	// Null while the animation is not running. The CSS then picks what shows: the first phrase if it is
	// about to start, otherwise the last.
	const [frame, setFrame] = useState<Frame | null>(null);
	const root = useRef<HTMLSpanElement>(null);
	const phrase = useRef<HTMLSpanElement>(null);
	const canvas = useRef<HTMLCanvasElement>(null);
	// A string, so a parent that passes a new array on each render does not restart the animation.
	const key = phrases.join('\n');

	useEffect(() => {
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
		const element = root.current;
		const hero = element?.closest('section');
		const page = document.documentElement;
		// Still set after a visit to a post and back.
		if ('still' in page.dataset || !element || !hero) return;
		// Without this, turning reduced motion off later would start a shimmer that nothing can stop.
		if (reducedMotion.matches) {
			page.dataset.still = '';
			return;
		}

		const frames = play(key.split('\n'));
		const listeners = new AbortController();
		const { signal } = listeners;
		let timer = 0;
		let remaining = delay;
		let startedAt = 0;
		let running = false;
		let onScreen = true;
		let dusting = false;
		let clearDust = () => {};

		function start() {
			startedAt = performance.now();
			timer = window.setTimeout(advance, remaining);
		}

		function advance() {
			const { value } = frames.next();
			if (value.dust && phrase.current && canvas.current) {
				clearDust();
				clearDust = blowAway(phrase.current, canvas.current);
			}
			dusting = value.dust ?? false;
			setFrame(value);
			remaining = value.ms;
			start();
		}

		function update() {
			const shouldRun = onScreen && !document.hidden;
			if (shouldRun === running) return;
			running = shouldRun;
			if (running) {
				start();
			} else {
				clearTimeout(timer);
				remaining = Math.max(remaining - (performance.now() - startedAt), 0);
				// The dust cannot pause, so waiting for it later would show an empty line.
				if (dusting) {
					clearDust();
					remaining = 0;
				}
			}
		}

		const observer = new IntersectionObserver(([entry]) => {
			onScreen = entry?.isIntersecting ?? true;
			hero.toggleAttribute('data-away', !onScreen);
			update();
		});

		function stop() {
			clearTimeout(timer);
			observer.disconnect();
			hero?.removeAttribute('data-away');
			listeners.abort();
			clearDust();
			setFrame(null);
		}

		function finish() {
			page.dataset.still = '';
			stop();
		}

		observer.observe(hero);
		document.addEventListener('visibilitychange', update, { signal });
		document.addEventListener('keydown', (e) => e.key === 'Escape' && finish(), { signal });
		element.addEventListener('click', finish, { signal });
		reducedMotion.addEventListener('change', finish, { signal });
		update();
		return stop;
	}, [key, delay]);

	return (
		<span ref={root} className={styles['dust-type']} aria-hidden="true">
			<span className={styles.sizer} data-text={phrases.at(-1)} />
			<span className={styles.live}>
				<span ref={phrase} className={styles.phrase}>
					{frame ? (
						frame.text
					) : (
						<span className={styles.idle} data-first={phrases[0]}>
							<span>{phrases.at(-1)}</span>
						</span>
					)}
				</span>
				{!frame?.dust && (
					<span className={styles.caret} data-visible={frame?.caret || undefined} />
				)}
			</span>
			<canvas ref={canvas} className={styles.dust} />
		</span>
	);
}
