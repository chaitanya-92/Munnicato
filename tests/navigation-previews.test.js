import test from 'node:test';import assert from 'node:assert/strict';
import {NAVIGATION_PREVIEWS,previewPosition,hasNavigationPreview} from '../src/config/navigationPreviews.js';
import {NAV_ITEMS} from '../src/config/navigation.js';
import {WORKSPACE_SUBROUTES} from '../src/config/workspaceSubroutes.js';
test('all sidebar routes have complete illustrative previews',()=>{const ids=[...NAV_ITEMS,...WORKSPACE_SUBROUTES].map(x=>x.id);assert.equal(Object.keys(NAVIGATION_PREVIEWS).length,ids.length);assert.ok(ids.every(id=>Object.values(NAVIGATION_PREVIEWS[id]||{}).length===6&&Object.values(NAVIGATION_PREVIEWS[id]).every(Boolean)));});
test('preview aligns with sidebar and clamps to viewport',()=>{assert.deepEqual(previewPosition({top:850,height:40},{left:0,right:248},{width:1440,height:900}),{x:260,y:650,width:290,height:238});assert.equal(previewPosition({top:10,height:40},{left:0,right:248},{width:390,height:844}),null);assert.equal(previewPosition({top:10,height:40},{left:1100,right:1400},{width:1440,height:900}).x,798);});

test('rich previews are reserved for learning destinations',()=>{for(const id of ['insights','feedback','settings','references'])assert.equal(hasNavigationPreview(id),false);for(const id of ['overview','journey','daily-plan','recordings','audio-recordings','studio','body-language','presentations','listening','telephonic-conversations'])assert.equal(hasNavigationPreview(id),true);});
