use rusqlite::{params, Connection, OptionalExtension};
use serde_json::Value;
use std::{fs, io::{Read, Seek, SeekFrom, Write}, path::PathBuf, time::{SystemTime, UNIX_EPOCH}};
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;
use std::sync::{Mutex,MutexGuard};
static MEDIA_GATE:Mutex<()>=Mutex::new(());
fn media_gate()->Result<MutexGuard<'static,()>>{MEDIA_GATE.lock().map_err(|_|"Media operation interrupted; restart Munnicato".into())}
type Result<T> = std::result::Result<T,String>;
fn err(e:impl std::fmt::Display)->String{e.to_string()}
fn root(app:&AppHandle)->Result<PathBuf>{
 let path=app.path().app_data_dir().map_err(err)?.join("offline-v2");
 fs::create_dir_all(path.join("media")).map_err(err)?;Ok(path)
}
fn db(app:&AppHandle)->Result<Connection>{
 let conn=Connection::open(root(app)?.join("practice.sqlite3")).map_err(err)?;
 conn.busy_timeout(std::time::Duration::from_secs(5)).map_err(err)?;
 conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS recordings (id TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS drafts (id TEXT PRIMARY KEY,value TEXT NOT NULL);").map_err(err)?;Ok(conn)
}
fn key_ok(key:&str)->Result<()>{if key.is_empty()||key.len()>250||key.chars().any(char::is_control){Err("Invalid storage key".into())}else{Ok(())}}
fn id_ok(id:&str)->Result<()>{if id.len()!=36||!id.bytes().enumerate().all(|(i,b)|if [8,13,18,23].contains(&i){b==b'-'}else{b.is_ascii_hexdigit()}){Err("Invalid recording id".into())}else{Ok(())}}
fn media_path(app:&AppHandle,id:&str,temp:bool)->Result<PathBuf>{id_ok(id)?;Ok(root(app)?.join("media").join(format!("{}{}",id,if temp{".part"}else{".media"})))}
fn validate_record(id:&str,value:&Value)->Result<()>{
 id_ok(id)?;
 if value.get("id").and_then(Value::as_str)!=Some(id)||!matches!(value.get("kind").and_then(Value::as_str),Some("audio"|"video"))||value.get("title").and_then(Value::as_str).is_none(){return Err("Invalid recording metadata".into())}
 if value.to_string().len()>128_000{return Err("Recording metadata too large".into())}Ok(())
}
#[tauri::command]
pub fn state_get(app:AppHandle,key:String)->Result<Option<Value>>{
 key_ok(&key)?;let c=db(&app)?;let value:Option<String>=c.query_row("SELECT value FROM state WHERE key=?1",[key],|r|r.get(0)).optional().map_err(err)?;
 value.map(|s|serde_json::from_str(&s).map_err(err)).transpose()
}
#[tauri::command]
pub fn state_put(app:AppHandle,key:String,value:Value)->Result<()>{
 key_ok(&key)?;let raw=value.to_string();if raw.len()>20_000_000{return Err("Practice data exceeds storage limit".into())}
 db(&app)?.execute("INSERT INTO state(key,value) VALUES(?1,?2) ON CONFLICT(key) DO UPDATE SET value=excluded.value",params![key,raw]).map_err(err)?;Ok(())
}
#[tauri::command]
pub fn state_list(app:AppHandle)->Result<Vec<(String,Value)>>{
 let c=db(&app)?;let mut stmt=c.prepare("SELECT key,value FROM state ORDER BY key").map_err(err)?;
 let rows=stmt.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?;
 let mut out=Vec::new();for row in rows{let (k,v)=row.map_err(err)?;out.push((k,serde_json::from_str(&v).map_err(err)?));}Ok(out)
}
#[tauri::command]
pub fn media_list(app:AppHandle)->Result<Vec<Value>>{
 let c=db(&app)?;let mut s=c.prepare("SELECT value FROM recordings").map_err(err)?;let rows=s.query_map([],|r|r.get::<_,String>(0)).map_err(err)?;
 let mut out=Vec::new();for row in rows{out.push(serde_json::from_str(&row.map_err(err)?).map_err(err)?);}Ok(out)
}
#[tauri::command]
pub fn media_begin(app:AppHandle,id:String)->Result<()>{
 let path=media_path(&app,&id,true)?;
 if media_path(&app,&id,false)?.exists(){return Err("Recording already exists".into());}
 fs::File::create(path).map_err(err)?;Ok(())
}
#[tauri::command]
pub fn media_append(app:AppHandle,id:String,offset:u64,bytes:Vec<u8>)->Result<()>{
 if bytes.is_empty()||bytes.len()>262144||offset>1_073_741_824||offset+bytes.len() as u64>1_073_741_824{return Err("Invalid recording chunk".into())}
 let mut file=fs::OpenOptions::new().append(true).open(media_path(&app,&id,true)?).map_err(err)?;
 if file.metadata().map_err(err)?.len()!=offset{return Err("Recording write offset mismatch".into())}
 file.write_all(&bytes).map_err(err)?;file.sync_data().map_err(err)?;Ok(())
}
#[tauri::command]
pub fn media_commit(app:AppHandle,id:String,mut value:Value,size:u64)->Result<()>{
 let _guard=media_gate()?;validate_record(&id,&value)?;if size==0||size>1_073_741_824{return Err("Invalid media length".into())}
 let part=media_path(&app,&id,true)?;let final_path=media_path(&app,&id,false)?;
 let file=fs::File::open(&part).map_err(err)?;if file.metadata().map_err(err)?.len()!=size{return Err("Incomplete recording".into())}
 file.sync_all().map_err(err)?;drop(file);
 if final_path.exists(){return Err("Recording already exists".into())}
 fs::rename(&part,&final_path).map_err(err)?;
 value["size"]=Value::from(size);
 let result=db(&app).and_then(|c|c.execute("INSERT INTO recordings(id,value) VALUES(?1,?2)",params![id,value.to_string()]).map_err(err));
 if let Err(error)=result{let _=fs::rename(&final_path,&part);return Err(error)}Ok(())
}
#[tauri::command]
pub fn media_metadata(app:AppHandle,id:String,mut value:Value)->Result<()>{
 validate_record(&id,&value)?;let size=fs::metadata(media_path(&app,&id,false)?).map_err(err)?.len();value["size"]=Value::from(size);
 let n=db(&app)?.execute("UPDATE recordings SET value=?2 WHERE id=?1",params![id,value.to_string()]).map_err(err)?;
 if n!=1{return Err("Recording not found".into())}Ok(())
}
#[tauri::command]
pub fn media_read(app:AppHandle,id:String,offset:u64)->Result<Vec<u8>>{
 let mut f=fs::File::open(media_path(&app,&id,false)?).map_err(err)?;let len=f.metadata().map_err(err)?.len();if offset>len{return Err("Invalid media offset".into())}
 f.seek(SeekFrom::Start(offset)).map_err(err)?;let mut out=vec![0;((len-offset).min(262144))as usize];f.read_exact(&mut out).map_err(err)?;Ok(out)
}
#[tauri::command]
pub fn media_delete(app:AppHandle,id:String)->Result<()>{
 let _guard=media_gate()?;let path=media_path(&app,&id,false)?;let tomb=path.with_extension("deleted");
 fs::rename(&path,&tomb).map_err(err)?;
 let result=db(&app).and_then(|c|c.execute("DELETE FROM recordings WHERE id=?1",[id]).map_err(err));
 if let Err(e)=result{let _=fs::rename(tomb,path);return Err(e)}
 let _=fs::remove_file(tomb);Ok(())
}
fn create_backup(app:AppHandle)->Result<String>{
 let _guard=media_gate()?;
 let base=root(&app)?;let stamp=SystemTime::now().duration_since(UNIX_EPOCH).map_err(err)?.as_millis();
 let parent=base.join("backups");fs::create_dir_all(&parent).map_err(err)?;
 let temp=parent.join(format!("backup-{}.partial",stamp));let final_dir=parent.join(format!("backup-{}",stamp));fs::create_dir(&temp).map_err(err)?;fs::create_dir(temp.join("media")).map_err(err)?;
 let snapshot=temp.join("practice.sqlite3");
 let c=db(&app)?;c.execute("VACUUM INTO ?1",[snapshot.to_string_lossy().as_ref()]).map_err(err)?;
 let snap=Connection::open(&snapshot).map_err(err)?;let mut stmt=snap.prepare("SELECT id FROM recordings").map_err(err)?;
 for row in stmt.query_map([],|r|r.get::<_,String>(0)).map_err(err)?{let id=row.map_err(err)?;let source=media_path(&app,&id,false)?;fs::copy(source,temp.join("media").join(format!("{}.media",id))).map_err(err)?;}
 verify_snapshot(&temp)?;fs::rename(&temp,&final_dir).map_err(err)?;Ok(final_dir.to_string_lossy().into_owned())
}

#[tauri::command]
pub async fn backup_create(app:AppHandle)->Result<String>{
 tauri::async_runtime::spawn_blocking(move||create_backup(app)).await.map_err(err)?
}
#[tauri::command]
pub fn backup_list(app:AppHandle)->Result<Vec<String>>{
 let dir=root(&app)?.join("backups");if !dir.exists(){return Ok(vec![])}
 let mut items=Vec::new();for entry in fs::read_dir(dir).map_err(err)?{let e=entry.map_err(err)?;let name=e.file_name().to_string_lossy().into_owned();if e.file_type().map_err(err)?.is_dir()&&backup_name(&name)&&e.path().join("practice.sqlite3").is_file(){items.push(name)}}items.sort();items.reverse();Ok(items)
}
fn backup_name(name:&str)->bool{let suffix=name.strip_prefix("backup-").unwrap_or("");!suffix.is_empty()&&suffix.len()<=20&&suffix.bytes().all(|b|b.is_ascii_digit())}
fn restore_backup(app:AppHandle,name:String)->Result<String>{
 if !backup_name(&name){return Err("Invalid backup selection".into())}
 let base=root(&app)?.join("backups").join(name);
 restore_from(&app,base)
}
fn restore_from(app:&AppHandle,base:PathBuf)->Result<String>{
 let _guard=media_gate()?;
 verify_snapshot(&base)?;
 let src=Connection::open_with_flags(base.join("practice.sqlite3"),rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).map_err(err)?;
 let check:String=src.query_row("PRAGMA integrity_check",[],|r|r.get(0)).map_err(err)?;if check!="ok"{return Err("Backup database is not intact".into())}
 let mut states=src.prepare("SELECT key,value FROM state").map_err(err)?;let mut records=src.prepare("SELECT id,value FROM recordings").map_err(err)?;
 let mut c=db(&app)?;let tx=c.transaction().map_err(err)?;let mut restored=0;let mut media=0;let mut files=RestoreFiles{paths:Vec::new(),committed:false};
 for row in states.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?{let (k,v)=row.map_err(err)?;key_ok(&k)?;let _:Value=serde_json::from_str(&v).map_err(err)?;restored+=tx.execute("INSERT OR IGNORE INTO state(key,value) VALUES(?1,?2)",params![k,v]).map_err(err)?;}
 for row in records.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?{let(id,raw)=row.map_err(err)?;let value:Value=serde_json::from_str(&raw).map_err(err)?;validate_record(&id,&value)?;
 let existing:Option<String>=tx.query_row("SELECT id FROM recordings WHERE id=?1",[&id],|r|r.get(0)).optional().map_err(err)?;if existing.is_some(){continue}
 let from=base.join("media").join(format!("{}.media",id));let size=fs::metadata(&from).map_err(err)?.len();if value.get("size").and_then(Value::as_u64)!=Some(size){return Err("Backup recording size mismatch".into())}
 let to=media_path(&app,&id,false)?;if to.exists(){return Err("An unindexed local media file already exists; existing files were not overwritten".into())}
 let temp=to.with_extension("restore-part");if temp.exists(){return Err("An interrupted restore file exists. Do not overwrite it.".into())}fs::copy(from,&temp).map_err(err)?;fs::File::open(&temp).map_err(err)?.sync_all().map_err(err)?;fs::rename(&temp,&to).map_err(err)?;files.paths.push(to);
 tx.execute("INSERT INTO recordings(id,value) VALUES(?1,?2)",params![id,raw]).map_err(err)?;media+=1;
 }
 tx.commit().map_err(err)?;files.committed=true;Ok(format!("Restored {} missing practice entries and {} recordings. Existing data was kept.",restored,media))
}
#[tauri::command]
pub async fn backup_restore(app:AppHandle,name:String)->Result<String>{
 tauri::async_runtime::spawn_blocking(move||restore_backup(app,name)).await.map_err(err)?
}

struct RestoreFiles{paths:Vec<PathBuf>,committed:bool}
impl Drop for RestoreFiles{fn drop(&mut self){if !self.committed{for p in &self.paths{let _=fs::remove_file(p);}}}}

#[tauri::command]
pub fn draft_begin(app:AppHandle,id:String,value:Value)->Result<()>{
 validate_record(&id,&value)?;
 if media_path(&app,&id,false)?.exists(){return Err("Recording already exists".into())}
 fs::OpenOptions::new().create_new(true).write(true).open(media_path(&app,&id,true)?).map_err(err)?.sync_all().map_err(err)?;
 db(&app)?.execute("INSERT INTO drafts(id,value) VALUES(?1,?2)",params![id,value.to_string()]).map_err(err)?;Ok(())
}
#[tauri::command]
pub fn draft_list(app:AppHandle)->Result<Vec<Value>>{
 let c=db(&app)?;let mut s=c.prepare("SELECT id,value FROM drafts WHERE id NOT IN (SELECT id FROM recordings)").map_err(err)?;
 let rows=s.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?;
 let mut out=Vec::new();for row in rows{let(id,raw)=row.map_err(err)?;let mut v:Value=serde_json::from_str(&raw).map_err(err)?;let part=media_path(&app,&id,true)?;let path=if part.exists(){part}else{media_path(&app,&id,false)?};if let Ok(m)=fs::metadata(path){v["size"]=Value::from(m.len());out.push(v);}}Ok(out)
}
#[tauri::command]
pub fn draft_discard(app:AppHandle,id:String)->Result<()>{
 id_ok(&id)?;let c=db(&app)?;
 let exists:Option<String>=c.query_row("SELECT id FROM drafts WHERE id=?1",[&id],|r|r.get(0)).optional().map_err(err)?;
 if exists.is_none(){return Ok(())}
 let part=media_path(&app,&id,true)?;if part.exists(){fs::remove_file(part).map_err(err)?;}
 let committed:Option<String>=c.query_row("SELECT id FROM recordings WHERE id=?1",[&id],|r|r.get(0)).optional().map_err(err)?;
 let final_path=media_path(&app,&id,false)?;if committed.is_none()&&final_path.exists(){fs::remove_file(final_path).map_err(err)?;}
 c.execute("DELETE FROM drafts WHERE id=?1",[id]).map_err(err)?;Ok(())
}
#[tauri::command]
pub fn draft_promote(app:AppHandle,id:String,mut value:Value,recovered:bool)->Result<()>{
 validate_record(&id,&value)?;let c=db(&app)?;
 let draft:Option<String>=c.query_row("SELECT id FROM drafts WHERE id=?1",[&id],|r|r.get(0)).optional().map_err(err)?;
 if draft.is_none(){return Err("Draft not found".into())}
 let existing:Option<String>=c.query_row("SELECT id FROM recordings WHERE id=?1",[&id],|r|r.get(0)).optional().map_err(err)?;
 if existing.is_some(){c.execute("DELETE FROM drafts WHERE id=?1",[id]).map_err(err)?;return Ok(())}
 if recovered{value["recovered"]=Value::Bool(true);value["duration"]=Value::from(0);}
 let part=media_path(&app,&id,true)?;
 if part.exists(){let size=fs::metadata(&part).map_err(err)?.len();media_commit(app.clone(),id.clone(),value,size)?;}
 else{let size=fs::metadata(media_path(&app,&id,false)?).map_err(err)?.len();if size==0{return Err("Empty recording".into())}value["size"]=Value::from(size);c.execute("INSERT INTO recordings(id,value) VALUES(?1,?2)",params![id,value.to_string()]).map_err(err)?;}
 c.execute("DELETE FROM drafts WHERE id=?1",[id]).map_err(err)?;Ok(())
}

fn verify_snapshot(base:&std::path::Path)->Result<()>{
 let database=base.join("practice.sqlite3");
 if !database.is_file(){return Err("Select a Munnicato backup folder containing practice.sqlite3".into())}
 let c=Connection::open_with_flags(database,rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).map_err(err)?;
 let check:String=c.query_row("PRAGMA quick_check",[],|r|r.get(0)).map_err(err)?;if check!="ok"{return Err("Backup database failed integrity check".into())}
 let mut s=c.prepare("SELECT id,value FROM recordings").map_err(err)?;
 for row in s.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?{
  let(id,raw)=row.map_err(err)?;let v:Value=serde_json::from_str(&raw).map_err(err)?;validate_record(&id,&v)?;
  let file=base.join("media").join(format!("{}.media",id));let meta=fs::symlink_metadata(file).map_err(err)?;
  if !meta.is_file()||v.get("size").and_then(Value::as_u64)!=Some(meta.len()){return Err("Backup contains missing or incomplete media".into())}
 }Ok(())
}
#[tauri::command]
pub async fn backup_export(app:AppHandle,name:String)->Result<Option<String>>{
 tauri::async_runtime::spawn_blocking(move||{
  if !backup_name(&name){return Err("Invalid backup selection".into())}
  let Some(picked)=app.dialog().file().set_title("Choose where to copy the backup").blocking_pick_folder() else{return Ok(None)};
  let folder=picked.into_path().map_err(err)?;
  let base=root(&app)?.join("backups").join(&name);verify_snapshot(&base)?;
  let target=folder.join(format!("Munnicato-{}",name));
  let temp=folder.join(format!("Munnicato-{}.partial",name));
  if target.exists()||temp.exists(){return Err("A backup with this name already exists at the destination".into())}
  fs::create_dir(&temp).map_err(err)?;fs::create_dir(temp.join("media")).map_err(err)?;
  let result=(||->Result<()>{fs::copy(base.join("practice.sqlite3"),temp.join("practice.sqlite3")).map_err(err)?;
  let c=Connection::open_with_flags(base.join("practice.sqlite3"),rusqlite::OpenFlags::SQLITE_OPEN_READ_ONLY).map_err(err)?;
  let mut s=c.prepare("SELECT id FROM recordings").map_err(err)?;
  for row in s.query_map([],|r|r.get::<_,String>(0)).map_err(err)?{let id=row.map_err(err)?;id_ok(&id)?;let filename=format!("{}.media",id);fs::copy(base.join("media").join(&filename),temp.join("media").join(filename)).map_err(err)?;}
  verify_snapshot(&temp)?;fs::rename(&temp,&target).map_err(err)?;Ok(())})();
  result?;Ok(Some(target.to_string_lossy().into_owned()))
 }).await.map_err(err)?
}
#[tauri::command]
pub async fn backup_import(app:AppHandle)->Result<Option<String>>{
 tauri::async_runtime::spawn_blocking(move||{
  let Some(picked)=app.dialog().file().set_title("Select an external Munnicato backup folder").blocking_pick_folder() else{return Ok(None)};
  let base=picked.into_path().map_err(err)?;
  restore_from(&app,base).map(Some)
 }).await.map_err(err)?
}
#[tauri::command]
pub async fn storage_check(app:AppHandle)->Result<String>{
 tauri::async_runtime::spawn_blocking(move||{
 let _guard=media_gate()?;let c=db(&app)?;
 let check:String=c.query_row("PRAGMA integrity_check",[],|r|r.get(0)).map_err(err)?;if check!="ok"{return Err("Database integrity check failed".into())}
 let mut s=c.prepare("SELECT id,value FROM recordings").map_err(err)?;let mut count=0;
 for row in s.query_map([],|r|Ok((r.get::<_,String>(0)?,r.get::<_,String>(1)?))).map_err(err)?{
 let(id,raw)=row.map_err(err)?;let v:Value=serde_json::from_str(&raw).map_err(err)?;validate_record(&id,&v)?;let meta=fs::metadata(media_path(&app,&id,false)?).map_err(err)?;
 if v.get("size").and_then(Value::as_u64)!=Some(meta.len()){return Err(format!("Recording size mismatch: {}",id))}
 count+=1;
 }Ok(format!("SQLite integrity passed; {} recording files verified by size.",count))
 }).await.map_err(err)?
}

#[cfg(test)]
mod tests {
 use super::*;
 #[test]
 fn rejects_unsafe_identifiers_and_backup_names(){
  assert!(id_ok("abc/../../file").is_err());assert!(id_ok("550e8400-e29b-41d4-a716-446655440000").is_ok());
  assert!(!backup_name("backup-../other"));assert!(!backup_name("backup-123.partial"));assert!(backup_name("backup-1796490000000"));
 }
 #[test]
 fn snapshot_verifies_database_and_media_sizes(){
  let nonce=SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_nanos();
  let base=std::env::temp_dir().join(format!("munnicato-snapshot-test-{}-{}",std::process::id(),nonce));
  struct Cleanup(PathBuf);impl Drop for Cleanup{fn drop(&mut self){let _=fs::remove_dir_all(&self.0);}}
  fs::create_dir_all(base.join("media")).unwrap();let _cleanup=Cleanup(base.clone());
  let c=Connection::open(base.join("practice.sqlite3")).unwrap();c.execute_batch("CREATE TABLE recordings(id TEXT PRIMARY KEY,value TEXT NOT NULL)").unwrap();
  let id="550e8400-e29b-41d4-a716-446655440000";
  let v=serde_json::json!({"id":id,"kind":"video","title":"Test","size":3});
  c.execute("INSERT INTO recordings(id,value) VALUES(?1,?2)",params![id,v.to_string()]).unwrap();drop(c);
  let path=base.join("media").join(format!("{}.media",id));fs::write(&path,[1,2,3]).unwrap();
  assert!(verify_snapshot(&base).is_ok());fs::write(&path,[1,2]).unwrap();assert!(verify_snapshot(&base).is_err());fs::remove_file(path).unwrap();assert!(verify_snapshot(&base).is_err());
 }
}
