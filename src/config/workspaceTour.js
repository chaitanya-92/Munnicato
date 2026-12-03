// Real workspace anchors, with a small visible header fallback on narrow screens.
export const WORKSPACE_TOUR=[
 {id:'overview',route:'daily-plan',title:'Start with your daily practice',selectors:['.journey-page .muni-workspace-header'],description:'Create your personal plan or continue your assigned daily training.'},
 {id:'journey',route:'journey',title:'Personalize your learning',selectors:['.journey-header'],description:'Choose your English level, goals and practice time. Follow your assigned training activities.'},
 {id:'daily',route:'daily-plan',title:'Build a daily habit',selectors:['.journey-task-list','.journey-page .muni-workspace-header'],description:'Learn vocabulary, expressions and grammar, then mouth practice and comprehension. Practise questions before the final five-minute video and review. Extra practice is optional.'},
 {id:'reading-academy',route:'reading-academy',title:'Learn to understand challenging passages',selectors:['.english-academy-page .muni-workspace-header'],description:'Study central ideas, inference, tone and argument structure before trying original MBA entrance-style passages.'},
 {id:'telephone',route:'telephonic-conversations',title:'Learn natural telephone English',selectors:['.telephone-page .muni-workspace-header'],description:'Study everyday and professional calls, compare replies, and practise both sides using your own voice. No live call is placed.'},
 {id:'growth',route:'growth-journal',title:'Reflect and grow in real life',selectors:['.growth-page .muni-workspace-header'],description:'Set personal goals, reflect privately and choose optional real-world challenges. Journal entries are not sent to AI.'},
 {id:'studio',route:'studio',title:'Record yourself',selectors:['.studio-camera-off button','#studio-page-title'],description:'Enable the camera yourself, record a five-minute talk, then review before saving.'},
 {id:'voice',route:'voice',title:'Practice without a camera',selectors:['.voice-capsule-main-button','#voice-studio-title'],description:'Record audio, listen back and save your session with its transcript.'},
 {id:'review',route:'recordings',title:'Review your delivery',selectors:['.recording-library-heading'],description:'Review saved video or audio sessions and available transcript feedback.'},
 {id:'inspirations',route:'inspirations',title:'Learn from great speakers',selectors:['.inspiration-detail','.inspiration-page .muni-workspace-header'],description:'Choose a reference, observe a technique and record your own response.'},
 {id:'playground',route:'playground',title:'Play and practise anytime',selectors:['.pg-hero','.pg-page .muni-workspace-header'],description:'Choose a casual game or surprise challenge. Your active time and results are recorded privately; public rankings are optional.'},
 {id:'insights',route:'insights',title:'Understand your progress',selectors:['#progress .muni-workspace-header','#progress h1'],description:'Use your actual practice history and available feedback to plan the next improvement.'},
 {id:'settings',route:'settings',title:'Make it yours',selectors:['.settings-page-header'],description:'Set your voice, learning and Quick Guide preferences. Open your profile menu and choose User guide & walkthrough to replay the tour.'}
];
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
// Choose a non-overlapping placement where possible. All inputs are CSS viewport pixels.
export function placeTourCard(rect,width,height,cardWidth,cardHeight){
 const margin=12,gap=16,w=Math.min(cardWidth,Math.max(0,width-2*margin)),h=Math.min(cardHeight,Math.max(0,height-2*margin));
 const bound=(x,y,side)=>({left:clamp(x,margin,Math.max(margin,width-w-margin)),top:clamp(y,margin,Math.max(margin,height-h-margin)),side});
 if(!rect)return bound((width-w)/2,(height-h)/2,'center');
 const cx=(rect.left+rect.right)/2,cy=(rect.top+rect.bottom)/2;
 const candidates=[{space:width-margin-rect.right,need:w+gap,x:rect.right+gap,y:cy-h/2,side:'right'},{space:rect.left-margin,need:w+gap,x:rect.left-w-gap,y:cy-h/2,side:'left'},{space:height-margin-rect.bottom,need:h+gap,x:cx-w/2,y:rect.bottom+gap,side:'bottom'},{space:rect.top-margin,need:h+gap,x:cx-w/2,y:rect.top-h-gap,side:'top'}];
 const fit=candidates.filter(c=>c.space>=c.need).sort((a,b)=>(b.space-b.need)-(a.space-a.need))[0];
 if(fit)return bound(fit.x,fit.y,fit.side);
 return bound((width-w)/2,cy<height/2?height-h-margin:margin,'center');
}
export function clipTourRect(rect,width,height,top=0,padding=6){
 const left=Math.max(4,rect.left-padding),right=Math.min(width-4,rect.right+padding),y=Math.max(top+4,rect.top-padding),bottom=Math.min(height-4,rect.bottom+padding);
 if(right-left<12||bottom-y<12)return null;
 return {left,right,top:y,bottom,width:right-left,height:bottom-y};
}

// Pointer stays on the card edge, toward the highlighted control, not its center
// when the card has been clamped against the viewport.
export function tourPointer(rect,position,cardWidth,cardHeight){
 if(!rect||position.side==='center')return null;
 const {left,top,side}=position;
 const cx=(rect.left+rect.right)/2,cy=(rect.top+rect.bottom)/2;
 if(side==='right'||side==='left')return {left:(side==='right'?left:left+cardWidth)-7,top:clamp(cy,top+18,top+cardHeight-18)-7};
 return {left:clamp(cx,left+18,left+cardWidth-18)-7,top:(side==='bottom'?top:top+cardHeight)-7};
}

// Four non-overlapping translucent panels leave a genuine unpainted cutout.
export function spotlightPanels(rect,width,height){
 const panel=(id,left,top,w,h)=>({id,left,top,width:Math.max(0,w),height:Math.max(0,h)});
 if(!rect)return [panel('loading',0,0,width,height)];
 const left=clamp(rect.left,0,width),right=clamp(rect.right,left,width);
 const top=clamp(rect.top,0,height),bottom=clamp(rect.bottom,top,height);
 return [panel('top',0,0,width,top),panel('bottom',0,bottom,width,height-bottom),panel('left',0,top,left,bottom-top),panel('right',right,top,width-right,bottom-top)];
}

// Keep the last real target during lazy route changes, but clip it to the
// current viewport. It is only used for visual continuity, never readiness.
export function retainTourGeometry(previous,viewport,rect,key){
 const last=rect||previous?.lastRect||previous?.rect||null;
 const retained=last?clipTourRect(last,viewport.width,viewport.height,0,0):null;
 return {...viewport,rect,key,lastRect:retained};
}
