import type { StaticImageData } from 'next/image';

/** The `srcset` for copies of one picture. Skips the sizes a post does not have. */
export const srcSet = (...sizes: (StaticImageData | undefined)[]) =>
	sizes
		.filter((size) => size !== undefined)
		.map(({ src, width }) => `${src} ${width}w`)
		.join(', ');
