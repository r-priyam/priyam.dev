'use client';

import { RiMoonLine, RiSunLine } from '@remixicon/react';
import { useSyncExternalStore } from 'react';

const isDark = () => document.documentElement.dataset.theme !== 'light';

function subscribe(onChange: () => void) {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
	return () => observer.disconnect();
}

let latest: ViewTransition | undefined;

function switchTheme() {
	const root = document.documentElement;
	const toLight = isDark();
	const apply = () => {
		if (toLight) root.dataset.theme = 'light';
		else delete root.dataset.theme;
	};

	try {
		if (toLight) localStorage.setItem('theme', 'light');
		else localStorage.removeItem('theme');
	} catch {
		// Storage is blocked: the choice lasts until the page is closed.
	}

	if (
		!('startViewTransition' in document) ||
		matchMedia('(prefers-reduced-motion: reduce)').matches
	) {
		apply();
		return;
	}
	root.classList.add('theme-switching');
	const transition = document.startViewTransition(apply);
	latest = transition;
	// A second click ends the first fade early, while its own is still running.
	void transition.finished.finally(() => {
		if (latest === transition) root.classList.remove('theme-switching');
	});
}

export function ThemeToggle() {
	const dark = useSyncExternalStore(subscribe, isDark, () => true);

	return (
		<button
			type="button"
			title="Dark mode"
			aria-pressed={dark}
			onClick={switchTheme}
			className="grid size-11 cursor-pointer place-items-center rounded-full transition-transform duration-300 hover:-rotate-18 motion-reduce:transition-none"
		>
			{/* CSS picks the icon, so the right one shows before React starts. */}
			<RiMoonLine className="size-6 dark:hidden" aria-hidden="true" />
			<RiSunLine className="hidden size-6 dark:block" aria-hidden="true" />
		</button>
	);
}
