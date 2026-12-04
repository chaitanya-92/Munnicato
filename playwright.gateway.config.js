import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
 testDir:'./tests/gateway',timeout:30000,retries:0,
 use:{...devices['Desktop Chrome'],baseURL:'http://localhost:4173'},
 webServer:[
  {command:'pnpm exec vite preview --config apps/games/vite.config.mjs',url:'http://127.0.0.1:4174/games/playground',reuseExistingServer:false,timeout:30000},
  {command:'pnpm exec vite preview --config apps/core-web/vite.config.mjs',url:'http://localhost:4173/',reuseExistingServer:false,timeout:30000}
 ],
 reporter:'list',outputDir:'test-results/gateway-pilot'
});
