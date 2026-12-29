//! Checks for and installs a newer published release. Nothing is downloaded
//! until the user asks, and never while a session or file job is active.

use std::sync::{Arc, Mutex, PoisonError};
use std::time::Duration;

use tauri::utils::config::BundleType;
use tauri::{AppHandle, Manager, Runtime};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::coordinator::AppCoordinator;
use crate::dto::AppStateDto;
use crate::errors::SafeError;
use crate::preferences::PreferencesHandle;

pub const DOWNLOAD_PAGE: &str = "https://github.com/Thiagojm/rngkit-tauri/releases/latest";

const CHECK_TIMEOUT: Duration = Duration::from_secs(15);
const DOWNLOAD_TIMEOUT: Duration = Duration::from_secs(10 * 60);

/// Blocking update operations. Errors never carry paths, URLs, or raw chains.
pub trait UpdateBackend: Send + Sync {
    fn supported(&self) -> bool;
    /// The newer version, if there is one.
    fn check(&self) -> Result<Option<String>, SafeError>;
    /// Installs the version found by the last check. On Windows the live
    /// implementation exits the process instead of returning success.
    fn install(&self) -> Result<(), SafeError>;
}

#[derive(Clone)]
pub struct UpdatesHandle(pub Arc<dyn UpdateBackend>);

impl UpdatesHandle {
    #[must_use]
    pub fn live<R: Runtime>(app: AppHandle<R>) -> Self {
        Self(Arc::new(LiveBackend {
            app,
            pending: Mutex::new(None),
        }))
    }

    pub fn check(&self, coordinator: &Mutex<AppCoordinator>) -> AppStateDto {
        if self.0.supported() && lock(coordinator).begin_update_check() {
            let result = self.0.check();
            lock(coordinator).finish_update_check(result);
        }
        lock(coordinator).snapshot()
    }

    /// Returns true when the new version is installed and the app must restart.
    pub fn install(&self, coordinator: &Mutex<AppCoordinator>) -> Result<bool, SafeError> {
        lock(coordinator).begin_update_install()?;
        let installed = self.0.install().is_ok();
        if !installed {
            lock(coordinator).fail_update_install();
        }
        Ok(installed)
    }
}

/// Only installed packages can update; development builds never use the network.
#[must_use]
pub fn can_update(bundle: Option<BundleType>) -> bool {
    matches!(bundle, Some(BundleType::Nsis | BundleType::Deb))
}

pub(crate) fn persist_preferences<R: Runtime>(app: &AppHandle<R>) {
    if let Some(prefs) = app.try_state::<PreferencesHandle>() {
        let _ = prefs.persist();
    }
}

fn lock<T>(mutex: &Mutex<T>) -> std::sync::MutexGuard<'_, T> {
    mutex.lock().unwrap_or_else(PoisonError::into_inner)
}

struct LiveBackend<R: Runtime> {
    app: AppHandle<R>,
    pending: Mutex<Option<Update>>,
}

impl<R: Runtime> UpdateBackend for LiveBackend<R> {
    fn supported(&self) -> bool {
        can_update(tauri::utils::platform::bundle_type())
    }

    fn check(&self) -> Result<Option<String>, SafeError> {
        let app = self.app.clone();
        let updater = self
            .app
            .updater_builder()
            .timeout(CHECK_TIMEOUT)
            // The Windows installer ends the process without a window-close event.
            .on_before_exit(move || persist_preferences(&app))
            .build()
            .map_err(|_| SafeError::unexpected_failure())?;
        let mut update = tauri::async_runtime::block_on(updater.check())
            .map_err(|_| SafeError::unexpected_failure())?;
        if let Some(update) = &mut update {
            update.timeout = Some(DOWNLOAD_TIMEOUT);
        }
        let version = update.as_ref().map(|update| update.version.clone());
        *lock(&self.pending) = update;
        Ok(version)
    }

    fn install(&self) -> Result<(), SafeError> {
        let update = lock(&self.pending)
            .clone()
            .ok_or_else(SafeError::unexpected_failure)?;
        tauri::async_runtime::block_on(update.download_and_install(|_, _| {}, || {}))
            .map_err(|_| SafeError::unexpected_failure())
    }
}
