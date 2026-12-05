import {defineConfig,devices} from '@playwright/test';
const preview=(app,port,path,all=false)=>({command:'pnpm exec vite preview --config apps/'+app+'/vite.config.mjs',url:'http://127.0.0.1:'+port+path,env:all?{MFE_ALL_DOMAINS:'1'}:{},reuseExistingServer:false,timeout:60000,stdout:'pipe',stderr:'pipe'});
export default defineConfig({
 testDir:'./tests/all-domains',timeout:40000,retries:0,use:{...devices['Desktop Chrome'],baseURL:'http://localhost:4180'},
 webServer:[preview('core-web',4180,'/',true),preview('games',4181,'/games/playground',true),preview('learning',4176,'/learn/'),preview('assessments',4177,'/assessments/'),preview('studio',4178,'/studio/'),preview('administration',4175,'/admin/')],
 reporter:'list',outputDir:'test-results/all-domains'
});
