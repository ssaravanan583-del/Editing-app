// VT Video Studio — Tauri backend entry point.
//
// V1 milestone 1 only needs the OS file dialog and filesystem access
// (media import, .vtproj save/open). The FFmpeg export pipeline will be
// added as a Tauri sidecar/shell command in a later milestone — see
// src/engine/ffmpeg/ffmpegService.ts on the frontend for the planned shape.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .run(tauri::generate_context!())
        .expect("error while running VT Video Studio");
}
