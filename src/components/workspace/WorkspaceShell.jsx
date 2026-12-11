import React from 'react';
import '../../styles/workspace-scrolling.css';
import Header from '../Header.jsx';
import Sidebar from '../Sidebar.jsx';
import {StudioMotionProvider} from '../motion/StudioMotionPolicy.jsx';
import {studioMotionPolicy} from '../motion/studioMotionPolicy.js';
import {RoutePrefetchContext} from './RoutePrefetchContext.jsx';
const DockNavigation=React.lazy(()=>import('../reactbits/DockNavigation.jsx'));

// Shared workspace chrome: domain runtimes own session and route state.
// No domain route registry is imported here.
export default function WorkspaceShell({theme,motionIntensity,navigationMode,sidebarCollapsed,tooltipEnabled,view,navigate,status,logout,mobileNavOpen,setMobileNavOpen,setSidebarCollapsed,onOpenSettingsCategory,onOpenTour,tourDisabled,prefetchRoute,children,overlays}){
 return <RoutePrefetchContext.Provider value={prefetchRoute}>
    <StudioMotionProvider intensity={motionIntensity}>
    <div
      data-theme={theme}
      data-studio-motion={motionIntensity===0?'off':'on'}
      style={studioMotionPolicy(motionIntensity).css}
      className={
        'workspace-shell min-h-screen' +
        (navigationMode === 'dock' ? ' shell-dock' : sidebarCollapsed ? ' shell-collapsed' : '')
      }
      data-tooltips={tooltipEnabled ? 'on' : 'off'}
    >
      <Header
        onOpenSettingsCategory={onOpenSettingsCategory}
        status={status}
        onOpenTour={onOpenTour}
        tourDisabled={tourDisabled}
        logout={logout}
        navigate={navigate}
        openSidebar={() => setMobileNavOpen(true)}
        collapsed={sidebarCollapsed}
        toggleCollapsed={() => setSidebarCollapsed((previous) => !previous)}
        navigationMode={navigationMode}
        view={view}
      />
      <Sidebar
        view={view}
        navigate={navigate}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileNavOpen}
        setMobileOpen={setMobileNavOpen}
      />
      {navigationMode === 'dock' && (
        <React.Suspense fallback={null}>
          <DockNavigation
            view={view}
            navigate={navigate}
            intensity={motionIntensity}
            showLabels={tooltipEnabled}
          />
        </React.Suspense>
      )}
      <main id="home" tabIndex={0} aria-label="Workspace content" className="min-w-0 flex-1 px-4 pb-6 sm:px-5 lg:px-6 xl:px-8">
        {children}
      </main>
      {overlays}
    </div>
    </StudioMotionProvider>
 </RoutePrefetchContext.Provider>;
}
