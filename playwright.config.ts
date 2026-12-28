import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
	testDir: './tests',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	// The default uses half the cores, which is one on GitHub's runner.
	workers: process.env.CI ? '100%' : undefined,
	use: { baseURL: 'http://localhost:3100' },
	projects: [
		{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
		{ name: 'phone', use: { ...devices['iPhone 15'] } }
	],
	webServer: {
		command: 'pnpm preview --port 3100',
		url: 'http://localhost:3100',
		reuseExistingServer: false
	}
});
