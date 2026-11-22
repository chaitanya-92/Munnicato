import React, { useEffect, useRef } from 'react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';

/**
 * One shared set of links for the fixed desktop rail and the mobile daisyUI drawer.
 * When collapsed, the icon remains centered and each item keeps an accessible label.
 */
function NavigationLinks({ view, navigate, collapsed = false, onNavigated }) {
  return (
    <nav aria-label="Main navigation" className="min-h-0 flex-1 px-2 py-2">
      <ul className="menu menu-sm w-full gap-1 p-0">
        {NAV_ITEMS.map(({ id, label, icon: Icon, description }) => {
          const active = view === id;
          return (
            <li key={id} className="w-full">
              <button
                type="button"
                className={
                  'group relative flex w-full items-center gap-3 rounded-lg border border-transparent ' +
                  'transition-colors duration-150 min-h-11 ' +
                  (collapsed ? 'justify-center !p-0' : 'px-3 py-1.5 text-left ') +
                  (active
                    ? '!bg-primary/10 !text-primary font-semibold'
                    : '!bg-transparent text-base-content/70 hover:!bg-base-200 hover:!text-base-content')
                }
                aria-label={collapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                title={collapsed ? label : undefined}
                onClick={() => {
                  const navigated = navigate(id);
                  if (navigated !== false) onNavigated?.();
                }}
              >
                <Icon size={18} strokeWidth={1.85} className="shrink-0" aria-hidden="true" />
                {!collapsed && (
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-[13px] leading-5">{label}</span>
                    <span className="truncate text-[10px] font-normal leading-4 text-base-content/45">
                      {description}
                    </span>
                  </span>
                )}
                {active && !collapsed && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarHeader({ collapsed, toggleCollapsed }) {
  return (
    <div
      className={
        'flex h-14 shrink-0 items-center border-b border-base-300 ' +
        (collapsed ? 'justify-center' : 'justify-between px-3')
      }
    >
      {!collapsed && (
        <span className="px-1 text-[10px] font-bold uppercase tracking-[0.16em] text-base-content/45">
          Workspace
        </span>
      )}
      <button
        type="button"
        className="btn btn-ghost btn-sm btn-square text-base-content/65 hover:bg-base-200"
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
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
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', handleEscape);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <aside
        aria-label="Workspace navigation"
        className={
          'sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 flex-col overflow-hidden ' +
          'self-start border-r border-base-300 bg-base-100 transition-[width] duration-200 ease-out md:flex ' +
          (collapsed ? 'w-[68px]' : 'w-[224px]')
        }
      >
        <SidebarHeader collapsed={collapsed} toggleCollapsed={toggleCollapsed} />
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} />
        {!collapsed && (
          <div className="shrink-0 px-4 pb-4 pt-2 text-[10px] text-base-content/35">
            Your practice workspace
          </div>
        )}
      </aside>

      {mobileOpen && (
        <div className="drawer drawer-end drawer-open fixed inset-0 z-[80] md:hidden">
          <input className="drawer-toggle" type="checkbox" checked readOnly aria-hidden="true" />
          <div className="drawer-side">
            <button
              type="button"
              className="drawer-overlay"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
            <aside
              aria-label="Mobile navigation"
              className="flex h-full w-[min(84vw,290px)] flex-col overflow-hidden border-l border-base-300 bg-base-100"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-base-300 px-4">
                <span className="text-sm font-semibold">Munnicato</span>
                <button
                  ref={closeRef}
                  type="button"
                  className="btn btn-ghost btn-sm btn-square"
                  aria-label="Close sidebar"
                  onClick={() => setMobileOpen(false)}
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
