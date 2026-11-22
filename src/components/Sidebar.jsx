import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { NAV_ITEMS } from '../config/navigation.js';

function SidebarNavigation({ view, navigate, collapsed = false, onNavigate }) {
  return (
    <nav aria-label="Main navigation" className="menu menu-sm w-full gap-1 p-2">
      {NAV_ITEMS.map(({ id, label, icon: Icon, description }) => (
        <button
          key={id}
          type="button"
          onClick={() => {
            navigate(id);
            onNavigate?.();
          }}
          className={
            'flex min-h-11 items-center gap-3 rounded-lg text-left ' +
            (view === id
              ? 'active bg-primary/10 text-primary font-semibold'
              : 'text-base-content/70 hover:bg-base-200')
          }
          aria-current={view === id ? 'page' : undefined}
          title={collapsed ? label : undefined}
        >
          <Icon size={18} className="shrink-0" />
          {!collapsed && (
            <span className="min-w-0 flex-1">
              <span className="block text-sm leading-5">{label}</span>
              <span className="block text-[11px] font-normal opacity-65">{description}</span>
            </span>
          )}
          {view === id && !collapsed && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
        </button>
      ))}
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
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [mobileOpen, setMobileOpen]);

  return (
    <>
      <aside
        className={
          'hidden md:flex shrink-0 flex-col border-r border-base-300 bg-base-100 transition-[width] duration-200 ' +
          (collapsed ? 'w-[70px]' : 'w-[218px]')
        }
        aria-label="Sidebar"
      >
        <div
          className={
            'flex items-center border-b border-base-300 h-14 ' +
            (collapsed ? 'justify-center' : 'justify-between px-4')
          }
        >
          {!collapsed && (
            <span className="text-[10px] font-bold uppercase tracking-[.16em] text-base-content/45">
              Workspace
            </span>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            onClick={toggleCollapsed}
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>
        </div>
        <SidebarNavigation view={view} navigate={navigate} collapsed={collapsed} />
      </aside>

      <div className={'drawer drawer-end md:hidden ' + (mobileOpen ? 'sidebar-mobile-open' : '')}>
        <input
          id="munnicato-nav-drawer"
          type="checkbox"
          className="drawer-toggle"
          checked={mobileOpen}
          onChange={(event) => setMobileOpen(event.target.checked)}
        />
        <div className="drawer-side z-[90]">
          <label
            htmlFor="munnicato-nav-drawer"
            aria-label="Close navigation"
            className="drawer-overlay"
          />
          <aside className="bg-base-100 min-h-full w-72 border-l border-base-300">
            <div className="flex items-center justify-between px-4 h-16 border-b border-base-300">
              <span className="font-semibold text-base">Munnicato</span>
              <button
                type="button"
                className="btn btn-ghost btn-square btn-sm"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>
            <SidebarNavigation
              view={view}
              navigate={navigate}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
