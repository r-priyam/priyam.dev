'use client';

import { useEffect, useRef, useState } from 'react';

import styles from './strike-type.module.css';

// Five phrases play in about eleven seconds. Motion over five seconds needs a way to stop it: keep
// Escape and click working.
const HOLD_MS = 900;
const STRIKE_MS = 400;
const STRIKE_HOLD_MS = 250;
const DELETE_MS = 30;
const TYPE_MS = 65;
const TYPE_JITTER_MS = 25;
const CARET_LINGER_MS = 2000;

interface Props {
	phrases: string[];
	suffix?: string;
	delay?: number;
}

interface Frame {
	text: string;
	struck?: boolean;
	caret?: boolean;
	ms: number;
}

function* play(phrases: string[]): Generator<Frame, void> {
	let current = phrases[0] ?? '';
	yield { text: current, caret: true, ms: HOLD_MS };

	for (const [i, next] of phrases.entries()) {
		if (i === 0) continue;

		yield { text: current, struck: true, caret: true, ms: STRIKE_MS + STRIKE_HOLD_MS };
		for (let n = current.length - 1; n >= 0; n--) {
			yield { text: current.slice(0, n), struck: true, caret: true, ms: DELETE_MS };
		}

		const rest = i === phrases.length - 1 ? CARET_LINGER_MS : HOLD_MS;
		for (let n = 1; n <= next.length; n++) {
			const typing = TYPE_MS + (Math.random() * 2 - 1) * TYPE_JITTER_MS;
			yield { text: next.slice(0, n), caret: true, ms: n === next.length ? rest : typing };
		}
		current = next;
	}

	yield { text: current, ms: 0 };
}

/**
 * Strikes out each phrase and types the next. Decorative: it is hidden from screen readers, so put a
 * static version of the sentence next to it. Escape, or a click on the phrase, skips to the end.
 */
export function StrikeType({ phrases, suffix = '', delay = 0 }: Props) {
	// Null until the animation starts. The CSS then picks what shows: the last phrase without
	// JavaScript or with reduced motion, otherwise the first.
	const [frame, setFrame] = useState<Frame | null>(null);
	const root = useRef<HTMLSpanElement>(null);
	// A string, so a parent that passes a new array on each render does not restart the animation.
	const key = phrases.join('\n');

	useEffect(() => {
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
		const element = root.current;
		if (reducedMotion.matches || !element) return;

		const list = key.split('\n');
		const frames = play(list);
		const listeners = new AbortController();
		const { signal } = listeners;
		let timer = 0;
		let remaining = delay;
		let startedAt = 0;
		let running = false;
		let onScreen = true;

		function start() {
			startedAt = performance.now();
			timer = window.setTimeout(advance, remaining);
		}

		function advance() {
			const { done, value } = frames.next();
			if (done) {
				stop();
				return;
			}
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
			}
		}

		const observer = new IntersectionObserver(([entry]) => {
			onScreen = entry?.isIntersecting ?? true;
			update();
		});

		function stop() {
			clearTimeout(timer);
			observer.disconnect();
			listeners.abort();
		}

		function finish() {
			stop();
			setFrame({ text: list.at(-1) ?? '', ms: 0 });
		}

		observer.observe(element);
		document.addEventListener('visibilitychange', update, { signal });
		document.addEventListener('keydown', (e) => e.key === 'Escape' && finish(), { signal });
		element.addEventListener('click', finish, { signal });
		reducedMotion.addEventListener('change', finish, { signal });
		update();
		return stop;
	}, [key, delay]);

	return (
		<span ref={root} className={styles['strike-type']} aria-hidden="true">
			<span className={styles.sizer} data-text={`${phrases.at(-1)}${suffix}`} />
			<span className={styles.live}>
				<span
					className={styles.phrase}
					data-struck={frame?.struck || undefined}
					style={{ '--strike': `${STRIKE_MS}ms` }}
				>
					{frame ? (
						frame.text
					) : (
						<span className={styles.idle} data-first={phrases[0]}>
							<span>{phrases.at(-1)}</span>
						</span>
					)}
				</span>
				{suffix}
				<span className={styles.caret} data-visible={frame?.caret || undefined} />
			</span>
		</span>
	);
}
