import {defineConfig} from 'vite';
import tailwindcss from '@tailwindcss/vite';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

export function createDomainConfig({rootUrl,domain,prefix,port,ownedViews,forbiddenPatterns=[]}){
 const root=fileURLToPath(rootUrl),repository=resolve(root,'../..');
 const normalize=value=>value.replaceAll('\\','/');
 const source=normalize(resolve(repository,'src'))+'/';
 const owned=new Set(ownedViews.map(name=>'views/'+name+'.jsx'));
 // Vite serves its base directory with a trailing slash; canonical public paths may omit it.
 const canonicalBase={name:'munnicato-canonical-base',configurePreviewServer(server){server.middlewares.use((req,res,next)=>{const [path,query]=String(req.url||'').split('?');if(path===prefix){req.url=prefix+'/'+(query?'?'+query:'');}next();});}};
 const proxy={'/api':'http://localhost:3000','/auth':'http://localhost:3000'};
 return defineConfig({
  root,base:prefix+'/',publicDir:resolve(repository,'public'),
  plugins:[canonicalBase,tailwindcss(),{
   name:'munnicato-'+domain+'-boundary',
   generateBundle(_options,bundle){
    const modules=new Set();
    for(const chunk of Object.values(bundle))if(chunk.type==='chunk'){
     for(const id of Object.keys(chunk.modules)){
      const path=normalize(id.split('?')[0]);
      if(path.startsWith(source))modules.add(path.slice(source.length));
     }
    }
    const forbidden=[...modules].filter(path=>/^(App|Bootstrap|main)\.[jt]sx?$/.test(path)||path==='config/workspaceRoutes.js'||(path.startsWith('views/')&&!owned.has(path))||forbiddenPatterns.some(pattern=>pattern.test(path)));
    if(forbidden.length)this.error(domain+' imported unrelated modules: '+forbidden.join(', '));
    const missing=[...owned].filter(path=>!modules.has(path));
    if(missing.length)this.error(domain+' missing owned views: '+missing.join(', '));
    this.emitFile({type:'asset',fileName:'domain-modules.json',source:JSON.stringify({domain,modules:[...modules].sort()},null,2)});
   }
  }],
  esbuild:{jsx:'automatic',jsxImportSource:'react'},
  server:{host:'127.0.0.1',port:port+1000,strictPort:true,fs:{allow:[repository]},proxy},
  preview:{host:'127.0.0.1',port,strictPort:true,proxy},
  build:{outDir:resolve(root,'dist'),emptyOutDir:true,manifest:true,cssCodeSplit:true}
 });
}
