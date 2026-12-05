use tauri::{AppHandle, plugin::PermissionState};
use tauri_plugin_notification::NotificationExt;
#[tauri::command]
pub fn notify_practice(app:AppHandle, kind:String, ask:bool)->Result<bool,String>{
 let notification=app.notification();
 let mut permission=notification.permission_state().map_err(|e|e.to_string())?;
 if ask && permission!=PermissionState::Granted {permission=notification.request_permission().map_err(|e|e.to_string())?;}
 if permission!=PermissionState::Granted{return Ok(false)}
 let body=match kind.as_str(){"practice"=>"Your daily communication practice is ready.","review"=>"A recording is ready for its delayed self-review.","test"=>"Local reminders are enabled.",_=>return Err("Unknown reminder".into())};
 notification.builder().title("Munnicato Offline").body(body).show().map_err(|e|e.to_string())?;Ok(true)
}
