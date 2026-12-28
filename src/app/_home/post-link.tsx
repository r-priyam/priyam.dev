'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRef, type ComponentPropsWithoutRef } from 'react';

import { dissolve } from './dissolve';

interface Props extends Omit<ComponentPropsWithoutRef<'a'>, 'href'> {
	slug: string;
}

export function PostLink({ slug, children, ...props }: Props) {
	const router = useRouter();
	const link = useRef<HTMLAnchorElement>(null);
	const leaving = useRef(false);
	const href = `/blogs/${slug}` as const;

	return (
		<Link
			{...props}
			ref={link}
			href={href}
			onNavigate={(e) => {
				if (!link.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
				e.preventDefault();
				if (leaving.current) return;
				leaving.current = true;
				dissolve(
					link.current,
					() => {
						leaving.current = false;
						router.push(href);
					},
					() => location.pathname === href
				);
			}}
		>
			{children}
		</Link>
	);
}
