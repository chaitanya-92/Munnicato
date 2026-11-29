import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
// Build a single consolidated export. Keep original IDs, source notices and
// existing library imports. Do not publish assessment keys in the browser.
const target=new URL('../src/data/learning-catalog.json',import.meta.url);
const dictionary=new URL('../src/data/vocabulary-enriched.json',import.meta.url);
const enriched=existsSync(dictionary)?JSON.parse(readFileSync(dictionary,'utf8')).entries:{};
const items=LEARNING_CATALOG.map(x=>x.type==='word'&&enriched[x.id]?{...x,dictionary:enriched[x.id]}:x);
const keys=items.map(x=>x.type+':'+x.id);
if(new Set(keys).size!==keys.length)throw Error('Duplicate catalog identifiers');
writeFileSync(target,JSON.stringify({version:1,levelStatus:'Provisional editorial bands; unclassified items are not automatically assigned',attribution:'See CONTENT-SOURCES.md and vocabulary-licenses.txt',items},null,2));
console.log('Compiled unified learning catalog: '+items.length+' entries (server/editorial export, not a browser bundle).');
