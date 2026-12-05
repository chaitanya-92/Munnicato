import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const repository=resolve(root,'../..');
const normalize=value=>value.replaceAll('\\','/');
const all=process.env.MFE_ALL_DOMAINS==='1';
const source=normalize(resolve(repository,'src'))+'/';

// Fail the build if a route registry, unrelated screen or vocabulary catalog
// enters any emitted JavaScript chunk. Shared media capture primitives are
// intentionally allowed: speech games use the same recording implementation.
function domainBoundary(){
 return {
  name:'munnicato-games-boundary',
  generateBundle(_options,bundle){
   const modules=new Set();
   for(const chunk of Object.values(bundle)){
    if(chunk.type==='chunk')for(const id of Object.keys(chunk.modules)){
     const path=normalize(id.split('?')[0]);
     if(path.startsWith(source))modules.add(path.slice(source.length));
    }
   }
   const forbidden=[...modules].filter(path=>
    /^(App|Bootstrap|main)\.[jt]sx?$/.test(path)||
    path==='config/workspaceRoutes.js'||
    /^views\//.test(path)&&!/^views\/Playground(?:Activity)?View\.jsx$/.test(path)||
    /vocabulary-enriched/i.test(path));
   if(forbidden.length)this.error('Games domain imported unrelated modules: '+forbidden.join(', '));
   if(!modules.has('views/PlaygroundView.jsx')||!modules.has('views/PlaygroundActivityView.jsx'))this.error('Games routes missing from build');
   this.emitFile({type:'asset',fileName:'domain-modules.json',source:JSON.stringify({domain:'games',modules:[...modules].sort()},null,2)});
  }
 };
}
export default defineConfig({
 root,base:'/games/',publicDir:resolve(repository,'public'),
 plugins:[tailwindcss(),domainBoundary()],
 define:{'import.meta.env.VITE_MFE_ALL_DOMAINS':JSON.stringify(all?'1':'0')},
 esbuild:{jsx:'automatic',jsxImportSource:'react'},
 server:{host:'127.0.0.1',port:5174,strictPort:true,fs:{allow:[repository]},proxy:{'/api':'http://localhost:3000','/auth':'http://localhost:3000'}},
 preview:{host:'127.0.0.1',port:all?4181:4174,strictPort:true,proxy:{'/api':'http://localhost:3000','/auth':'http://localhost:3000'}},
 build:{outDir:resolve(root,all?'dist-all':'dist'),emptyOutDir:true,manifest:true,cssCodeSplit:true}
});
