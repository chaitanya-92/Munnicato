import { defineConfig, mergeConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import shared from '../../vite.config.js';
const root = fileURLToPath(new URL('.', import.meta.url));
const repo = resolve(root, '../..');
const adapters = new Map([
 [resolve(repo,'src/lib/googleVoices.js'),resolve(root,'src/localVoices.js')],
 [resolve(repo,'src/lib/api.js'),resolve(root,'src/localApi.js')],
 [resolve(repo,'src/features/vocabulary/useVocabularySpeech.js'),resolve(root,'src/localSpeech.js')],
]);
const {server: _webServer, ...offlineShared}=shared;
export default mergeConfig(offlineShared, defineConfig({
 root,
 base:'./',
 publicDir: resolve(repo,'public'),
 plugins: [{name:'offline-adapters',enforce:'pre',resolveId(source,importer){
   if (!importer || !source.startsWith('.')) return null;
   return adapters.get(resolve(dirname(importer.split('?')[0]),source)) || null;
 }}],
 optimizeDeps:{entries:['index.html']},
 server:{host:'127.0.0.1',port:1420,strictPort:true,fs:{allow:[repo]},proxy:{}},
 build:{outDir:resolve(root,'dist'),emptyOutDir:true,target:'safari15.4'},
 define:{'import.meta.env.VITE_MFE_GATEWAY':JSON.stringify('0')},
}));
