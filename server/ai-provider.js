// Provider selection stays entirely on the server. Never serialize credentials.
const value=(env,key)=>String(env[key]||'').trim();
export function aiProviders(env=process.env){
 const groqKey=value(env,'GROQ_API_KEY'),openaiKey=value(env,'OPENAI_API_KEY');
 const groq=groqKey?{name:'groq',apiKey:groqKey,baseURL:'https://api.groq.com/openai/v1',transcriptionModel:value(env,'GROQ_TRANSCRIPTION_MODEL')||'whisper-large-v3-turbo',evaluationModel:value(env,'GROQ_EVALUATION_MODEL')||'openai/gpt-oss-20b'}:null;
 const openai=openaiKey?{name:'openai',apiKey:openaiKey,transcriptionModel:value(env,'OPENAI_TRANSCRIPTION_MODEL')||'whisper-1',evaluationModel:value(env,'OPENAI_EVALUATION_MODEL')||'gpt-4o-mini'}:null;
 if(groq)return [groq,...(openai&&value(env,'AI_ALLOW_OPENAI_FALLBACK')==='true'?[openai]:[])];
 return openai?[openai]:[];
}
export const aiConfigured=(env=process.env)=>aiProviders(env).length>0;
export function publicProviderNames(env=process.env){return aiProviders(env).map(p=>p.name);}
export function providerFailure(error){
 const status=Number(error?.status);
 const code=String(error?.code||error?.error?.code||'');
 if(status===429||['insufficient_quota','credit_balance_exhausted','rate_limit_exceeded'].includes(code))return 'quota';
 if(status===401||status===403||status===404||['model_not_found','model_decommissioned','invalid_api_key'].includes(code))return 'configuration';
 if(status===408||status>=500||['APIConnectionError','APIConnectionTimeoutError'].includes(error?.name))return 'unavailable';
 return 'request';
}
export function mayFallback(error){return ['quota','configuration','unavailable'].includes(providerFailure(error));}
export function transcriptionOptions(provider){
 return {model:provider.transcriptionModel,...(provider.name==='groq'||provider.transcriptionModel==='whisper-1'?{response_format:'verbose_json',timestamp_granularities:['segment']}: {})};
}

// Only retry a missing/decommissioned model, never quota or credentials.
export function isMissingModel(error){return Number(error?.status)===404||['model_not_found','model_decommissioned'].includes(String(error?.code||error?.error?.code||''));}
export function evaluationModels(provider){return provider.name==='groq'?[...new Set([provider.evaluationModel,'openai/gpt-oss-20b','openai/gpt-oss-120b'])].slice(0,3):[provider.evaluationModel];}
