import {mountAdministration} from './runtime.jsx';
const container=document.getElementById('root');
if(!container)throw new Error('Missing Administration root');
if(!/^\/admin\/?$/.test(window.location.pathname)){
 container.textContent='This Administration page does not exist.';
}else{
 if(window.location.pathname!=='/admin')window.history.replaceState(null,'','/admin'+window.location.search);
 mountAdministration(container);
}
