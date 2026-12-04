import {createDomainConfig} from '../../scripts/domain-vite-config.mjs';
export default createDomainConfig({rootUrl:new URL('.',import.meta.url),domain:'administration',prefix:'/admin',port:4175,ownedViews:['AdminView'],forbiddenPatterns:[/^features\/playground\//,/vocabulary-enriched/i]});
