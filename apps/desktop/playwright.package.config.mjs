import {defineConfig,devices} from '@playwright/test';import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../../',import.meta.url));
export default defineConfig({testDir:'./e2e-package',timeout:90000,workers:1,use:{baseURL:'http://127.0.0.1:1421',viewport:{width:1280,height:850}},projects:[{name:'webkit-packaged',use:{...devices['Desktop Safari']}}],webServer:{command:'pnpm exec vite preview --config apps/desktop/vite.config.mjs --host 127.0.0.1 --port 1421 --strictPort',cwd:root,url:'http://127.0.0.1:1421',timeout:30000,reuseExistingServer:false}});
