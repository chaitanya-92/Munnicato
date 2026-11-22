import {Readable} from 'node:stream';

const FOLDER_MIME='application/vnd.google-apps.folder';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const escapeQuery=value=>String(value).replace(/\\/g,'\\\\').replace(/'/g,"\\'");
const asText=data=>Buffer.isBuffer(data)?data.toString('utf8'):typeof data==='string'?data:Buffer.from(data).toString('utf8');

export async function findOrCreateFolder(drive,name,parent){
  const q="name = '"+escapeQuery(name)+"' and mimeType = '"+FOLDER_MIME+"' and trashed = false"+(parent?" and '"+escapeQuery(parent)+"' in parents":'');
  const result=await drive.files.list({q,fields:'nextPageToken,files(id)',pageSize:100});
  if(result.data.files?.length)return result.data.files[0].id;
  return (await drive.files.create({requestBody:{name,mimeType:FOLDER_MIME,...(parent?{parents:[parent]}:{})},fields:'id'})).data.id;
}

export function createDriveLibrary(drive){
  let rootId;
  async function root(){return rootId||(rootId=await findOrCreateFolder(drive,'Munnicato'))}
  async function indexFile(){
    const dir=await root();
    const q="name = 'history.json' and '"+escapeQuery(dir)+"' in parents and trashed = false";
    const files=(await drive.files.list({q,fields:'files(id)',pageSize:100})).data.files||[];
    return files[0]?.id||null;
  }
  async function read(){
    const fileId=await indexFile();
    if(!fileId)return {fileId:null,items:[]};
    const result=await drive.files.get({fileId,alt:'media'},{responseType:'arraybuffer'});
    const parsed=JSON.parse(asText(result.data));
    if(!parsed||parsed.version!==1||!Array.isArray(parsed.recordings))throw Error('Munnicato Drive history format is invalid; it was not overwritten.');
    return {fileId,items:parsed.recordings};
  }
  async function write(fileId,items){
    const body=Readable.from([Buffer.from(JSON.stringify({version:1,recordings:items}))]);
    if(fileId)return drive.files.update({fileId,media:{mimeType:'application/json',body},fields:'id'});
    return drive.files.create({requestBody:{name:'history.json',parents:[await root()],description:'Munnicato recordings and communication analysis history'},media:{mimeType:'application/json',body},fields:'id'});
  }
  return {
    async recordings(){return (await read()).items.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt))},
    async recording(id){if(!uuid.test(id))return null;return (await read()).items.find(x=>x.id===id)||null},
    async add(entry){const {fileId,items}=await read();if(items.some(x=>x.id===entry.id))throw Error('Duplicate recording');await write(fileId,[entry,...items])},
    async remove(id){if(!uuid.test(id))return false;const {fileId,items}=await read();const updated=items.filter(x=>x.id!==id);if(updated.length===items.length)return false;await write(fileId,updated);return true},
    async recordingsFolder(){return findOrCreateFolder(drive,'Recordings',await root())}
  };
}
