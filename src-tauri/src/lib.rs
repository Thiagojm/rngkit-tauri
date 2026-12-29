//! RngKit desktop application backend.

pub mod collection;
pub mod combine;
pub mod commands;
pub mod coordinator;
pub mod diagnostics;
pub mod discovery;
pub mod dto;
pub mod errors;
pub mod lifecycle;
pub mod preferences;
pub mod reports;
pub mod updates;

use std::sync::Mutex;

use collection::CollectionHandle;
use commands::dialogs::DialogHandle;
use coordinator::AppCoordinator;
use discovery::DiscoveryHandle;
use preferences::{MonitorRect, PreferencesHandle, clamp_geometry};
use reports::ReportsHandle;
use tauri::{Manager, PhysicalPosition, PhysicalSize};

/// Reachable `rngkit-core` git revision pinned by this application.
pub const RNGKIT_CORE_REVISION: &str = "cbb04080096d86f9181735d7e92dde3a57966344";

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(Mutex::new(AppCoordinator::new()))
        .manage(DiscoveryHandle::live())
        .manage(CollectionHandle::live())
        .manage(ReportsHandle::live())
        .manage(lifecycle::LifecycleHandle::new())
        .setup(|app| {
            let prefs_path = app
                .path()
                .app_config_dir()
                .map(|dir| dir.join(preferences::PREFERENCES_FILE_NAME))
                .expect("app config directory");
            let prefs = PreferencesHandle::load_with_documents(prefs_path, || {
                app.path().document_dir().map_err(|_| {
                    crate::errors::SafeError::permission_denied(
                        "The Documents folder is unavailable.",
                    )
                })
            });
            {
                let coordinator = app.state::<Mutex<AppCoordinator>>();
                let mut coordinator = coordinator
                    .lock()
                    .unwrap_or_else(std::sync::PoisonError::into_inner);
                coordinator.apply_persisted_draft(&prefs.current());
                if let Some(warning) = prefs.warning() {
                    coordinator.set_preferences_warning(Some(warning));
                    coordinator.record_diagnostic(
                        dto::ErrorCode::UnsupportedInput,
                        "preferences were reset or incomplete",
                    );
                }
            }
            if let Some(window) = app.get_webview_window("main") {
                restore_window_geometry(&window, &prefs);
            }
            app.manage(DialogHandle::live(app.handle().clone()));
            app.manage(commands::device_setup::DeviceSetupHandle::live(
                app.handle().clone(),
            ));
            app.manage(updates::UpdatesHandle::live(app.handle().clone()));
            app.manage(prefs);
            Ok(())
        })
        .on_window_event(|window, event| {
            let Some(prefs) = window.try_state::<PreferencesHandle>() else {
                return;
            };
            match event {
                tauri::WindowEvent::Moved(position) => {
                    prefs.update_position(position.x, position.y);
                }
                tauri::WindowEvent::Resized(size) => {
                    prefs.update_size(size.width, size.height);
                }
                tauri::WindowEvent::CloseRequested { api, .. } => {
                    let _ = prefs.persist();
                    let policy = window
                        .try_state::<Mutex<AppCoordinator>>()
                        .map(|coordinator| {
                            let coordinator = coordinator
                                .lock()
                                .unwrap_or_else(std::sync::PoisonError::into_inner);
                            let policy =
                                lifecycle::close_policy(coordinator.snapshot().collection.state);
                            if policy != lifecycle::ClosePolicy::Allow {
                                api.prevent_close();
                            }
                            policy
                        })
                        .unwrap_or(lifecycle::ClosePolicy::Allow);
                    if policy != lifecycle::ClosePolicy::Allow {
                        lifecycle::on_close_requested(window, policy);
                    }
                }
                _ => {}
            }
        });

    #[cfg(debug_assertions)]
    let builder = builder.invoke_handler(tauri::generate_handler![
        commands::state::get_app_state,
        commands::state::acknowledge_outcome,
        commands::discovery::refresh_sources,
        commands::discovery::select_source,
        commands::preferences::set_sample_bits,
        commands::preferences::set_interval_seconds,
        commands::preferences::set_fold,
        commands::preferences::set_theme,
        commands::dialogs::choose_output_folder,
        commands::collection::start_collection,
        commands::collection::stop_collection,
        commands::collection::start_another_session,
        commands::collection::open_session_folder,
        commands::collection::open_collection_working_folder,
        commands::lifecycle::copy_diagnostics,
        commands::lifecycle::stop_and_exit,
        commands::reports::choose_report_input,
        commands::reports::generate_report,
        commands::reports::replace_report,
        commands::reports::open_report,
        commands::reports::open_report_folder,
        commands::reports::open_report_working_folder,
        commands::combine::choose_csv_inputs,
        commands::combine::remove_combine_input,
        commands::combine::clear_combine_inputs,
        commands::combine::create_derived,
        commands::combine::generate_derived,
        commands::combine::open_derived_folder,
        commands::combine::open_combine_working_folder,
        commands::device_setup::open_device_setup_folder,
        commands::updates::check_for_update,
        commands::updates::install_update,
        commands::updates::open_download_page,
        commands::dev::apply_dev_scenario,
    ]);

    #[cfg(not(debug_assertions))]
    let builder = builder.invoke_handler(tauri::generate_handler![
        commands::state::get_app_state,
        commands::state::acknowledge_outcome,
        commands::discovery::refresh_sources,
        commands::discovery::select_source,
        commands::preferences::set_sample_bits,
        commands::preferences::set_interval_seconds,
        commands::preferences::set_fold,
        commands::preferences::set_theme,
        commands::dialogs::choose_output_folder,
        commands::collection::start_collection,
        commands::collection::stop_collection,
        commands::collection::start_another_session,
        commands::collection::open_session_folder,
        commands::collection::open_collection_working_folder,
        commands::lifecycle::copy_diagnostics,
        commands::lifecycle::stop_and_exit,
        commands::reports::choose_report_input,
        commands::reports::generate_report,
        commands::reports::replace_report,
        commands::reports::open_report,
        commands::reports::open_report_folder,
        commands::reports::open_report_working_folder,
        commands::combine::choose_csv_inputs,
        commands::combine::remove_combine_input,
        commands::combine::clear_combine_inputs,
        commands::combine::create_derived,
        commands::combine::generate_derived,
        commands::combine::open_derived_folder,
        commands::combine::open_combine_working_folder,
        commands::device_setup::open_device_setup_folder,
        commands::updates::check_for_update,
        commands::updates::install_update,
        commands::updates::open_download_page,
    ]);

    builder
        .run(tauri::generate_context!())
        .expect("error while running RngKit");
}

