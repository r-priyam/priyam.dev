import { bindings, defineConfig } from 'cf/config';

export default defineConfig(({ isPreview }) => ({
	worker: {
		name: 'priyam-dev',
		compatibilityDate: '2026-12-01',
		entrypoint: './index.ts',
		domains: ['priyam.dev'],
		// Listing a domain turns this off, and previews need it.
		workersDev: true,
		observability: { enabled: false },
		assets: { notFoundHandling: '404-page', runWorkerFirst: ['/api/*'] },
		env: {
			ASSETS: bindings.assets(),
			DB:
				!isPreview &&
				bindings.d1({ name: 'priyam_dev', id: '19595c6b-aeed-4a25-9d6f-5ba0e19a07d0' })
		}
	}
}));
