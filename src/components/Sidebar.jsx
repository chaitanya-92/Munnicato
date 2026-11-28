import { lockOverlayScroll } from '../lib/overlayScrollLock.js';
import React, { useEffect, useId, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { SlidingIndicator } from './motion/PremiumMotion.jsx';
import { X, Mic2, ChevronDown, Search } from 'lucide-react';
import { SIDEBAR_GROUPS, navigationItem, containsRoute, filterSidebar } from '../config/navigation.js';
import SearchField from './ui/SearchField.jsx';
import SelectControl from './ui/SelectControl.jsx';
import Logo from './Logo.jsx';
import { prefetchWorkspaceRoute } from '../config/workspaceRoutes.js';

// The existing indicator remains shared across every visible row.
function SidebarNode({node,view,collapsed,searching,openNodes,setOpenNodes,hovered,setHovered,navigate,onNavigated,depth=0}){
 const item=navigationItem(node.id),Icon=item.icon;
 const hasChildren=node.children.length>0,expanded=!collapsed&&hasChildren&&(searching||Boolean(openNodes[node.id]));
 const active=view===node.id||(!expanded&&containsRoute(node,view));
 const disclosureId=useId();
 return <li className={'sidebar-nav-entry sidebar-tree-node '+(depth?'sidebar-tree-child':'')}>
  <div className="sidebar-tree-row">
   <button type="button" className={'sidebar-nav-item motion-pill-item '+(active?'is-active':'')} aria-label={item.label} aria-current={active?'page':undefined} title={collapsed?item.label:undefined}
    onPointerEnter={event=>{if(event.pointerType!=='touch')setHovered(node.id);}} onPointerDown={()=>prefetchWorkspaceRoute(node.id)}
    onPointerLeave={event=>{if(!event.relatedTarget?.closest?.('.sidebar-nav-item'))setHovered(old=>old===node.id?null:old);}}
    onFocus={event=>{if(event.currentTarget.matches(':focus-visible'))setHovered(node.id);}} onBlur={()=>setHovered(old=>old===node.id?null:old)}
    onClick={()=>{if(navigate(node.id)!==false)onNavigated?.();}}>
    <SlidingIndicator active={active} hovered={hovered===node.id} rounded={collapsed} radius={9}/>
    <span className="motion-pill-content"><Icon size={depth?15:18} strokeWidth={1.8} className="sidebar-nav-icon" aria-hidden="true"/><span className="sidebar-nav-label" aria-hidden={collapsed}>{node.label||item.label}</span></span>
   </button>
   {hasChildren&&!collapsed&&<button type="button" className="sidebar-disclosure" aria-label={(expanded?'Collapse ':'Expand ')+item.label} aria-expanded={expanded} aria-controls={expanded?disclosureId:undefined} disabled={searching} onClick={()=>setOpenNodes(old=>({...old,[node.id]:!expanded}))}><ChevronDown size={15} aria-hidden="true"/></button>}
  </div>
  {expanded&&<ul id={disclosureId} className="sidebar-tree-children sidebar-tree-list" aria-label={item.label+' sections'}>{node.children.map(child=><SidebarNode key={child.id} {...{node:child,view,collapsed,searching,openNodes,setOpenNodes,hovered,setHovered,navigate,onNavigated,depth:depth+1}}/>)}</ul>}
 </li>;
}
function activeBranches(view){return Object.fromEntries(SIDEBAR_GROUPS.flatMap(group=>group.items.filter(node=>node.children.length&&containsRoute(node,view)).map(node=>[node.id,true])));}
export function NavigationLinks({view,navigate,collapsed=false,onNavigated}){
 const groupId=useId(),[hovered,setHovered]=useState(null),[query,setQuery]=useState(''),[groupFilter,setGroupFilter]=useState('all'),[closedGroups,setClosedGroups]=useState({}),[openNodes,setOpenNodes]=useState(()=>activeBranches(view));
 const searching=!collapsed&&Boolean(query.trim()),groups=(searching?filterSidebar(query):SIDEBAR_GROUPS).filter(group=>collapsed||groupFilter==='all'||group.label===groupFilter);
 const navRef=useRef(null);
 const afterNavigate=()=>{onNavigated?.();};
 useEffect(()=>{setOpenNodes(old=>({...old,...activeBranches(view)}));const group=SIDEBAR_GROUPS.find(g=>g.items.some(node=>containsRoute(node,view)));if(group){setGroupFilter(current=>current==='all'||current===group.label?current:'all');setClosedGroups(old=>({...old,[group.label]:false}));setQuery(current=>!current.trim()||filterSidebar(current).some(g=>g.items.some(node=>containsRoute(node,view)))?current:'');}},[view]);
 useEffect(()=>{if(collapsed){setQuery('');setGroupFilter('all');}},[collapsed]);
 // Reveal the selected destination only after a route change, not when the user expands a branch or scrolls.
 useEffect(()=>{const frame=requestAnimationFrame(()=>{const nav=navRef.current,current=nav?.querySelector('[aria-current="page"]');if(!nav||!current||!nav.clientHeight)return;const area=nav.getBoundingClientRect(),row=current.getBoundingClientRect();if(row.top<area.top)nav.scrollTop+=row.top-area.top-8;else if(row.bottom>area.bottom)nav.scrollTop+=row.bottom-area.bottom+8;});return()=>cancelAnimationFrame(frame);},[view,collapsed]);
 return <LayoutGroup id={'sidebar-'+groupId}>
  {!collapsed&&<div className="sidebar-search-wrap"><SelectControl label="Navigation category" size="small" value={groupFilter} options={[{value:'all',label:'All sections'},...SIDEBAR_GROUPS.map(group=>({value:group.label,label:group.label}))]} onChange={value=>{setGroupFilter(value);setClosedGroups(old=>({...old,[value]:false}));}}/><SearchField label="Search navigation" placeholder="Search sections…" value={query} onChange={setQuery} clearLabel="Clear navigation search"/></div>}
  <motion.nav layoutScroll ref={navRef} aria-label="Main navigation" className="sidebar-navigation sidebar-tree-navigation" onPointerLeave={()=>setHovered(null)}>
   {groups.map(group=>{const expanded=collapsed||searching||!closedGroups[group.label];return <section className="sidebar-group" key={group.label} aria-label={group.label}>
    {!collapsed?<button type="button" className="sidebar-group-label sidebar-group-toggle" aria-expanded={expanded} disabled={searching} onClick={()=>setClosedGroups(old=>({...old,[group.label]:expanded}))}><span>{group.label}</span><ChevronDown size={13} aria-hidden="true"/></button>:<span className="sidebar-group-divider" aria-hidden="true"/>}
    {expanded&&<ul className="sidebar-group-items sidebar-tree-list" aria-label={group.label}>{group.items.map(node=><SidebarNode key={node.id} {...{node,view,collapsed,searching,openNodes,setOpenNodes,hovered,setHovered,navigate,onNavigated:afterNavigate}}/>)}</ul>}
   </section>;})}
   {!groups.length&&<div className="sidebar-search-empty" role="status"><Search size={18}/><span>No matching sections</span><button className="btn btn-ghost btn-xs" onClick={()=>{setQuery('');setGroupFilter('all');}}>Clear search</button></div>}
  </motion.nav>
 </LayoutGroup>;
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
    const unlockScroll = lockOverlayScroll();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockScroll();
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
