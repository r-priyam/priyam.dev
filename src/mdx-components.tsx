import type { MDXComponents } from 'mdx/types';

const components: MDXComponents = {
	a: ({ children, ...props }) => (
		<a {...props} className="link">
			{children}
		</a>
	)
};

export const useMDXComponents = () => components;
