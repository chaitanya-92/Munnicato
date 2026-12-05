import {createDomainConfig} from '../../scripts/domain-vite-config.mjs';
export default createDomainConfig({rootUrl:new URL('.',import.meta.url),domain:'studio',prefix:'/studio',port:4178,ownedViews:["StudioView","VoiceRecorderView","RecordingsView","PronunciationView","CommunicationAcademyView"],forbiddenPatterns:[/^features\/playground\//]});
