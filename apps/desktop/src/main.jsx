// Keep the HTML startup surface visible until the React workspace actually mounts.
// Dynamic imports make module failures recoverable instead of leaving a blank window.
document.documentElement.dataset.munnicatoDesktop='true';
const status=document.getElementById('desktop-startup-status');
const detail=document.getElementById('desktop-startup-detail');
const retry=document.getElementById('desktop-startup-retry');
function report(error){
 console.error('[desktop startup]',error);
 if(!status?.isConnected)return;
 status.textContent='Unable to open the workspace.';
 status.setAttribute('role','alert');
 detail.textContent=import.meta.env.DEV?String(error?.message||error).slice(0,500):'The workspace could not load. Retry. Your saved local practice has not been cleared.';
 retry.hidden=false;
}
retry?.addEventListener('click',()=>window.location.reload());
async function boot(){
 try{
   const [{default:React},{createRoot},{default:Desktop},{default:Recovery}]=await Promise.all([
     import('react'),import('react-dom/client'),import('./Desktop.jsx'),import('./Recovery.jsx'),
     import('../../../src/styles.css'),import('../../../src/styles/design-tokens.css'),
     import('../../../src/styles/shared-layout.css'),import('../../../src/styles/shared-motion.css'),
     import('../../../src/styles/performance.css'),import('./desktop.css')
   ]);
   document.documentElement.setAttribute('data-theme','munnicato-light');
   createRoot(document.getElementById('root')).render(React.createElement(Recovery,{startup:true},React.createElement(Desktop)));
 }catch(error){report(error);}
}
void boot();
