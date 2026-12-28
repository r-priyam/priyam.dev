import type { StaticImageData } from 'next/image';

export const srcSet = (...sizes: (StaticImageData | undefined)[]) =>
	sizes
		.filter((size) => size !== undefined)
		.map(({ src, width }) => `${src} ${width}w`)
		.join(', ');
