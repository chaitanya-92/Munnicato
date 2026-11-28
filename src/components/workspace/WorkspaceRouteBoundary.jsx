import React from 'react';

// A failed lazy page must not unmount the sidebar, session or guided tour.
export default class WorkspaceRouteBoundary extends React.Component {
 state={route:this.props.route,recoveryVersion:this.props.recoveryVersion,failed:false};
 static getDerivedStateFromProps(props,state){return props.route===state.route&&props.recoveryVersion===state.recoveryVersion?null:{route:props.route,recoveryVersion:props.recoveryVersion,failed:false};}
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error){console.error('[Munnicato] Workspace route failed:',error?.name||'UnknownError');}
 render(){
  if(!this.state.failed)return this.props.children;
  return <section className="workspace-route-recovery" data-workspace-route-error={this.props.route} role="alert">
    <h2>This page could not load</h2><p>Your saved practice data is unchanged. Try another page, or reload if the problem persists.</p>
    <div><button type="button" className="btn btn-outline" onClick={this.props.onBack}>Daily Practice</button><button type="button" className="btn btn-primary" onClick={()=>window.location.reload()}>Reload workspace</button></div>
  </section>;
 }
}
