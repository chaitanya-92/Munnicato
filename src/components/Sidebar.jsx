import React, { useEffect, useId, useRef, useState } from 'react';
import { LayoutGroup } from 'motion/react';
import { SlidingIndicator } from './motion/PremiumMotion.jsx';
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
  const groupId = useId();
  const [hovered, setHovered] = useState(null);
  return (
    <LayoutGroup id={'sidebar-' + groupId}>
      <nav
        aria-label="Main navigation"
        className="sidebar-navigation"
        onPointerLeave={() => setHovered(null)}
      >
        {NAV_GROUPS.map((group, groupIndex) => (
          <section className="sidebar-group" key={group.label} aria-label={group.label}>
            <p className="sidebar-group-label" aria-hidden={collapsed}>
              {group.label}
            </p>
            <span className="sidebar-group-divider" aria-hidden="true" />
            <ul className="menu sidebar-group-items p-0 gap-1" aria-label={group.label}>
              {group.items.map((id, itemIndex) => {
                const item = NAV_ITEMS.find((entry) => entry.id === id);
                if (!item) return null;
                const { label, icon: Icon } = item;
                const active = view === id;
                return (
                  <li
                    key={id}
                    className="sidebar-nav-entry"
                    style={{ '--nav-index': groupIndex * 4 + itemIndex }}
                  >
                    <button
                      type="button"
                      className={'sidebar-nav-item motion-pill-item ' + (active ? 'is-active' : '')}
                      aria-label={collapsed ? label : undefined}
                      aria-current={active ? 'page' : undefined}
                      onPointerEnter={(event) => {
                        if (event.pointerType !== 'touch') setHovered(id);
                      }}
                      onFocus={() => setHovered(id)}
                      onBlur={() => setHovered(null)}
                      onClick={() => {
                        const result = navigate(id);
                        if (result !== false) onNavigated?.();
                      }}
                    >
                      <SlidingIndicator
                        active={active}
                        hovered={hovered === id}
                        rounded={collapsed}
                      />
                      <span className="motion-pill-content">
                        <Icon
                          size={18}
                          strokeWidth={1.8}
                          className="sidebar-nav-icon"
                          aria-hidden="true"
                        />
                        <span className="sidebar-nav-label" aria-hidden={collapsed}>
                          {label}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </nav>
    </LayoutGroup>
  );
}

function SidebarHeader({ collapsed, navigate }) {
  return (
    <div className="sidebar-header">
      <button
        type="button"
        className="sidebar-brand logo-link"
        onClick={() => navigate('welcome')}
        aria-label="Munnicato home"
      >
        <span className="sidebar-logo-expanded" aria-hidden={collapsed}>
          <Logo />
        </span>
        <span className="sidebar-logo-compact" aria-hidden={!collapsed}>
          <span className="brand-mark sidebar-brand-icon">
            <Mic2 size={17} aria-hidden="true" />
          </span>
        </span>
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
