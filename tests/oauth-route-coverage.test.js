import test from 'node:test';
import assert from 'node:assert/strict';
import {safeDestination} from '../server/auth-policy.js';
import {WORKSPACE_SUBROUTES} from '../src/config/workspaceSubroutes.js';
import {NAV_ITEMS} from '../src/config/navigation.js';
test('every private workspace root and subroute survives OAuth',()=>{
 for(const {id} of [...NAV_ITEMS,...WORKSPACE_SUBROUTES]){
  assert.equal(safeDestination(id),id,'OAuth lost route '+id);
 }
 for(const invalid of ['//example.com','https://example.com','/games/playground','unknown','welcome','../admin']){
  assert.equal(safeDestination(invalid),'daily-plan');
 }
});
