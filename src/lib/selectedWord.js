export function selectedWord(value){
 if(typeof value!=='string'||value.length>64)return null;
 const word=value.trim().replace(/^[\s"'‘’“”([{]+|[\s"'‘’“”.,!?;:)}\]]+$/g,'').replace(/’/g,"'").toLowerCase();
 return word.length<=48&&/^[a-z]+(?:['-][a-z]+)*$/.test(word)?word:null;
}
