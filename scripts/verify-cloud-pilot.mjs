import assert from 'node:assert/strict';
import {gameRoutes} from '../packages/contracts/src/index.ts';
const [coreArg,gamesArg]=process.argv.slice(2);
function origin(value){
 if(!value)throw new Error('Usage: node --experimental-strip-types scripts/verify-cloud-pilot.mjs <core-origin> <games-origin>');
 const url=new URL(value);
 assert.equal(url.protocol,'https:','Cloud origins require HTTPS');
 assert.equal(url.origin,value,'Supply only the exact origin, without trailing slash');
 assert.ok(url.hostname.endsWith('.vercel.app'),'Use the reviewed Vercel pilot origin');
 return url.origin;
}
const core=origin(coreArg),games=origin(gamesArg);
assert.notEqual(core,games,'The pilots must be distinct deployments');
async function get(base,path,kind){
 const response=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(20000),headers:{Accept:kind==='json'?'application/json':'*/*'}});
 assert.ok(response.ok,base+path+' returned HTTP '+response.status);
 if(kind==='json')return response.json();
 return {body:await response.text(),type:response.headers.get('content-type')||''};
}
function asset(html,prefix){
 const match=html.match(/<script[^>]+src=["']([^"']+)["']/);
 assert.ok(match&&match[1].startsWith(prefix),'Missing owned JavaScript asset under '+prefix);
 return match[1];
}
async function check(){
 const corePage=await get(core,'/');
 const coreAsset=asset(corePage.body,'/assets/');
 assert.match((await get(core,coreAsset)).type,/javascript/);
 const coreModules=await get(core,'/core-domain-modules.json','json');
 assert.equal(coreModules.domain,'core');
 assert.ok(!coreModules.modules.some(path=>/^views\/Playground(?:Activity)?View\.jsx$/.test(path)),'Core includes Games screens');
 const standalone=await get(games,'/games/playground');
 const gamesAsset=asset(standalone.body,'/games/assets/');
 assert.match((await get(games,gamesAsset)).type,/javascript/);
 const modules=await get(core,'/games/domain-modules.json','json');
 assert.equal(modules.domain,'games');
 assert.ok(modules.modules.includes('views/PlaygroundView.jsx'));
 const directModules=await get(games,'/games/domain-modules.json','json');
 assert.deepEqual(modules,directModules,'Gateway and Games manifests differ');
 for(const path of ['/games',...gameRoutes.map(route=>'/games/'+route)]){
  const page=await get(core,path);
  assert.equal(asset(page.body,'/games/assets/'),gamesAsset,'Incorrect Games deployment at '+path);
 }
 assert.match((await get(core,gamesAsset)).type,/javascript/);
 const session=await get(core,'/api/status','json');
 assert.equal(session.connected,false,'Anonymous smoke test must not be authenticated');
 assert.equal(session.oauthConfigured,true,'Configure the preview Google OAuth client');
 console.log('PASS: distinct builds, all Games deep links, matching assets and manifests, anonymous API and OAuth configuration');
 console.log('Real Google sign-in, authenticated game writes and account permissions require a separate authenticated acceptance test.');
}
check().catch(error=>{console.error(error.message);process.exitCode=1;});
