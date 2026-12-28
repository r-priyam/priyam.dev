import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	output: 'export',
	typedRoutes: true
};

const withMDX = createMDX({
	options: { remarkPlugins: ['remark-frontmatter', 'remark-mdx-frontmatter'] }
});

export default withMDX(nextConfig);
