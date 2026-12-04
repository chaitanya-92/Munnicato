import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/pilot',timeout:30000,retries:0,
 use:{...devices['Desktop Chrome'],baseURL:'http://127.0.0.1:4174'},
 webServer:{command:'pnpm exec vite preview --config apps/games/vite.config.mjs',url:'http://127.0.0.1:4174/games/playground',reuseExistingServer:false,timeout:30000},
 reporter:'list',outputDir:'test-results/games-pilot'
});
