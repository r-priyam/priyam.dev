'use client';

import { RiMoonLine, RiSunLine } from '@remixicon/react';
import { useSyncExternalStore } from 'react';

const systemDark = () => matchMedia('(prefers-color-scheme: dark)');

const isDark = () =>
	(document.documentElement.dataset.theme ?? (systemDark().matches ? 'dark' : 'light')) ===
	'dark';

function subscribe(onChange: () => void) {
	const query = systemDark();
	const observer = new MutationObserver(onChange);
	query.addEventListener('change', onChange);
	observer.observe(document.documentElement, { attributeFilter: ['data-theme'] });
	return () => {
		query.removeEventListener('change', onChange);
		observer.disconnect();
	};
}

let latest: ViewTransition | undefined;

function switchTheme() {
	const root = document.documentElement;
	const theme = isDark() ? 'light' : 'dark';
	// Going back to the system's own theme drops the choice, so the site follows the system again.
	const followSystem = systemDark().matches === (theme === 'dark');
	const apply = () => {
		if (followSystem) delete root.dataset.theme;
		else root.dataset.theme = theme;
	};

	try {
		if (followSystem) localStorage.removeItem('theme');
		else localStorage.setItem('theme', theme);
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
	const dark = useSyncExternalStore(subscribe, isDark, () => false);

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
