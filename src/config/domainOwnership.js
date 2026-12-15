import {parentView} from './workspaceSubroutes.js';
// One explicit ownership table shared by navigation contracts and the server-safe manifest.
export const DOMAIN_ROOTS=Object.freeze({
  "core": [
    "welcome",
    "overview",
    "growth-journal",
    "live-coach",
    "insights",
    "settings",
    "feedback"
  ],
  "games": [
    "playground",
    "leaderboards",
    "activity-insights"
  ],
  "learning": [
    "reading-academy",
    "grammar-lessons",
    "references",
    "telephonic-conversations",
    "inspirations",
    "body-language",
    "presentations",
    "listening",
    "conversation-practice",
    "vocabulary",
    "grammar"
  ],
  "studio": [
    "studio",
    "voice",
    "recordings",
    "audio-recordings",
    "pronunciation",
    "vocal-delivery"
  ],
  "assessments": [
    "journey",
    "daily-plan",
    "daily-extras",
    "coach",
    "questions"
  ],
  "administration": [
    "admin"
  ]
});
const owners=new Map(Object.entries(DOMAIN_ROOTS).flatMap(([domain,roots])=>roots.map(route=>[route,domain])));
export function domainForRoute(route){return typeof route==='string'?owners.get(parentView(route))??null:null;}
