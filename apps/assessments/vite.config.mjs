import {createDomainConfig} from '../../scripts/domain-vite-config.mjs';
export default createDomainConfig({rootUrl:new URL('.',import.meta.url),domain:'assessments',prefix:'/assessments',port:4177,ownedViews:["LearningJourneyView","DailyPracticeView","CoachView","QuestionsView"],forbiddenPatterns:[/^features\/playground\//]});
