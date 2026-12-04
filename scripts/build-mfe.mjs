import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const domain=process.argv[2];
if(!['core','games'].includes(domain))throw Error('Unknown pilot domain');
const run=(args)=>{const p=spawnSync('pnpm',args,{cwd:root,stdio:'inherit',shell:process.platform==='win32',env:{...process.env,VITE_MFE_DOMAIN:domain}});if(p.error)throw p.error;if(p.status!==0)process.exit(p.status||1);};
run(['run','vocabulary:compile']);run(['run','catalog:compile']);
run(['exec','vite','build','--base',domain==='games'?'/games/':'/','--outDir',resolve(root,'apps',domain==='core'?'core-web':'games','dist'),'--emptyOutDir']);
