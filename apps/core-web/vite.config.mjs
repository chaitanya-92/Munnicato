import {mergeConfig,defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import legacy from '../../vite.config.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
const all=process.env.MFE_ALL_DOMAINS==='1';
const coreViews=new Set(['views/LandingPage.jsx','views/OverviewView.jsx','views/GrowthJournalView.jsx','views/InsightsView.jsx','views/SettingsView.jsx','views/FeedbackView.jsx']);
function coreBoundary(){return {name:'munnicato-core-boundary',generateBundle(_options,bundle){
 const modules=new Set();for(const chunk of Object.values(bundle))if(chunk.type==='chunk')for(const id of Object.keys(chunk.modules)){const path=id.replaceAll('\\\\','/');const i=path.lastIndexOf('/src/');if(i>=0)modules.add(path.slice(i+5));}
 const forbidden=[...modules].filter(path=>(all&&path.startsWith('views/')&&!coreViews.has(path))||/^views\/Playground(?:Activity)?View\.jsx$|^features\/playground\/GameEngines\.jsx$/.test(path));
 if(forbidden.length)this.error('Core imported Games modules: '+forbidden.join(', '));
 this.emitFile({type:'asset',fileName:'core-domain-modules.json',source:JSON.stringify({domain:'core',modules:[...modules].sort()},null,2)});
}};}
export default mergeConfig(legacy,defineConfig({
 plugins:[coreBoundary()],
 resolve:{alias:all?[{find:'./App.jsx',replacement:resolve(root,'src/CoreOnlyApp.jsx')}]:[]},
 root,
 define:{'import.meta.env.VITE_MFE_GATEWAY':JSON.stringify('1'),'import.meta.env.VITE_MFE_ALL_DOMAINS':JSON.stringify(all?'1':'0')},
 build:{outDir:resolve(root,all?'apps/core-web/dist-all':'apps/core-web/dist'),emptyOutDir:true,manifest:true},
 preview:{host:'127.0.0.1',port:all?4180:4173,strictPort:true,proxy:{
  ...(all?{'/learn':{target:'http://127.0.0.1:4176',changeOrigin:false},'/assessments':{target:'http://127.0.0.1:4177',changeOrigin:false},'/studio':{target:'http://127.0.0.1:4178',changeOrigin:false},'/admin':{target:'http://127.0.0.1:4175',changeOrigin:false}}:{}),
  '/games':{target:all?'http://127.0.0.1:4181':'http://127.0.0.1:4174',changeOrigin:false},
  '/api':{target:'http://localhost:3000',changeOrigin:false},
  '/auth':{target:'http://localhost:3000',changeOrigin:false}
 }}
}));
