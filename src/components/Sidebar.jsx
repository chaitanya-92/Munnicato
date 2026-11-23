import React, { useEffect, useRef } from 'react';
import { X, Mic2 } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';
import Logo from './Logo.jsx';

const NAV_GROUPS = [
  { label: 'Practice', items: ['studio', 'voice', 'coach', 'topics'] },
  { label: 'Learn', items: ['vocabulary', 'questions'] },
  { label: 'Your activity', items: ['insights', 'recordings', 'audio-recordings'] },
  { label: 'Account', items: ['settings'] },
];

export function NavigationLinks({ view, navigate, collapsed = false, onNavigated }) {
  return (
    <nav aria-label="Main navigation" className="sidebar-navigation">
      {NAV_GROUPS.map((group, groupIndex) => (
        <section className="sidebar-group" key={group.label} aria-label={group.label}>
          {!collapsed && <p className="sidebar-group-label">{group.label}</p>}
          {collapsed && <span className="sidebar-group-divider" aria-hidden="true" />}
          <ul className="menu sidebar-group-items p-0 gap-1" aria-label={group.label}>
            {group.items.map((id, itemIndex) => {
              const item = NAV_ITEMS.find((entry) => entry.id === id);
              if (!item) return null;
              const { label, description, icon: Icon } = item;
              const active = view === id;
              return (
                <li
                  key={id}
                  className={'sidebar-nav-entry ' + (collapsed ? 'tooltip tooltip-right' : '')}
                  data-tip={collapsed ? label + ' · ' + description : undefined}
                  style={{ '--nav-index': groupIndex * 4 + itemIndex }}
                >
                  <button
                    type="button"
                    className={'sidebar-nav-item ' + (active ? 'is-active menu-active' : '')}
                    aria-label={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    title={!collapsed ? description : undefined}
                    onClick={() => {
                      const result = navigate(id);
                      if (result !== false) onNavigated?.();
                    }}
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      className="sidebar-nav-icon"
                      aria-hidden="true"
                    />
                    {!collapsed && <span className="sidebar-nav-label">{label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}

function SidebarHeader({ collapsed, navigate }) {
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
    </div>
  );
}

export default function Sidebar({ view, navigate, collapsed, mobileOpen, setMobileOpen }) {
  const closeRef = useRef(null);
  const drawerId = 'munnicato-mobile-navigation';

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <aside
        id="desktop-workspace-navigation"
        aria-label="Workspace navigation"
        className={'sidebar-desktop ' + (collapsed ? 'is-collapsed' : '')}
      >
        <SidebarHeader collapsed={collapsed} navigate={navigate} />
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} />
      </aside>

      <div className="drawer sidebar-mobile-layer md:hidden">
        <input
          id={drawerId}
          type="checkbox"
          className="drawer-toggle"
          checked={mobileOpen}
          onChange={(event) => setMobileOpen(event.target.checked)}
          aria-label="Mobile navigation drawer"
        />
        <div className="drawer-content" aria-hidden="true" />
        <div className="drawer-side">
          <label htmlFor={drawerId} className="drawer-overlay" aria-label="Close navigation" />
          {mobileOpen && (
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
                  className="btn btn-ghost btn-sm btn-square"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close sidebar"
                >
                  <X size={18} />
                </button>
              </div>
              <NavigationLinks
                view={view}
                navigate={navigate}
                onNavigated={() => setMobileOpen(false)}
              />
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
