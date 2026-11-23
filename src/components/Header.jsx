import React, { useEffect, useRef, useState } from 'react';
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
  BellOff,
} from 'lucide-react';
import Logo from './Logo.jsx';
import { NAV_ITEMS } from '../config/navigation.js';
function Header({
  status,
  logout,
  navigate,
  openSidebar,
  collapsed,
  toggleCollapsed,
  view,
  nudgesEnabled = false,
  settingsLoading = false,
  toggleNudges,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  useEffect(() => {
    if (!profileOpen) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') setProfileOpen(false);
      if (event.type === 'pointerdown' && !profileRef.current?.contains(event.target))
        setProfileOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [profileOpen]);
  const currentPage = NAV_ITEMS.find((item) => item.id === view);
  const person = status?.user;
  const initial = (person?.name || person?.email || 'U').trim().charAt(0).toUpperCase();
  return (
    <header className="workspace-topbar sticky top-0 z-40 navbar min-h-16 h-16 bg-base-100/95 backdrop-blur border-b border-base-300 px-3 sm:px-4 md:px-5">
      <div className="w-full flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square md:hidden"
          onClick={openSidebar}
          aria-label="Open navigation sidebar"
        >
          <Menu size={19} />
        </button>
        <button
          type="button"
          onClick={() => navigate('studio')}
          className="logo-link inline-flex items-center px-0 bg-transparent border-0 shadow-none md:hidden"
        >
          <Logo />
        </button>
        <div className="topbar-location hidden min-w-0 items-center gap-3 md:flex">
          <button
            type="button"
            className="topbar-sidebar-toggle"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            aria-controls="desktop-workspace-navigation"
            onClick={toggleCollapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen size={17} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={17} aria-hidden="true" />
            )}
          </button>
          <span className="topbar-breadcrumb-root">Munnicato</span>
          <span className="topbar-breadcrumb-divider" aria-hidden="true">
            /
          </span>
          <span className="topbar-breadcrumb-page">{currentPage?.label || 'Studio'}</span>
        </div>
        <div className="flex-1" />
        {status?.connected ? (
          <div className="flex items-center gap-3">
            <span
              className="header-connection-indicator"
              title="Google Drive connected"
              aria-label="Google Drive connected"
            >
              <span className="header-connection-dot" aria-hidden="true" />
            </span>
            <div className="profile-menu" ref={profileRef}>
              <button
                type="button"
                className="profile-trigger"
                aria-label="Open profile"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
                title="Your profile"
              >
                {person?.picture ? (
                  <img
                    src={person.picture}
                    referrerPolicy="no-referrer"
                    alt=""
                    className="profile-avatar"
                  />
                ) : (
                  <span className="profile-avatar profile-initial" aria-hidden="true">
                    {initial}
                  </span>
                )}
                <ChevronDown size={14} aria-hidden="true" />
              </button>
              {profileOpen && (
                <div className="profile-popover" role="menu" aria-label="Profile">
                  <div className="profile-identity">
                    <span className="profile-identity-icon">
                      <UserRound size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-sm">
                        {person?.name || 'Signed in'}
                      </p>
                      <p className="truncate text-xs text-base-content/60">
                        {person?.email || 'Google account'}
                      </p>
                    </div>
                  </div>
                  <div className="profile-account-status">
                    <span className="h-2 w-2 rounded-full bg-success" /> Google Drive connected
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    className="profile-logout profile-settings-link"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('settings');
                    }}
                  >
                    <Settings2 size={16} /> Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="profile-logout profile-settings-link"
                    disabled={settingsLoading}
                    onClick={() => {
                      toggleNudges?.();
                      setProfileOpen(false);
                    }}
                  >
                    {nudgesEnabled ? <BellOff size={16} /> : <Bell size={16} />}
                    {nudgesEnabled ? 'Turn off learning pop-ups' : 'Turn on learning pop-ups'}
                  </button>
                  <div className="profile-settings-divider" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="profile-logout"
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : status && !status.oauthConfigured ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled
            title="Google OAuth is not configured"
          >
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

export default Header;
