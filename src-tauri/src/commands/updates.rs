//! Update IPC. Accepts no version, path, or URL from the frontend.

use std::path::Path;
use std::sync::{Mutex, PoisonError};

use tauri::{AppHandle, Manager, State};

use crate::coordinator::AppCoordinator;
use crate::dto::AppStateDto;
use crate::errors::SafeError;
use crate::reports::spawn_open;
use crate::updates::{DOWNLOAD_PAGE, UpdatesHandle, persist_preferences};

#[tauri::command]
pub async fn check_for_update(
    app: AppHandle,
    coordinator: State<'_, Mutex<AppCoordinator>>,
) -> Result<AppStateDto, SafeError> {
    let checked = tauri::async_runtime::spawn_blocking(move || {
        app.state::<UpdatesHandle>()
            .check(&app.state::<Mutex<AppCoordinator>>())
    })
    .await;
    checked.or_else(|_| {
        let mut coordinator = coordinator.lock().unwrap_or_else(PoisonError::into_inner);
        coordinator.finish_update_check(Err(SafeError::unexpected_failure()));
        Ok(coordinator.snapshot())
    })
}

#[tauri::command]
pub async fn install_update(
    app: AppHandle,
    coordinator: State<'_, Mutex<AppCoordinator>>,
) -> Result<AppStateDto, SafeError> {
    let attempt = tauri::async_runtime::spawn_blocking(move || {
        if app
            .state::<UpdatesHandle>()
            .install(&app.state::<Mutex<AppCoordinator>>())?
        {
            persist_preferences(&app);
            app.restart();
        }
        Ok(())
    })
    .await;
    let mut coordinator = coordinator.lock().unwrap_or_else(PoisonError::into_inner);
    match attempt {
        Ok(result) => result?,
        Err(_) => coordinator.fail_update_install(),
    }
    Ok(coordinator.snapshot())
}

#[tauri::command]
pub fn open_download_page() -> Result<(), SafeError> {
    spawn_open(Path::new(DOWNLOAD_PAGE))
}
