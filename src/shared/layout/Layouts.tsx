import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import type { LayoutArchetype } from './routeLayout';

type BlockProps = ComponentPropsWithoutRef<'div'>;
const cx = (...values: (string | undefined | false)[]) => values.filter(Boolean).join(' ');
export function AppShell({className,...props}:BlockProps) {
 return <div {...props} className={cx('muni-layout-shell',className)} />;
}
export function PageLayout({className,archetype='document',...props}:BlockProps & {archetype?:LayoutArchetype}) {
 return <div {...props} data-layout-archetype={archetype} className={cx('muni-layout-page',className)} />;
}
export function PageContainer({className,...props}:BlockProps) {
 return <div {...props} className={cx('muni-layout-container',className)} />;
}
type HeadingProps = Omit<ComponentPropsWithoutRef<'header'>,'title'> & {title:ReactNode;description?:ReactNode;eyebrow?:ReactNode;actions?:ReactNode};
export function PageHeader({title,description,eyebrow,actions,className,id,...props}:HeadingProps) {
 return <header {...props} className={cx('muni-workspace-header',className)}><div className="muni-section-heading">{eyebrow&&<div className="muni-page-kicker">{eyebrow}</div>}<h1 id={id} className="muni-page-heading">{title}</h1>{description&&<p className="muni-page-description">{description}</p>}</div>{actions&&<PageToolbar>{actions}</PageToolbar>}</header>;
}
export function SectionHeader({title,description,eyebrow,actions,className,...props}:HeadingProps) {
 return <header {...props} className={cx('muni-section-heading',className)}>{eyebrow&&<div className="muni-page-kicker">{eyebrow}</div>}<h2>{title}</h2>{description&&<p>{description}</p>}{actions}</header>;
}
export function PageToolbar({className,...props}:BlockProps) {return <div {...props} className={cx('muni-workspace-toolbar',className)} />;}
export function FilterBar({className,...props}:BlockProps) {return <PageToolbar {...props} className={cx('muni-layout-filter',className)} />;}
export function ContentWorkspace({className,...props}:BlockProps) {return <div {...props} className={cx('muni-layout-content',className)} />;}
export function ViewportSection({className,...props}:ComponentPropsWithoutRef<'section'>) {return <section {...props} className={cx('muni-layout-viewport',className)} />;}
export function ScrollContainer({className,...props}:BlockProps) {return <div {...props} className={cx('muni-layout-scroll',className)} />;}
export function ResponsiveGrid({className,...props}:BlockProps) {return <div {...props} className={cx('muni-layout-grid',className)} />;}
export function StickyActionBar({className,...props}:BlockProps) {return <div {...props} className={cx('muni-layout-actions',className)} />;}
export function CollectionLayout(props:BlockProps) {return <PageLayout {...props} archetype="collection" />;}
export function SplitPaneLayout({className,...props}:BlockProps) {return <PageLayout {...props} archetype="split-pane" className={cx('muni-layout-split',className)} />;}
export function FocusedPracticeLayout(props:BlockProps) {return <PageLayout {...props} archetype="focused-practice" />;}
export function ImmersiveGameLayout(props:BlockProps) {return <PageLayout {...props} archetype="immersive-game" />;}
export function AnalyticsLayout(props:BlockProps) {return <PageLayout {...props} archetype="analytics" />;}
export function DocumentLayout(props:BlockProps) {return <PageLayout {...props} archetype="document" />;}
