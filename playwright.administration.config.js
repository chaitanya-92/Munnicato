import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/administration-pilot',timeout:30000,retries:0,
 use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:4175'},
 webServer:{command:'pnpm exec vite preview --config apps/administration/vite.config.mjs',url:'http://127.0.0.1:4175/admin',reuseExistingServer:false,timeout:30000},
 reporter:'list',outputDir:'test-results/administration-pilot'
});