fn restore_window_geometry<R: tauri::Runtime>(
    window: &tauri::WebviewWindow<R>,
    prefs: &PreferencesHandle,
) {
    let Some(saved) = prefs.current().window else {
        return;
    };
    let monitors: Vec<MonitorRect> = window
        .available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|monitor| {
            let position = monitor.position();
            let size = monitor.size();
            MonitorRect {
                x: position.x,
                y: position.y,
                width: size.width,
                height: size.height,
            }
        })
        .collect();
    let clamped = clamp_geometry(saved, &monitors);
    let _ = window.set_position(PhysicalPosition::new(clamped.x, clamped.y));
    let _ = window.set_size(PhysicalSize::new(clamped.width, clamped.height));
    prefs.set_clamped_window(clamped);
}

#[cfg(test)]
mod tests {
    use super::RNGKIT_CORE_REVISION;

    #[test]
    fn matches_backend_dependency_pins() {
        let manifest = include_str!("../Cargo.toml");
        let pinned_revisions: Vec<&str> = manifest
            .lines()
            .filter(|line| line.trim_start().starts_with("rngkit-"))
            .filter_map(|line| {
                line.split_once("rev = \"")
                    .and_then(|(_, value)| value.split_once('"').map(|(revision, _)| revision))
            })
            .collect();
        assert!(!pinned_revisions.is_empty());
        assert!(
            pinned_revisions
                .iter()
                .all(|revision| *revision == RNGKIT_CORE_REVISION)
        );

        let lockfile = include_str!("../Cargo.lock");
        let expected_source = format!(
            "source = \"git+https://github.com/Thiagojm/rngkit-core?rev={0}#{0}\"",
            RNGKIT_CORE_REVISION
        );
        let lock_sources: Vec<&str> = lockfile
            .lines()
            .map(str::trim)
            .filter(|line| {
                line.starts_with("source = \"git+https://github.com/Thiagojm/rngkit-core?rev=")
            })
            .collect();
        assert!(!lock_sources.is_empty());
        assert!(lock_sources.iter().all(|source| *source == expected_source));
    }

    #[test]
    fn linked_library_crates_compile_without_hardware() {
        let bits = rngkit_core::SampleBits::new(8).expect("sample bits");
        assert_eq!(bits.get(), 8);
        let _ = std::any::type_name::<rngkit_analysis::Accumulator>();
        let _ = std::any::type_name::<rngkit_sources::SourceConfig>();
        let _ = std::any::type_name::<rngkit_sources::DiscoveryReport>();
        let _ = std::any::type_name::<rngkit_engine::EngineConfig>();
        let _ = rngkit_recording::CONCATENATION_KIND;
        let _ = rngkit_xlsx::REF_PLUS;
    }

    #[test]
    fn production_start_is_idle() {
        let snapshot = crate::coordinator::AppCoordinator::new().snapshot();
        assert_eq!(snapshot.collection.state, crate::dto::CollectionState::Idle);
        assert!(snapshot.collection.candidates.is_empty());
    }
}
