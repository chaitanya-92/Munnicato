import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {NAV_ITEMS,SIDEBAR_GROUPS,sidebarRoute} from '../src/config/navigation.js';
import {parentView} from '../src/config/workspaceSubroutes.js';
test('legacy topics route resolves to the studio but has no standalone navigation item',()=>{
 assert.ok(!NAV_ITEMS.some(x=>x.id==='topics'));
 assert.ok(!SIDEBAR_GROUPS.some(g=>g.items.some(x=>x.id==='topics')));
 assert.equal(parentView('topics'),'studio');assert.equal(sidebarRoute('topics'),'studio');
});
test('both recording views use shared topic and capture controls',()=>{
 for(const path of ['StudioView.jsx','VoiceRecorderView.jsx']){
  const source=readFileSync(new URL('../src/views/'+path,import.meta.url),'utf8');
  assert.ok(source.includes('<StudioTopicPrompt'));assert.ok(source.includes('<StudioRecordControls'));
 }
});
