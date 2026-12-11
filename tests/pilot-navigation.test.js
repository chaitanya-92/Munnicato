import test from 'node:test';
import assert from 'node:assert/strict';
import {safeDestination} from '../server/auth-policy.js';
import {gamesPath,workspaceReturnPath,isGamesRoute} from '../src/config/pilotNavigation.js';
test('gateway OAuth returns to the requested Games route without accepting external URLs',()=>{
 for(const route of ['playground','leaderboards','activity-insights','playground-listening','cet-arcade','cet-grammar','cet-sentence-correction','cet-vocabulary','cet-para-jumbles','cet-fill-in-the-blanks','rc-master']){
  assert.equal(safeDestination(route),route);
  assert.equal(workspaceReturnPath(route,true),'/games/'+route);
  assert.equal(workspaceReturnPath(route,false),'/#'+route);
 }
 for(const route of ['https://evil.example','//evil.example','../admin','/games/leaderboards',null]){
  assert.equal(isGamesRoute(route),false);assert.equal(gamesPath(route),null);
  assert.equal(workspaceReturnPath(safeDestination(route),true),'/#daily-plan');
 }
 assert.equal(workspaceReturnPath('studio',true),'/#studio');
 assert.equal(workspaceReturnPath('playground',true,'invalid_state'),'/games/playground?auth_error=invalid_state');
 assert.equal(workspaceReturnPath('voice',false,'invalid_state'),'/?auth_error=invalid_state#voice');
});
