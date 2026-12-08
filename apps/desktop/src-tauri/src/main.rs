#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod storage;
mod reminders;
mod media_permissions;
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_window_state::Builder::default().build())
        .invoke_handler(tauri::generate_handler![storage::state_get,storage::state_put,storage::state_list,storage::media_list,storage::media_begin,storage::media_append,storage::media_commit,storage::media_read,storage::media_delete,storage::media_metadata,storage::backup_create,storage::backup_list,storage::backup_restore,storage::backup_export,storage::backup_import,storage::storage_check,storage::draft_begin,storage::draft_list,storage::draft_discard,storage::draft_promote,reminders::notify_practice,media_permissions::media_permission_status,media_permissions::request_media_permission,media_permissions::open_media_privacy_settings])
        .run(tauri::generate_context!())
        .expect("failed to start Munnicato Desktop");
}
