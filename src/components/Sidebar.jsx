import { lockOverlayScroll } from '../lib/overlayScrollLock.js';
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { SlidingIndicator, MovingHoverSurface } from './motion/PremiumMotion.jsx';
import { X, Mic2, ChevronDown, Search } from 'lucide-react';
import { SIDEBAR_GROUPS, navigationItem, containsRoute, filterSidebar, sidebarRoute } from '../config/navigation.js';
import SearchField from './ui/SearchField.jsx';
import SelectControl from './ui/SelectControl.jsx';
import Logo from './Logo.jsx';
import SidebarHoverPreview from './SidebarHoverPreview.jsx';
import { useRoutePrefetch } from './workspace/RoutePrefetchContext.jsx';

// The existing indicator remains shared across every visible row.
function SidebarNode({node,view,collapsed,searching,openNodes,setOpenNodes,navigate,onNavigated,depth=0}){
 const prefetchWorkspaceRoute=useRoutePrefetch();
 const item=navigationItem(node.id),Icon=item.icon;
 const hasChildren=node.children.length>0,expanded=!collapsed&&hasChildren&&(searching||Boolean(openNodes[node.id]));
 const branchActive=containsRoute(node,view);
 const active=sidebarRoute(view)===node.id||(!expanded&&branchActive);
 const disclosureId=useId();
 return <li className={'sidebar-nav-entry sidebar-tree-node '+(depth?'sidebar-tree-child':'')}>
  <div data-nav-row={node.id} className={'sidebar-tree-row'+(branchActive?' has-current-route':'')}>
   <button type="button" className={'sidebar-nav-item motion-pill-item '+(active?'is-active':'')} aria-label={node.label||item.label} aria-current={active?'page':undefined} data-preview-id={node.id}
    onPointerDown={()=>prefetchWorkspaceRoute(node.id)}
    onClick={()=>{if(navigate(node.id)!==false){if(hasChildren&&!collapsed)setOpenNodes({[node.id]:true});onNavigated?.();}}}>
    <SlidingIndicator active={active} hovered={false} rounded={collapsed} radius={9}/>
    <span className="motion-pill-content"><Icon size={depth?15:18} strokeWidth={1.8} className="sidebar-nav-icon" aria-hidden="true"/><span className="sidebar-nav-label" aria-hidden={collapsed}>{node.label||item.label}</span></span>
   </button>
   {hasChildren&&!collapsed&&<button type="button" className="sidebar-disclosure" aria-label={(expanded?'Collapse ':'Expand ')+(node.label||item.label)} aria-expanded={expanded} aria-controls={expanded?disclosureId:undefined} title={(expanded?'Collapse ':'Expand ')+item.label} disabled={searching} onClick={()=>setOpenNodes(expanded?{}:{[node.id]:true})}><ChevronDown size={17} aria-hidden="true"/></button>}
  </div>
  {expanded&&<ul id={disclosureId} className="sidebar-tree-children sidebar-tree-list" aria-label={item.label+' sections'}>{node.children.map(child=><SidebarNode key={child.id} {...{node:child,view,collapsed,searching,openNodes,setOpenNodes,navigate,onNavigated,depth:depth+1}}/>)}</ul>}
 </li>;
}
function activeBranches(view){return Object.fromEntries(SIDEBAR_GROUPS.flatMap(group=>group.items.filter(node=>node.children.length&&containsRoute(node,view)).map(node=>[node.id,true])));}
export function NavigationLinks({view,navigate,collapsed=false,onNavigated,previews=false}){
 const groupId=useId(),[hoverTarget,setHoverTarget]=useState(null),[query,setQuery]=useState(''),[groupFilter,setGroupFilter]=useState('all'),[openNodes,setOpenNodes]=useState(()=>activeBranches(view));
 const searching=!collapsed&&Boolean(query.trim()),groups=(searching?filterSidebar(query):SIDEBAR_GROUPS).filter(group=>collapsed||groupFilter==='all'||group.label===groupFilter);
 const navRef=useRef(null);
 const pointer=useRef(null);
 const lastRow=useRef(null);
 const gapTimer=useRef(null);
 function cancelGap(){if(gapTimer.current!==null){clearTimeout(gapTimer.current);gapTimer.current=null;}}
 useEffect(()=>()=>cancelGap(),[]);
 function clearHover(){cancelGap();lastRow.current=null;setHoverTarget(old=>old?.visible?{...old,visible:false}:old);}
 function measureHover(row){
  const nav=navRef.current;if(!nav||!row||!nav.contains(row))return;
  const bounds=nav.getBoundingClientRect(),rect=row.getBoundingClientRect();
  const next={id:row.dataset.navRow,x:rect.left-bounds.left-nav.clientLeft+nav.scrollLeft,y:rect.top-bounds.top-nav.clientTop+nav.scrollTop+1,width:rect.width,height:Math.max(0,rect.height-2),visible:!row.querySelector('[aria-current="page"]')};
  setHoverTarget(old=>old&&Object.keys(next).every(key=>old[key]===next[key])?old:next);
 }
 function moveHover(event){if(event.pointerType==='touch')return;pointer.current={x:event.clientX,y:event.clientY};const row=event.target.closest?.('[data-nav-row]');if(row){cancelGap();if(row!==lastRow.current){lastRow.current=row;measureHover(row);}}else if(gapTimer.current===null){gapTimer.current=setTimeout(clearHover,90);}}
 function leaveHover(){pointer.current=null;clearHover();}
 function focusHover(event){if(!event.target.matches(':focus-visible'))return;const row=event.target.closest('[data-nav-row]');if(row)measureHover(row);}
 function refreshHover(){const nav=navRef.current,pos=pointer.current;if(!nav)return;const row=pos?document.elementFromPoint(pos.x,pos.y)?.closest('[data-nav-row]'):nav.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')?document.activeElement.closest('[data-nav-row]'):null;if(row&&nav.contains(row)){cancelGap();lastRow.current=row;measureHover(row);}else clearHover();}
 useLayoutEffect(()=>{refreshHover();},[view,collapsed,openNodes,query,groupFilter]);
 useEffect(()=>{const nav=navRef.current;if(!nav)return;const observer=typeof ResizeObserver==='function'?new ResizeObserver(refreshHover):null;observer?.observe(nav);return()=>observer?.disconnect();},[]);
 const afterNavigate=()=>{onNavigated?.();};
 useEffect(()=>{setOpenNodes(activeBranches(view));const group=SIDEBAR_GROUPS.find(g=>g.items.some(node=>containsRoute(node,view)));if(group){setGroupFilter(current=>current==='all'||current===group.label?current:'all');setQuery(current=>!current.trim()||filterSidebar(current).some(g=>g.items.some(node=>containsRoute(node,view)))?current:'');}},[view]);
 useEffect(()=>{if(collapsed){setQuery('');setGroupFilter('all');}},[collapsed]);
 // Reveal the selected destination only after a route change, not when the user expands a branch or scrolls.
 useEffect(()=>{const frame=requestAnimationFrame(()=>{const nav=navRef.current,current=nav?.querySelector('[aria-current="page"]');if(!nav||!current||!nav.clientHeight)return;const area=nav.getBoundingClientRect(),row=current.getBoundingClientRect();if(row.top<area.top)nav.scrollTop+=row.top-area.top-8;else if(row.bottom>area.bottom)nav.scrollTop+=row.bottom-area.bottom+8;});return()=>cancelAnimationFrame(frame);},[view,collapsed]);
 return <LayoutGroup id={'sidebar-'+groupId}>
  {!collapsed&&<div className="sidebar-search-wrap"><SelectControl label="Navigation category" size="small" value={groupFilter} options={[{value:'all',label:'All sections'},...SIDEBAR_GROUPS.map(group=>({value:group.label,label:group.label}))]} onChange={setGroupFilter}/><SearchField label="Search navigation" placeholder="Search sections…" value={query} onChange={setQuery} clearLabel="Clear navigation search"/></div>}
  <motion.nav layoutScroll ref={navRef} aria-label="Main navigation" className="sidebar-navigation sidebar-tree-navigation" onPointerMove={moveHover} onPointerLeave={leaveHover} onFocusCapture={focusHover} onBlurCapture={event=>{if(!pointer.current&&!event.currentTarget.contains(event.relatedTarget))clearHover();}} onScroll={refreshHover}>
   <MovingHoverSurface target={hoverTarget} className="sidebar-moving-hover"/>
   {groups.map(group=><section className="sidebar-group" key={group.label} aria-label={group.label}>
    {!collapsed?<h2 className="sidebar-group-label sidebar-static-heading">{group.label}</h2>:<span className="sidebar-group-divider" aria-hidden="true"/>}
    <ul className="sidebar-group-items sidebar-tree-list" aria-label={group.label}>{group.items.map(node=><SidebarNode key={node.id} {...{node,view,collapsed,searching,openNodes,setOpenNodes,navigate,onNavigated:afterNavigate}}/>)}</ul>
   </section>)}
   {!groups.length&&<div className="sidebar-search-empty" role="status"><Search size={18}/><span>No matching sections</span><button className="btn btn-ghost btn-xs" onClick={()=>{setQuery('');setGroupFilter('all');}}>Clear search</button></div>}
  </motion.nav>
  {previews&&<SidebarHoverPreview {...{navRef,view,collapsed,query,groupFilter,openNodes}}/>}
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
        <NavigationLinks view={view} navigate={navigate} collapsed={collapsed} previews />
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
