import {mergeConfig,defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import legacy from '../../vite.config.js';
const root=fileURLToPath(new URL('../../',import.meta.url));
export default mergeConfig(legacy,defineConfig({
 root,
 define:{'import.meta.env.VITE_MFE_GATEWAY':JSON.stringify('1')},
 build:{outDir:resolve(root,'apps/core-web/dist'),emptyOutDir:true,manifest:true},
 preview:{host:'127.0.0.1',port:4173,strictPort:true,proxy:{
  '/games':{target:'http://127.0.0.1:4174',changeOrigin:false},
  '/api':{target:'http://localhost:3000',changeOrigin:false},
  '/auth':{target:'http://localhost:3000',changeOrigin:false}
 }}
}));
