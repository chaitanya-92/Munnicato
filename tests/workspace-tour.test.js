import test from 'node:test';import assert from 'node:assert/strict';import {WORKSPACE_TOUR,clipTourRect,placeTourCard,tourPointer,spotlightPanels,retainTourGeometry} from '../src/config/workspaceTour.js';
test('tour has unique steps and valid selectors',()=>{assert.equal(WORKSPACE_TOUR.length,13);assert.equal(new Set(WORKSPACE_TOUR.map(x=>x.id)).size,13);assert.deepEqual(WORKSPACE_TOUR.map(x=>x.id),['overview','journey','daily','reading-academy','telephone','growth','studio','voice','review','inspirations','playground','insights','settings']);assert.equal(WORKSPACE_TOUR[0].route,'daily-plan');assert.ok(WORKSPACE_TOUR.some(x=>x.route==='inspirations'));assert.ok(WORKSPACE_TOUR.every(x=>x.id!=='ai'));assert.ok(WORKSPACE_TOUR.every(x=>x.selectors.length&&x.title&&x.description));});
test('spotlight clips to viewport and header',()=>{assert.deepEqual(clipTourRect({left:0,right:100,top:20,bottom:100},390,844,60),{left:4,right:106,top:64,bottom:106,width:102,height:42});assert.equal(clipTourRect({left:0,right:100,top:-100,bottom:-20},390,844),null);});
test('desktop and phone cards stay within viewport',()=>{for(const [w,h,cw,ch] of [[1440,900,340,250],[390,844,340,250],[320,480,296,420]]){for(const rect of [null,{left:10,top:10,right:100,bottom:50},{left:w-100,top:h-60,right:w-10,bottom:h-10},{left:10,top:40,right:w-10,bottom:h-40}]){const p=placeTourCard(rect,w,h,cw,ch);assert.ok(p.left>=12&&p.top>=12);assert.ok(p.left+Math.min(cw,w-24)<=w-12);assert.ok(p.top+Math.min(ch,h-24)<=h-12);}}});

test('pointer follows the card edge and is omitted for centered fallback',()=>{const rect={left:10,right:100,top:40,bottom:100};const p=placeTourCard(rect,1440,900,340,250);const arrow=tourPointer(rect,p,340,250);assert.ok(arrow);assert.equal(tourPointer(rect,{left:30,top:30,side:'center'},340,250),null);});

test('spotlight panels cover only the surrounding area and never the target',()=>{
 const rect={left:20,top:60,right:260,bottom:160};
 for(const [w,h] of [[1440,900],[390,844]]){
  const panels=spotlightPanels(rect,w,h);
  assert.equal(panels.length,4);
  assert.equal(panels.reduce((sum,p)=>sum+p.width*p.height,0),w*h-(rect.right-rect.left)*(rect.bottom-rect.top));
  for(const p of panels){assert.ok(p.left>=0&&p.top>=0&&p.left+p.width<=w&&p.top+p.height<=h);assert.ok(p.left+p.width<=rect.left||p.left>=rect.right||p.top+p.height<=rect.top||p.top>=rect.bottom);}
 }
 assert.deepEqual(spotlightPanels(null,390,844),[{id:'loading',left:0,top:0,width:390,height:844}]);
});

test('route transitions retain a visual anchor without marking the next target ready',()=>{
 const viewport={width:1440,height:900},rect={left:20,top:60,right:260,bottom:160,width:240,height:100};
 const first=retainTourGeometry(null,viewport,rect,'first');
 const loading=retainTourGeometry(first,viewport,null,'next');
 assert.equal(loading.rect,null);assert.deepEqual(loading.lastRect,rect);assert.equal(loading.key,'next');
 const next={left:300,top:200,right:900,bottom:300,width:600,height:100};
 assert.deepEqual(retainTourGeometry(loading,viewport,next,'next').lastRect,next);
 const narrow=retainTourGeometry(first,{width:200,height:400},null,'next');assert.ok(narrow.lastRect.right<=196);
});
