import React from 'react';
import ActionMenu from './ui/ActionMenu.jsx';
import {
  ArrowRight,
  LogOut,
  Menu,
  UserRound,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  Bell,
  SunMoon,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { NAV_ITEMS } from '../config/navigation.js';

export default function Header({
  status,
  logout,
  navigate,
  openSidebar,
  collapsed,
  toggleCollapsed,
  navigationMode = 'sidebar',
  view,
  onOpenSettingsCategory,
}) {
  const currentPage = NAV_ITEMS.find((item) => item.id === view);
  const person = status?.user;
  const initial = (person?.name || person?.email || 'U').trim().charAt(0).toUpperCase();

  const openSettings = () => navigate('settings');

  return (
    <header
      className="workspace-topbar navbar sticky top-0 z-40 border-b border-base-300 bg-base-100/95 backdrop-blur-md px-3 sm:px-4 md:px-5"
      aria-label="Workspace header"
    >
      <div className="navbar-start min-w-0 gap-2 sm:gap-3">
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square md:hidden"
          aria-label="Open navigation sidebar"
          onClick={openSidebar}
        >
          <Menu size={18} />
        </button>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="logo-link md:hidden"
          aria-label="Munnicato home"
        >
          <Logo />
        </button>
        <div className="topbar-location hidden min-w-0 items-center gap-3 md:flex">
          {navigationMode === 'sidebar' && (
            <button
              type="button"
              className="topbar-sidebar-toggle"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!collapsed}
              aria-controls="desktop-workspace-navigation"
              onClick={toggleCollapsed}
            >
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
          )}
          <button
            type="button"
            className="topbar-breadcrumb-root topbar-brand-home"
            onClick={() => navigate('welcome')}
            aria-label="Open Munnicato landing page"
          >
            Munnicato
          </button>
          <span className="topbar-breadcrumb-divider" aria-hidden="true">
            /
          </span>
          <span className="topbar-breadcrumb-page">{currentPage?.label || 'Studio'}</span>
        </div>
      </div>
      <div className="navbar-center hidden lg:flex" />
      <div className="navbar-end topbar-account-slot gap-2 sm:gap-3" aria-busy={status === null}>
        {status === null ? (
          <span
            className="topbar-account-loading"
            role="status"
            aria-label="Checking your sign-in status"
          >
            <span className="topbar-account-loading-dot" aria-hidden="true" />
            <span className="topbar-account-loading-avatar" aria-hidden="true" />
            <span className="sr-only">Checking your sign-in status</span>
          </span>
        ) : status?.connected ? (
          <>
            <span
              className="tooltip tooltip-bottom header-connection-indicator"
              data-tip="Google Drive connected"
              aria-label="Google Drive connected"
            >
              <span className="header-connection-dot" aria-hidden="true" />
            </span>
            <ActionMenu label="Open profile" menuLabel="Profile" semanticMenu resetKey={view} minWidth={248} triggerClassName="btn btn-ghost btn-sm profile-trigger" trigger={open=><>{person?.picture?<img src={person.picture} referrerPolicy="no-referrer" alt="" className="profile-avatar"/>:<span className="profile-avatar profile-initial" aria-hidden="true">{initial}</span>}<ChevronDown className={'profile-chevron '+(open?'is-open':'')} size={14}/></>} header={<><div className="profile-identity"><span className="profile-identity-icon"><UserRound size={18}/></span><div className="min-w-0"><p className="truncate font-semibold text-sm">{person?.name||'Signed in'}</p><p className="truncate text-xs text-base-content/60">{person?.email||'Google account'}</p></div></div><div className="profile-account-status"><span className="h-2 w-2 rounded-full bg-success"/>Google Drive connected</div></>} items={[
              {icon:Settings2,label:'Settings',onClick:openSettings},
              {icon:Bell,label:'Learning pop-ups',onClick:()=>onOpenSettingsCategory?.('companion')},
              {icon:SunMoon,label:'Theme and appearance',onClick:()=>onOpenSettingsCategory?.('appearance')},
              {icon:LogOut,label:'Sign out',onClick:logout,danger:true}
            ]}/>
          </>
        ) : status && !status.oauthConfigured ? (
          <button type="button" className="btn btn-primary btn-sm" disabled>
            Sign in <ArrowRight size={15} />
          </button>
        ) : (
          <a href="/auth/google" className="btn btn-primary btn-sm">
            Sign in <ArrowRight size={15} />
          </a>
        )}
      </div>
    </header>
  );
}
