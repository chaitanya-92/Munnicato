import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const domain=process.argv[2];
if(!['learning','assessments','studio'].includes(domain))throw new Error('Unknown standalone domain');
function run(args){
 const p=spawnSync('pnpm',args,{cwd:root,stdio:'inherit',shell:process.platform==='win32'});
 if(p.error)throw p.error;
 if(p.status!==0)process.exit(p.status||1);
}
run(['run','vocabulary:compile']);
run(['run','catalog:compile']);
run(['exec','vite','build','--config','apps/'+domain+'/vite.config.mjs']);
