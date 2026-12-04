import {mergeConfig,defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import legacy from '../../vite.config.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
function coreBoundary(){return {name:'munnicato-core-boundary',generateBundle(_options,bundle){
 const modules=new Set();for(const chunk of Object.values(bundle))if(chunk.type==='chunk')for(const id of Object.keys(chunk.modules)){const path=id.replaceAll('\\\\','/');const i=path.lastIndexOf('/src/');if(i>=0)modules.add(path.slice(i+5));}
 const forbidden=[...modules].filter(path=>/^views\/Playground(?:Activity)?View\.jsx$|^features\/playground\/GameEngines\.jsx$/.test(path));
 if(forbidden.length)this.error('Core imported Games modules: '+forbidden.join(', '));
 this.emitFile({type:'asset',fileName:'core-domain-modules.json',source:JSON.stringify({domain:'core',modules:[...modules].sort()},null,2)});
}};}
export default mergeConfig(legacy,defineConfig({
 plugins:[coreBoundary()],
 root,
 define:{'import.meta.env.VITE_MFE_GATEWAY':JSON.stringify('1')},
 build:{outDir:resolve(root,'apps/core-web/dist'),emptyOutDir:true,manifest:true},
 preview:{host:'127.0.0.1',port:4173,strictPort:true,proxy:{
  '/games':{target:'http://127.0.0.1:4174',changeOrigin:false},
  '/api':{target:'http://localhost:3000',changeOrigin:false},
  '/auth':{target:'http://localhost:3000',changeOrigin:false}
 }}
}));
