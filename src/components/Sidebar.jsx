import React, { useEffect, useRef } from 'react';
import { PanelLeftClose, PanelLeftOpen, X, Mic2 } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';
import Logo from './Logo.jsx';

const NAV_GROUPS = [
  { label: 'Practice', items: ['studio', 'voice', 'coach'] },
  { label: 'Learn', items: ['vocabulary', 'questions'] },
  { label: 'Your activity', items: ['insights', 'recordings'] },
];

/**
 * Navigation deliberately does not use daisyUI's .menu/.btn classes:
 * those component selectors add their own grid, padding and min-width rules,
 * which caused the icon rail to render differently from the expanded sidebar.
 */
function NavigationLinks({ view, navigate, collapsed = false, onNavigated }) {
  return (
    <nav aria-label="Main navigation" className="sidebar-navigation">
      {NAV_GROUPS.map((group) => (
        <div className="sidebar-group" key={group.label}>
          {!collapsed && <p className="sidebar-group-label">{group.label}</p>}
          {collapsed && <span className="sidebar-group-divider" aria-hidden="true" />}
          <div className="sidebar-group-items">
            {group.items.map((id) => {
              const item = NAV_ITEMS.find((entry) => entry.id === id);
              if (!item) return null;
              const { label, icon: Icon } = item;
              const active = view === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={'sidebar-nav-item' + (active ? ' is-active' : '')}
                  aria-label={collapsed ? label : undefined}
                  aria-current={active ? 'page' : undefined}
                  title={collapsed ? label : undefined}
                  onClick={() => {
                    const result = navigate(id);
                    if (result !== false) onNavigated?.();
                  }}
                >
                  <Icon
                    size={19}
                    strokeWidth={1.9}
                    className="sidebar-nav-icon"
                    aria-hidden="true"
                  />
                  {!collapsed && <span className="sidebar-nav-label">{label}</span>}
                  {active && !collapsed && (
                    <span className="sidebar-active-dot" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

function SidebarHeader({ collapsed, toggleCollapsed, navigate }) {
  return (
    <div className="sidebar-header">
      <button
        type="button"
        className="sidebar-brand logo-link"
        onClick={() => navigate('studio')}
        aria-label="Munnicato home"
        title="Munnicato home"
      >
        {collapsed ? (
          <span className="brand-mark sidebar-brand-icon">
            <Mic2 size={17} aria-hidden="true" />
          </span>
        ) : (
          <Logo />
        )}
      </button>
      <button
        type="button"
        className="sidebar-toggle sidebar-edge-toggle"
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
      </button>
    </div>
  );
}

export default function Sidebar({
  view,
  navigate,
  collapsed,
  toggleCollapsed,
  mobileOpen,
  setMobileOpen,
}) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousFocus = document.activeElement;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [mobileOpen, setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      <aside
        aria-label="Workspace navigation"
        className={'sidebar-desktop' + (collapsed ? ' is-collapsed' : '')}
      >
        <SidebarHeader
          collapsed={collapsed}
          toggleCollapsed={toggleCollapsed}
          navigate={navigate}
        />
        {!collapsed && <span className="sidebar-workspace-label">Workspace</span>}
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} />
      </aside>

      {mobileOpen && (
        <div className="sidebar-mobile-layer md:hidden">
          <button
            type="button"
            className="sidebar-mobile-overlay"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          />
          <aside aria-label="Mobile navigation" className="sidebar-mobile-panel">
            <div className="sidebar-mobile-header">
              <button
                type="button"
                className="logo-link"
                onClick={() => {
                  navigate('studio');
                  setMobileOpen(false);
                }}
                aria-label="Munnicato home"
              >
                <Logo />
              </button>
              <button
                type="button"
                ref={closeRef}
                className="sidebar-toggle"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={19} />
              </button>
            </div>
            <NavigationLinks
              view={view}
              navigate={navigate}
              onNavigated={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}
    </>
  );
}
