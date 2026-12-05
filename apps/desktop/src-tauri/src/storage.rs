use rusqlite::{params, Connection, OptionalExtension};
use serde_json::Value;
use std::{fs, io::{Read, Seek, SeekFrom, Write}, path::PathBuf, time::{SystemTime, UNIX_EPOCH}};
use tauri::{AppHandle, Manager};
type Result<T> = std::result::Result<T,String>;
fn err(e:impl std::fmt::Display)->String{e.to_string()}
fn root(app:&AppHandle)->Result<PathBuf>{
 let path=app.path().app_data_dir().map_err(err)?.join("offline-v2");
 fs::create_dir_all(path.join("media")).map_err(err)?;Ok(path)
}
fn db(app:&AppHandle)->Result<Connection>{
 let conn=Connection::open(root(app)?.join("practice.sqlite3")).map_err(err)?;
 conn.busy_timeout(std::time::Duration::from_secs(5)).map_err(err)?;
 conn.execute_batch("PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY,value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS recordings (id TEXT PRIMARY KEY,value TEXT NOT NULL);").map_err(err)?;Ok(conn)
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
 file.write_all(&bytes).map_err(err)?;Ok(())
}
#[tauri::command]
pub fn media_commit(app:AppHandle,id:String,mut value:Value,size:u64)->Result<()>{
 validate_record(&id,&value)?;if size==0||size>1_073_741_824{return Err("Invalid media length".into())}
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
 let path=media_path(&app,&id,false)?;let tomb=path.with_extension("deleted");
 fs::rename(&path,&tomb).map_err(err)?;
 let result=db(&app).and_then(|c|c.execute("DELETE FROM recordings WHERE id=?1",[id]).map_err(err));
 if let Err(e)=result{let _=fs::rename(tomb,path);return Err(e)}
 let _=fs::remove_file(tomb);Ok(())
}
#[tauri::command]
pub fn backup_create(app:AppHandle)->Result<String>{
 let base=root(&app)?;let stamp=SystemTime::now().duration_since(UNIX_EPOCH).map_err(err)?.as_millis();
 let parent=base.join("backups");fs::create_dir_all(&parent).map_err(err)?;
 let temp=parent.join(format!("backup-{}.partial",stamp));let final_dir=parent.join(format!("backup-{}",stamp));fs::create_dir(&temp).map_err(err)?;fs::create_dir(temp.join("media")).map_err(err)?;
 let snapshot=temp.join("practice.sqlite3");
 let c=db(&app)?;c.execute("VACUUM INTO ?1",[snapshot.to_string_lossy().as_ref()]).map_err(err)?;
 let snap=Connection::open(&snapshot).map_err(err)?;let mut stmt=snap.prepare("SELECT id FROM recordings").map_err(err)?;
 for row in stmt.query_map([],|r|r.get::<_,String>(0)).map_err(err)?{let id=row.map_err(err)?;let source=media_path(&app,&id,false)?;fs::copy(source,temp.join("media").join(format!("{}.media",id))).map_err(err)?;}
 fs::rename(&temp,&final_dir).map_err(err)?;Ok(final_dir.to_string_lossy().into_owned())
}
