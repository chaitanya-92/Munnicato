// Real workspace anchors, with a small visible header fallback on narrow screens.
export const WORKSPACE_TOUR=[
 {id:'navigation',title:'Find your way around',selectors:['#desktop-workspace-navigation .sidebar-search-wrap','[aria-label="Open navigation sidebar"]','.topbar-sidebar-toggle','.workspace-guide-help'],description:'Search or filter the sidebar to find any learning module. Expand a module to see its subsections. On mobile, open the navigation menu first.'},
 {id:'daily',route:'daily-plan',title:'Your daily practice plan',selectors:['.daily-practice-heading'],description:'Set independent daily targets or open My Learning Journey for level-based training. Body Language, Presentation Skills and Listening Academy are in the sidebar.'},
 {id:'studio',route:'studio',title:'Record yourself',selectors:['.studio-camera-off button','.studio-preview-topline','#studio-page-title'],description:'Choose a topic, enable the camera when you are ready, and record a mirrored video. Review it before saving. This tour never opens your camera.'},
 {id:'voice',route:'voice',title:'Voice Recorder',selectors:['.voice-capsule-main-button','.voice-capsule-timing'],description:'Practice with audio only. Start and stop a recording yourself, then listen back and save it with its transcript.'},
 {id:'topics',route:'topics',title:'Speaking Topics',selectors:['#home h1'],description:'Choose a topic from the searchable collection, filter by difficulty, or discover a random prompt for your next speaking session.'},
 {id:'words',route:'vocabulary',title:'Daily Vocabulary',selectors:['.vocab-clear-heading'],description:'Learn new words with meanings, pronunciation and examples. Mark a word practiced after using it in a sentence.'},
 {id:'combinations',route:'word-combinations',title:'Word Combinations',selectors:['.combination-tools'],description:'Learn natural word partnerships such as make a decision and raise a concern. Search by phrase or choose a category.'},
 {id:'responses',route:'conversation-responses',title:'Conversation Toolkit',selectors:['.toolkit-filters'],description:'Explore sentence starters, quick responses, idioms, phrasal verbs and natural expressions. Use the response quizzes to practice reacting appropriately.'},
 {id:'grammar',route:'grammar',title:'Daily Grammar',selectors:['.grammar-options','.grammar-card-meta','.grammar-page header'],description:'Choose the better sentence, study the correction, and say it aloud. The Common Mistakes library lets you revisit specific rules.'},
 {id:'questions',route:'questions',title:'Better Questions',selectors:['#home h1'],description:'Learn to ask thoughtful questions and practice follow-up questions that keep a conversation moving.'},
 {id:'sounds',route:'pronunciation',title:'Pronunciation Studio',selectors:['.pron-library-toggle','.pron-header'],description:'Choose a sound, listen to examples and study mouth positions. The mouth gym and mirror help you practice articulation comfortably.'},
 {id:'training',route:'speech-training',title:'Speech Training Lab',selectors:['.speech-training .training-progress','.speech-training .training-panel'],description:'Follow the ten-minute routine, try minimal pairs, shadowing and tongue twisters, or explore the local voice monitor.'},
 {id:'review',route:'recordings',title:'Review your recordings',selectors:['.recording-library-heading'],description:'Open a saved session to review video, audio or its transcript. Transcript-based feedback helps you spot fillers and repeated expressions. Original recordings stay in your Google Drive.'},
 {id:'insights',route:'insights',title:'Track your progress',selectors:['#progress .insight-panel-heading','#progress h1','#progress h2'],description:'See practice consistency, available speaking metrics and coaching feedback. New accounts may need a saved recording before these appear.'},
 {id:'feedback',route:'feedback',title:'Share your feedback',selectors:['.feedback-heading','.feedback-fields'],description:'Report issues, share ideas or suggest improvements. Feedback is visible to authorized administrators, and you can revisit your submissions.'},
 {id:'ai',title:'Practice with AI',route:'feedback',selectors:['.practice-ai-trigger','.workspace-guide-help'],description:'Build a conversation prompt for an external AI assistant and use its voice mode if available. Open the book icon anytime to take this tour again.'}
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
