import React, { useEffect, useRef } from 'react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';

const NAV_GROUPS = [
  { label: 'Practice', items: ['studio', 'voice', 'coach'] },
  { label: 'Learn', items: ['vocabulary', 'questions'] },
  { label: 'Your activity', items: ['insights', 'recordings'] },
];

function NavigationLinks({ view, navigate, collapsed = false, onNavigated }) {
  return (
    <nav aria-label="Main navigation" className="sidebar-navigation min-h-0 flex-1 px-3 py-3">
      {NAV_GROUPS.map((group, index) => (
        <div key={group.label} className={index ? 'mt-4' : ''}>
          {!collapsed && (
            <p className="sidebar-group-label px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.13em] text-base-content/45">
              {group.label}
            </p>
          )}
          {collapsed && index > 0 && <div className="mx-2 my-2 border-t border-base-300" />}
          <ul className="menu menu-sm w-full gap-0.5 p-0">
            {group.items.map((id) => {
              const item = NAV_ITEMS.find((entry) => entry.id === id);
              if (!item) return null;
              const { label, icon: Icon } = item;
              const active = view === id;
              return (
                <li key={id} className="w-full">
                  <button
                    type="button"
                    aria-label={collapsed ? label : undefined}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? label : undefined}
                    className={
                      'sidebar-nav-item group relative flex min-h-10 w-full items-center rounded-lg ' +
                      'border-0 shadow-none transition-colors duration-150 ' +
                      (collapsed ? 'justify-center !px-0 !py-2' : 'gap-3 !px-3 !py-2') +
                      (active
                        ? ' !bg-primary/10 !text-primary font-semibold'
                        : ' !bg-transparent text-base-content/70 hover:!bg-base-200/80 hover:!text-base-content')
                    }
                    onClick={() => {
                      const result = navigate(id);
                      if (result !== false) onNavigated?.();
                    }}
                  >
                    <Icon size={18} strokeWidth={1.8} className="shrink-0" aria-hidden="true" />
                    {!collapsed && (
                      <span className="min-w-0 flex-1 truncate text-left text-[13px]">{label}</span>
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
        </div>
      ))}
    </nav>
  );
}

function SidebarHeader({ collapsed, toggleCollapsed }) {
  return (
    <div
      className={
        'flex h-14 shrink-0 items-center border-b border-base-300 ' +
        (collapsed ? 'justify-center' : 'justify-between px-3.5')
      }
    >
      {!collapsed && (
        <span className="px-1 text-[10px] font-bold uppercase tracking-[0.13em] text-base-content/55">
          Workspace
        </span>
      )}
      <button
        type="button"
        className="btn btn-ghost btn-square btn-sm text-base-content/60 hover:bg-base-200"
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>
    </div>
  );
}

/** Fixed-height sidebar; only page content scrolls. A compact icon rail replaces the full panel. */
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

  return (
    <>
      <aside
        aria-label="Workspace navigation"
        className={
          'sidebar-desktop sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 self-start ' +
          'flex-col overflow-hidden border-r border-base-300 bg-base-100 ' +
          'transition-[width] duration-200 ease-out md:flex ' +
          (collapsed ? 'w-16' : 'w-60')
        }
      >
        <SidebarHeader collapsed={collapsed} toggleCollapsed={toggleCollapsed} />
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} />
        {!collapsed && (
          <div className="mt-auto shrink-0 border-t border-base-300 px-5 py-3 text-[10px] text-base-content/40">
            Your communication workspace
          </div>
        )}
      </aside>

      {mobileOpen && (
        <div className="drawer drawer-open fixed inset-0 z-[80] md:hidden" role="presentation">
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
              className="flex h-full w-[min(86vw,290px)] flex-col overflow-hidden border-r border-base-300 bg-base-100"
            >
              <div className="flex h-16 shrink-0 items-center justify-between border-b border-base-300 px-4">
                <span className="text-sm font-semibold">Munnicato</span>
                <button
                  type="button"
                  ref={closeRef}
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
