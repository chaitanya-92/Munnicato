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
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const close = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') setProfileOpen(false);
      if (event.type === 'pointerdown' && !profileRef.current?.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', close);
      document.removeEventListener('pointerdown', close);
    };
  }, [profileOpen]);

  useEffect(() => setProfileOpen(false), [view]);

  const currentPage = NAV_ITEMS.find((item) => item.id === view);
  const person = status?.user;
  const initial = (person?.name || person?.email || 'U').trim().charAt(0).toUpperCase();

  const openSettings = () => {
    if (navigate('settings') !== false) setProfileOpen(false);
  };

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
            <div
              ref={profileRef}
              className={
                'dropdown dropdown-end profile-menu ' + (profileOpen ? 'dropdown-open' : '')
              }
            >
              <button
                type="button"
                className="btn btn-ghost btn-sm profile-trigger"
                aria-label="Open profile"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((value) => !value)}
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
                <ChevronDown
                  className={'profile-chevron ' + (profileOpen ? 'is-open' : '')}
                  size={14}
                />
              </button>
              {profileOpen && (
                <div
                  className="dropdown-content profile-popover"
                  role="menu"
                  aria-label="Profile"
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                      const entries = [
                        ...event.currentTarget.querySelectorAll('[role="menuitem"]:not(:disabled)'),
                      ];
                      const index = entries.indexOf(document.activeElement);
                      const delta = event.key === 'ArrowDown' ? 1 : -1;
                      if (entries.length) {
                        event.preventDefault();
                        entries[(index + delta + entries.length) % entries.length].focus();
                      }
                    }
                  }}
                >
                  <div
                    className="profile-identity dropdown-reveal-item"
                    style={{ '--menu-index': 0 }}
                  >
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
                  <div
                    className="profile-account-status dropdown-reveal-item"
                    style={{ '--menu-index': 1 }}
                  >
                    <span className="h-2 w-2 rounded-full bg-success" />
                    Google Drive connected
                  </div>
                  <ul className="menu menu-sm w-full p-0 gap-1" aria-label="Account actions">
                    {[
                      { icon: Settings2, label: 'Settings', action: openSettings },
                      { icon: Bell, label: 'Learning pop-ups', action: openSettings },
                      { icon: SunMoon, label: 'Theme and appearance', action: openSettings },
                      {
                        icon: LogOut,
                        label: 'Sign out',
                        action: () => {
                          setProfileOpen(false);
                          logout();
                        },
                        danger: true,
                      },
                    ].map(({ icon: Icon, label, action, danger }, index) => (
                      <li
                        className="dropdown-reveal-item"
                        style={{ '--menu-index': index + 2 }}
                        key={label}
                      >
                        <button
                          type="button"
                          role="menuitem"
                          className={'profile-menu-action ' + (danger ? 'text-error' : '')}
                          onClick={action}
                        >
                          <Icon size={15} aria-hidden="true" /> {label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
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
