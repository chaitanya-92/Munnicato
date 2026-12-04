import test from 'node:test';
import assert from 'node:assert/strict';
import {NAV_ITEMS} from '../src/config/navigation.js';
import {WORKSPACE_SUBROUTES,parentView} from '../src/config/workspaceSubroutes.js';
import {DOMAIN_ROOTS,domainForRoute} from '../src/config/domainOwnership.js';
test('each workspace route has exactly one domain owner',()=>{
 const roots=Object.values(DOMAIN_ROOTS).flat();
 assert.equal(new Set(roots).size,roots.length,'Domain roots overlap');
 for(const {id} of [...NAV_ITEMS,...WORKSPACE_SUBROUTES,{id:'admin'},{id:'topics'},{id:'welcome'}]){
  assert.ok(domainForRoute(id),'Missing owner for '+id);
  assert.equal(domainForRoute(id),domainForRoute(parentView(id)));
 }
 assert.equal(domainForRoute('speech-monitor'),'studio');
 assert.equal(domainForRoute('conversation-quiz'),'learning');
 assert.equal(domainForRoute('daily-plan'),'assessments');
 assert.equal(domainForRoute('admin'),'administration');
 assert.equal(domainForRoute('playground-listening'),'games');
 assert.equal(domainForRoute('https://example.com'),null);
});
