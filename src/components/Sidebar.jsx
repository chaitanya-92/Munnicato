import React, { useEffect, useRef } from 'react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';

/** Shared navigation for desktop and the daisyUI mobile drawer. */
function NavigationLinks({ view, navigate, collapsed = false, onNavigated }) {
  return (
    <nav aria-label="Main navigation" className="px-2 py-3">
      <ul className="menu menu-sm w-full gap-1 p-0">
        {NAV_ITEMS.map(({ id, label, icon: Icon, description }) => (
          <li key={id}>
            <button
              type="button"
              className={
                'min-h-11 flex items-center rounded-lg gap-3 transition-colors ' +
                (view === id
                  ? 'menu-active !bg-primary/10 !text-primary font-semibold'
                  : 'text-base-content/70 hover:bg-base-200 hover:text-base-content') +
                (collapsed ? ' justify-center px-0' : '')
              }
              aria-current={view === id ? 'page' : undefined}
              title={collapsed ? label : undefined}
              onClick={() => {
                const didNavigate = navigate(id);
                if (didNavigate !== false) onNavigated?.();
              }}
            >
              <Icon size={18} aria-hidden="true" className="shrink-0" />
              {!collapsed && (
                <span className="flex-1 min-w-0 text-left">
                  <span className="block text-sm leading-5">{label}</span>
                  <span className="block text-[11px] leading-4 font-normal opacity-60">
                    {description}
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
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
    const previous = document.activeElement;
    const onEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onEscape);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onEscape);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <aside
        aria-label="Workspace navigation"
        className={
          'hidden md:flex shrink-0 flex-col self-stretch border-r border-base-300 bg-base-100 ' +
          'transition-[width] duration-200 ' +
          (collapsed ? 'w-[68px]' : 'w-[224px]')
        }
      >
        <div
          className={
            'flex items-center h-14 border-b border-base-300 ' +
            (collapsed ? 'justify-center' : 'justify-between px-4')
          }
        >
          {!collapsed && (
            <span className="text-[10px] font-semibold tracking-widest uppercase text-base-content/50">
              Workspace
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-square btn-sm"
            onClick={toggleCollapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        </div>
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} />
      </aside>

      {mobileOpen && (
        <div
          className="drawer drawer-end drawer-open fixed inset-0 z-[80] md:hidden"
          role="presentation"
        >
          <input
            id="munnicato-nav-drawer"
            type="checkbox"
            className="drawer-toggle"
            checked
            readOnly
          />
          <div className="drawer-side">
            <button
              type="button"
              className="drawer-overlay"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            />
            <aside
              className="bg-base-100 min-h-full w-[min(86vw,290px)] border-l border-base-300"
              aria-label="Mobile navigation"
            >
              <div className="flex h-16 items-center justify-between gap-2 px-4 border-b border-base-300">
                <span className="text-sm font-semibold">Munnicato</span>
                <button
                  ref={closeRef}
                  type="button"
                  className="btn btn-ghost btn-square btn-sm"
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
          </div>
        </div>
      )}
    </>
  );
}
