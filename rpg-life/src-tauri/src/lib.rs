mod domain;
mod db;
mod commands;

use commands::session::SessionState;
use tauri::Manager;
use std::sync::Mutex;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            // Initialize database
            let app_dir = tauri::Manager::path(app)
                .app_data_dir()
                .expect("Nie można znaleźć katalogu danych aplikacji");
            std::fs::create_dir_all(&app_dir).ok();
            let db_path = app_dir.join("rpg_life.db");

            let database = db::Database::new(db_path)
                .expect("Nie można otworzyć bazy danych");
            database.seed_initial_data();

            app.manage(database);
            app.manage(SessionState {
                active: Mutex::new(None),
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::game::get_game_overview,
            commands::game::get_map_data,
            commands::game::get_reports,
            commands::game::mark_report_read,
            commands::game::get_settings,
            commands::game::save_settings,
            commands::session::start_focus_session,
            commands::session::complete_focus_session,
            commands::session::cancel_focus_session,
            commands::session::get_session_status,
            commands::management::queue_building,
            commands::management::cancel_build_queue_item,
            commands::management::recruit_units,
            commands::management::send_expedition,
            commands::management::get_building_cost,
            commands::management::get_unit_costs,
            commands::management::advance_era,
        ])
        .build(tauri::generate_context!())
        .expect("Błąd podczas budowania aplikacji Tauri");

    app.run(|_, _| {});
}
