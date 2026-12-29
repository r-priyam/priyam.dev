'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';

import { dissolve } from './dissolve';

interface Props extends Omit<ComponentPropsWithoutRef<'a'>, 'href'> {
	slug: string;
}

// Shared, because a card has two links to its post.
let leaving: { pushed: boolean; cancel: () => void } | undefined;

function leave(origin: Element, href: string, push: () => void) {
	const listeners = new AbortController();
	const { signal } = listeners;
	const done = () => {
		listeners.abort();
		leaving = undefined;
	};
	const current = {
		pushed: false,
		cancel: () => {
			done();
			removeDust();
			// Makes Next.js drop a post that is still loading. A menu link alone would not.
			if (current.pushed) history.replaceState(null, '', location.href);
		}
	};
	leaving = current;
	const removeDust = dissolve(
		origin,
		() => {
			current.pushed = true;
			push();
		},
		() => location.pathname === href,
		done
	);

	document.addEventListener(
		'click',
		(e) => {
			const link = e.target instanceof Element && e.target.closest('a');
			if (link && link.pathname !== href) current.cancel();
		},
		{ capture: true, signal }
	);
	addEventListener('popstate', current.cancel, { signal });
	// The browser can keep this page and show it again on Back.
	addEventListener('pagehide', current.cancel, { signal });
}

export function PostLink({ slug, children, ...props }: Props) {
	const router = useRouter();
	const link = useRef<HTMLAnchorElement>(null);
	const href = `/blogs/${slug}` as const;

	useEffect(
		() => () => {
			// After our own push the page goes away too, and the dust still has to fade.
			if (!leaving?.pushed) leaving?.cancel();
		},
		[]
	);

	return (
		<Link
			{...props}
			ref={link}
			href={href}
			onNavigate={(e) => {
				if (!link.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
				e.preventDefault();
				if (!leaving) leave(link.current, href, () => router.push(href));
			}}
		>
			{children}
		</Link>
	);
}
