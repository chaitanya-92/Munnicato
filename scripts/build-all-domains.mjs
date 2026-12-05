import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const run=(args,extra={})=>{const p=spawnSync('pnpm',args,{cwd:root,stdio:'inherit',shell:process.platform==='win32',env:{...process.env,...extra}});if(p.error)throw p.error;if(p.status!==0)process.exit(p.status||1);};
run(['run','vocabulary:compile']);
run(['run','catalog:compile']);
for(const app of ['core-web','games','learning','assessments','studio','administration']){
 run(['exec','vite','build','--config','apps/'+app+'/vite.config.mjs'],{MFE_ALL_DOMAINS:'1'});
}
