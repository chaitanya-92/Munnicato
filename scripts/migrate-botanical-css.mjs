// One-time source migration helper, retained for review of the migration.
export const migrate = function(source,path){
 const custom={
 "--ml-bg":"--muni-page","--ml-panel":"--muni-surface","--ml-ink":"--muni-text","--ml-muted":"--muni-muted","--ml-line":"--muni-border","--ml-pink":"--muni-accent","--ml-purple":"--muni-chart-secondary","--ml-rose":"--muni-accent","--ml-lilac":"--muni-chart-secondary","--ml-refine-ink":"--muni-text","--ml-refine-soft":"--muni-muted","--ml-refine-line":"--muni-border","--ml-soft":"--muni-surface-secondary","--ml-accent-soft":"--muni-selected","--ml-accent-ink":"--muni-accent","--ml-skill-alternate":"--muni-surface-secondary","--ml-accent-stroke":"--muni-accent","--ml-purple-stroke":"--muni-chart-secondary","--ml-control-border":"--muni-control-border","--ml-focus":"--muni-focus","--ml-success":"--color-success","--ml-error":"--color-error","--land-bg":"--muni-page","--land-panel":"--muni-surface","--land-ink":"--muni-text","--land-soft":"--muni-muted","--land-line":"--muni-border","--shell-bg":"--muni-page","--shell-border":"--muni-border","--shell-muted":"--muni-muted","--ui-canvas":"--muni-page","--ui-elevated":"--muni-surface","--ui-overlay":"--muni-elevated","--ui-border":"--muni-border","--ui-hover":"--muni-hover-surface","--ui-text":"--muni-text","--ui-muted":"--muni-muted","--ui-accent":"--muni-accent","--ui-accent-soft":"--muni-selected"
 };
 function convert(color,prop,selector,value){
  let rgb,alpha=1;
  if(color[0]==="#"){let h=color.slice(1);if(h.length===3||h.length===4)h=[...h].map(x=>x+x).join("");rgb=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));if(h.length===8)alpha=parseInt(h.slice(6),16)/255;}
  else if(/^rgba?\(/i.test(color)){const n=color.match(/[\d.]+%?/g)||[];if(n.length<3||n.slice(0,3).some(x=>x.endsWith("%")))return color;rgb=n.slice(0,3).map(Number);if(n[3])alpha=n[3].endsWith("%")?parseFloat(n[3])/100:Number(n[3]);}else return color;
  if(rgb.some(x=>!Number.isFinite(x)))return color;
  const [r,g,b]=rgb,max=Math.max(...rgb),min=Math.min(...rgb),l=(max+min)/510,s=max-min;
  const hue=s===0?0:max===r?((g-b)/s+6)%6*60:max===g?((b-r)/s+2)*60:((r-g)/s+4)*60;
  const brand=s>14&&(hue>=265||hue<5)&&!(hue>=350&&r>g*1.7&&r>b*1.6), neutral=s<=30, green=hue>=75&&hue<=180&&s>30, warning=hue>=10&&hue<65&&s>38, blue=hue>=185&&hue<260&&s>40;
  const selected=/is-selected|is-current|is-active|aria-selected|aria-pressed|aria-expanded|tab-active|selected|focus-visible|:hover|is-on/.test(selector);
  const danger=/delete|danger|destructive|error|is-stop|is-live|rec-dot|recording-dot|live-dot|recording-indicator|recording-badge|recording-status/.test(selector)&&!/pipeline-live-dot|transform-activity-dot/.test(selector);
  const media=/studio-preview|studio-camera-video|studio-playback-video|video-editor-preview|video-editor-stage|video-filter-image|editor-filmstrip-frames|media-video|recording-video|video-preview|ml-static-voice-orb|ml-live-orb/.test(selector)&&!/btn-primary|studio-preview-actions/.test(selector);
  const filled=/btn-primary|brand-mark|(?:settings-switch\.is-on.*track)|(?:switch-track\.is-on)|(?:metric-fill)|(?:app-recovery-reload)|(?:ml-header-cta)/.test(selector);
  const border=/border|outline|stroke/.test(prop), fg=/^(color|fill|caret-color|accent-color|text-decoration-color|stop-color)$/.test(prop), shadow=/shadow/.test(prop), bg=/background/.test(prop), graphic=/wave|meter|signal|chart|graph|progress|track-fill|peak|connector-fill|pill-active|pill-hover|dial|needle|dot|stage-meter/.test(selector)&&!/(?:panel|card|header|footnote|reading|label|status|icon|button|btn|toolbar|controls|row|wrap|container)/.test(selector);
  if(shadow){if(alpha<.98)return `rgb(0 0 0 / ${Math.min(.2,alpha).toFixed(2)})`;return brand?"var(--muni-border)":color;}
  if(prop.startsWith("--")){if(custom[prop])return `var(${custom[prop]})`;if(/(?:ink|text|fg)$/.test(prop))return "var(--muni-text)";if(/(?:muted|faint|caption)$/.test(prop))return "var(--muni-muted)";if(/(?:border|line)$/.test(prop))return "var(--muni-border)";if(/(?:rose|pink|accent|primary)$/.test(prop))return "var(--muni-accent)";if(/(?:surface|panel|raised|elevated|bg|canvas)$/.test(prop))return "var(--muni-surface)";}
  if(danger&&s>25&&(hue<25||hue>295)){if(bg&&/button|btn|action|reload/.test(selector))return "var(--muni-danger-fill)";return border?"var(--color-error)":bg?`color-mix(in srgb, var(--color-error) 15%, var(--muni-surface))`:"var(--color-error)";}
  if(danger&&fg&&l>.88&&/button|btn|action/.test(selector))return "var(--muni-on-danger)";
  if(!brand&&!neutral&&!green&&!warning&&!blue&&s>30)return color;
  let token;
  if(filled){if(fg&&prop==="color")token="--muni-on-accent";else if(bg||border)token=selected?"--muni-hover":"--muni-accent";}
  if(!token&&media){if(border)token=brand?"--muni-media-accent":"--muni-media-raised";else if(fg)token=brand?"--muni-media-accent":l>.84?"--muni-media-ink":"--muni-media-muted";else if(bg)token=l<.17?"--muni-media-surface":"--muni-media-raised";}
  if(!token&&border){token=brand?(selected||prop==="outline"?"--muni-accent":"--muni-control-border"):"--muni-border";}
  if(!token&&fg){if(prop==="accent-color"||prop==="stop-color")token=brand?"--muni-accent":blue?"--muni-chart-secondary":"--muni-accent";else if(brand)token="--muni-accent";else if(green)token="--color-success";else if(warning)token="--color-warning";else if(blue)token="--color-info";else token=l>.8||l<.30?"--muni-text":"--muni-muted";}
  if(!token&&bg){if(graphic&&brand)token="--muni-accent";else if(graphic&&blue)token="--muni-chart-secondary";else if(brand)token=selected?"--muni-selected":l>.75?"--muni-hover-surface":l<.23?"--muni-surface":"--muni-selected";else if(green||warning||blue){token=graphic?(green?"--color-success":warning?"--color-warning":"--color-info"):"--muni-surface-secondary";}else if(/html|^body$|#root|\.workspace-shell\s*$|\.app-recovery-screen|\.ml-(?:hero|page|showcase|overview|footer|.*section)$/.test(selector)&&!selector.includes(" ."))token="--muni-page";else if(/input|textarea|select-trigger|search-field/.test(selector))token="--muni-input";else token=l>.93||l<.16?"--muni-surface":"--muni-surface-secondary";}
  if(!token)return color;
  if(alpha<.015)return "transparent";
  if(alpha<.98)return `color-mix(in srgb, var(${token}) ${Math.round(alpha*100)}%, transparent)`;
  return `var(${token})`;
 }
 const colorRe=/#(?:[a-fA-F0-9]{8}|[a-fA-F0-9]{6}|[a-fA-F0-9]{4}|[a-fA-F0-9]{3})(?![a-fA-F0-9\w-])|rgba?\(\s*[\d.,%/\s]+\)/g;
 const skip=path==="src/styles.css"?source.indexOf(":root {"):0;
 const before=source.slice(0,skip);
 let rest=source.slice(skip).replace(/([^{}]+)\{([^{}]*)\}/g,(all,sel,body)=>{
  const selector=sel.replace(/\/\*[\s\S]*?\*\//g,"").trim();
  if(selector.startsWith("@plugin")||selector.startsWith("@theme")||selector.includes("data:image"))return all;
  const mapped=body.replace(/(^|;)(\s*)([\w-]+)\s*:\s*([^;{}]+)(?=;|$)/g,(full,lead,space,prop,val)=>{
    if(prop.startsWith("--color-"))return lead+space+prop+": "+val; // removed below where legacy theme overrides exist
    if(prop==="font-family")return lead+space+prop+": "+(/mono|Menlo|Consolas/i.test(val)?"var(--muni-font-mono)":val.trim()==="inherit"?"inherit":"var(--muni-font-sans)");
    if(prop==="font-weight"){const n=parseFloat(val);if(n>600||val.trim()==="bold"||val.trim()==="bolder")return lead+space+prop+": 600";if(n>500&&n<600)return lead+space+prop+": 500";}
    if(!/^(--|color$|background|border|outline|fill$|stroke$|box-shadow|text-shadow|accent-color|caret-color|stop-color|text-decoration-color)/.test(prop)||/url\(|['"]/.test(val))return full;
    if(custom[prop])return lead+space+prop+": var("+custom[prop]+")";
    return lead+space+prop+": "+val.replace(colorRe,c=>convert(c,prop,selector,val)).replace(/\bwhite\b/g,()=>prop==="color"&&/btn-primary|brand-mark|app-recovery-reload/.test(selector)?"var(--muni-on-accent)":"white");
  });
  return sel+"{"+mapped+"}";
 });
 return before+rest;
};
