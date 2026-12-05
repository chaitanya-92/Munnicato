import React from 'react';
import {AlertTriangle,RefreshCw,ArrowLeft} from 'lucide-react';
export default class Recovery extends React.Component{
 state={error:null};
 static getDerivedStateFromError(error){return {error};}
 componentDidCatch(error){console.error('[offline workspace]',error);}
 render(){
   if(!this.state.error)return this.props.children;
   const {startup,onHome}=this.props;
   return <section className={'offline-recovery'+(startup?' offline-recovery-startup':'')} role="alert"><div className="offline-panel"><AlertTriangle size={25}/><h2>{startup?'Workspace could not open':'This practice page could not open'}</h2><p>Your saved local data has not been cleared. Try reopening the page.</p>{import.meta.env.DEV&&<pre>{String(this.state.error.message||this.state.error).slice(0,600)}</pre>}<div className="offline-actions"><button className="btn btn-primary" onClick={()=>startup?window.location.reload():this.setState({error:null})}><RefreshCw size={16}/> Retry</button>{onHome&&<button className="btn btn-outline" onClick={onHome}><ArrowLeft size={16}/> Daily practice</button>}</div></div></section>;
 }
}
