import path from 'node:path';

import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
	output: 'export',
	typedRoutes: true
};

const withMDX = createMDX({
	options: {
		remarkPlugins: [
			'remark-frontmatter',
			'remark-mdx-frontmatter',
			// Next.js would look for a relative path next to each post.
			path.resolve('src/lib/curl-apostrophes.mjs')
		]
	}
});

export default withMDX(nextConfig);
