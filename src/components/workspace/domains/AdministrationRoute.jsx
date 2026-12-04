import React from 'react';
import ProductLoader from '../../ui/ProductLoader.jsx';
import AppToast from '../../AppToast.jsx';
const AdminView=React.lazy(()=>import('../../../views/AdminView.jsx'));
export default function AdministrationRoute({status,theme,navigate,logout,error,message,dismissToast}){
  return <div data-theme={theme}><React.Suspense fallback={<ProductLoader label="Preparing administration"/>}>{status?.admin===true?<><AdminView onExit={()=>navigate('studio')} onLogout={logout}/><AppToast error={error} message={message} onDismiss={dismissToast}/></>:<main className="p-6 max-w-lg mx-auto"><h1 className="text-xl font-semibold">Administrator access required</h1><p className="my-3">This area is available only to authorized administrators.</p><button className="btn btn-primary" onClick={()=>navigate('studio')}>Back to workspace</button><a className="btn btn-ghost" href="/auth/google?next=admin">Sign in with another account</a></main>}</React.Suspense></div>;
}
