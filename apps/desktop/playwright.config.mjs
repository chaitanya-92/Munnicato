import {defineConfig,devices} from '@playwright/test';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
export default defineConfig({
 testDir:'./e2e',timeout:45000,workers:1,
 use:{baseURL:'http://127.0.0.1:1420',viewport:{width:1280,height:850}},
 projects:[{name:'webkit',use:{...devices['Desktop Safari'],viewport:{width:1280,height:850}}}],
 webServer:{command:'pnpm exec vite --config apps/desktop/vite.config.mjs',cwd:root,url:'http://127.0.0.1:1420',timeout:120000,reuseExistingServer:!process.env.CI}
});
