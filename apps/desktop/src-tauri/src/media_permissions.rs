#[cfg(target_os = "macos")]
extern "C" {
    fn munnicato_media_status(camera: std::os::raw::c_int) -> std::os::raw::c_int;
    fn munnicato_request_media(camera: std::os::raw::c_int) -> std::os::raw::c_int;
}
fn camera_flag(kind: &str) -> Result<i32,String> {
    match kind { "camera" => Ok(1), "microphone" => Ok(0), _ => Err("Unknown media permission".into()) }
}
#[cfg(target_os = "macos")]
fn status_name(status: i32) -> &'static str {
    match status {0=>"not-determined",1=>"restricted",2=>"denied",3=>"granted",_=>"unknown"}
}
#[tauri::command]
pub fn media_permission_status(kind: String) -> Result<String,String> {
    let flag=camera_flag(&kind)?;
    #[cfg(target_os = "macos")]
    { Ok(status_name(unsafe{munnicato_media_status(flag)}).into()) }
    #[cfg(not(target_os = "macos"))]
    { let _=flag; Ok("unsupported".into()) }
}
#[tauri::command]
pub async fn request_media_permission(kind: String) -> Result<String,String> {
    let flag=camera_flag(&kind)?;
    #[cfg(target_os = "macos")]
    { tauri::async_runtime::spawn_blocking(move || status_name(unsafe{munnicato_request_media(flag)}).to_string()).await.map_err(|e|e.to_string()) }
    #[cfg(not(target_os = "macos"))]
    { let _=flag; Ok("unsupported".into()) }
}
#[tauri::command]
pub fn open_media_privacy_settings(kind: String) -> Result<(),String> {
    camera_flag(&kind)?;
    #[cfg(target_os = "macos")]
    {
        let url=if kind=="camera" {"x-apple.systempreferences:com.apple.preference.security?Privacy_Camera"} else {"x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone"};
        let status=std::process::Command::new("/usr/bin/open").arg(url).status().map_err(|e|e.to_string())?;
        if !status.success(){return Err("Could not open macOS Privacy & Security settings".into());} Ok(())
    }
    #[cfg(target_os = "windows")]
    {
        let url=if kind=="camera" {"ms-settings:privacy-webcam"} else {"ms-settings:privacy-microphone"};
        let status=std::process::Command::new("explorer.exe").arg(url).status().map_err(|e|e.to_string())?;
        let _=status; Ok(())
    }
    #[cfg(not(any(target_os = "macos", target_os = "windows")))]
    { Err("Open your operating system privacy settings manually.".into()) }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn valid_permission_kinds(){assert_eq!(camera_flag("camera"),Ok(1));assert_eq!(camera_flag("microphone"),Ok(0));assert!(camera_flag("other").is_err());}
    #[cfg(target_os = "macos")]
    #[test] fn status_mapping(){assert_eq!(status_name(0),"not-determined");assert_eq!(status_name(1),"restricted");assert_eq!(status_name(2),"denied");assert_eq!(status_name(3),"granted");}
}
