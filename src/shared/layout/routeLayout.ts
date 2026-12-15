export type LayoutArchetype = 'collection' | 'split-pane' | 'focused-practice' | 'immersive-game' | 'analytics' | 'document' | 'management';
export type ViewportStrategy = 'natural' | 'workspace';
export interface RouteLayout { readonly archetype: LayoutArchetype; readonly viewport: ViewportStrategy }
const collection = {archetype:'collection',viewport:'workspace'} as const;
const split = {archetype:'split-pane',viewport:'workspace'} as const;
const focused = {archetype:'focused-practice',viewport:'workspace'} as const;
const analytics = {archetype:'analytics',viewport:'natural'} as const;
const document = {archetype:'document',viewport:'natural'} as const;
const management = {archetype:'management',viewport:'natural'} as const;
export const routeLayouts: Readonly<Record<string,RouteLayout>> = Object.freeze({
 playground:collection, leaderboards:analytics,'activity-insights':analytics,
 'live-coach':document, studio:split,voice:split,pronunciation:focused,'growth-journal':document,
 overview:analytics,journey:analytics,'daily-plan':focused,'daily-extras':collection,insights:analytics,
 references:document,inspirations:collection,vocabulary:collection,recordings:collection,'audio-recordings':collection,
 grammar:focused,'telephonic-conversations':collection,questions:focused,topics:focused,coach:collection,
 'body-language':focused,presentations:focused,listening:focused,'conversation-practice':focused,'vocal-delivery':focused,
 'reading-academy':split,'grammar-lessons':document,settings:management,feedback:management,admin:management,
 welcome:document,
});
export function layoutForRoute(route:string):RouteLayout {
 return routeLayouts[route] ?? routeLayouts['daily-plan'];
}
