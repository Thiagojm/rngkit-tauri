//! Update flow with a fake backend. Never uses the network.

use std::sync::{Arc, Mutex};

use rngkit_lib::coordinator::{AppCoordinator, pseudo_candidate};
use rngkit_lib::dto::{ErrorCode, FileJobState, SafeError, UpdatePhase};
use rngkit_lib::updates::{UpdateBackend, UpdatesHandle, can_update};
use tauri::utils::config::BundleType;

struct Fake {
    supported: bool,
    check: Result<Option<String>, SafeError>,
    installs: Mutex<Vec<bool>>,
}

impl UpdateBackend for Fake {
    fn supported(&self) -> bool {
        self.supported
    }
    fn check(&self) -> Result<Option<String>, SafeError> {
        self.check.clone()
    }
    fn install(&self) -> Result<(), SafeError> {
        if self.installs.lock().expect("installs").remove(0) {
            Ok(())
        } else {
            Err(SafeError::unexpected_failure())
        }
    }
}

fn handle(check: Result<Option<String>, SafeError>, installs: Vec<bool>) -> UpdatesHandle {
    UpdatesHandle(Arc::new(Fake {
        supported: true,
        check,
        installs: Mutex::new(installs),
    }))
}

fn found() -> Result<Option<String>, SafeError> {
    Ok(Some("9.9.9".into()))
}

fn ready() -> AppCoordinator {
    let mut coordinator = AppCoordinator::new();
    let generation = coordinator.begin_discover().expect("discover");
    coordinator
        .complete_discover(generation, vec![pseudo_candidate()])
        .expect("complete");
    let token = coordinator.snapshot().collection.candidates[0]
        .token
        .clone();
    coordinator.select_token(&token).expect("select");
    coordinator.set_output_root_label("Output").expect("root");
    coordinator
}

#[test]
fn only_installed_packages_can_update() {
    assert!(can_update(Some(BundleType::Nsis)));
    assert!(can_update(Some(BundleType::Deb)));
    assert!(!can_update(None));
    assert!(!can_update(Some(BundleType::AppImage)));
}

#[test]
fn unsupported_builds_never_reach_the_backend_check() {
    let updates = UpdatesHandle(Arc::new(Fake {
        supported: false,
        check: found(),
        installs: Mutex::default(),
    }));
    let snapshot = updates.check(&Mutex::new(AppCoordinator::new()));
    assert_eq!(snapshot.update.phase, UpdatePhase::Idle);
    assert_eq!(snapshot.update.available_version, None);
}

#[test]
fn check_reports_each_result_without_diagnostics() {
    for (result, phase, version) in [
        (Ok(None), UpdatePhase::UpToDate, None),
        (found(), UpdatePhase::Available, Some("9.9.9")),
        (
            Err(SafeError::unexpected_failure()),
            UpdatePhase::CheckFailed,
            None,
        ),
    ] {
        let snapshot = handle(result, vec![]).check(&Mutex::new(AppCoordinator::new()));
        assert_eq!(snapshot.update.phase, phase);
        assert_eq!(snapshot.update.available_version.as_deref(), version);
        assert_eq!(snapshot.update.current_version, env!("CARGO_PKG_VERSION"));
        assert!(snapshot.diagnostics.is_empty());
    }
}

#[test]
fn failed_install_releases_the_lock_and_can_be_retried() {
    let coordinator = Mutex::new(AppCoordinator::new());
    let updates = handle(found(), vec![false, true]);
    updates.check(&coordinator);

    assert!(!updates.install(&coordinator).expect("attempt"));
    let snapshot = coordinator.lock().expect("lock").snapshot();
    assert_eq!(snapshot.update.phase, UpdatePhase::InstallFailed);
    assert_eq!(snapshot.update.available_version.as_deref(), Some("9.9.9"));
    assert_eq!(snapshot.file_job, FileJobState::Idle);

    assert!(updates.install(&coordinator).expect("retry"));
    let snapshot = coordinator.lock().expect("lock").snapshot();
    assert_eq!(snapshot.file_job, FileJobState::Updating);
}

#[test]
fn install_needs_a_found_update_and_runs_once() {
    let mut coordinator = AppCoordinator::new();
    let error = coordinator
        .begin_update_install()
        .expect_err("nothing found");
    assert_eq!(error.code, ErrorCode::InvalidTransition);

    assert!(coordinator.begin_update_check());
    assert!(!coordinator.begin_update_check(), "one check at a time");
    coordinator
        .begin_update_install()
        .expect_err("still checking");
    coordinator.finish_update_check(found());
    coordinator.begin_update_install().expect("install");
    coordinator
        .begin_update_install()
        .expect_err("double click");
    assert!(
        !coordinator.begin_update_check(),
        "no check while installing"
    );
}

#[test]
fn update_and_session_exclude_each_other() {
    let mut coordinator = ready();
    assert!(coordinator.begin_update_check());
    coordinator.finish_update_check(found());

    coordinator.start().expect("start");
    let error = coordinator.begin_update_install().expect_err("collecting");
    assert_eq!(error.code, ErrorCode::OperationConflict);
    coordinator.request_stop().expect("stop");
    coordinator.begin_update_install().expect_err("stopping");
    assert_eq!(
        coordinator.snapshot().update.phase,
        UpdatePhase::Available,
        "a refused install keeps the update available"
    );
    coordinator.finish_completed().expect("complete");
    coordinator.start_another().expect("another");

    coordinator.begin_update_install().expect("install");
    let error = coordinator.start().expect_err("updating");
    assert_eq!(error.code, ErrorCode::OperationConflict);
}

#[test]
fn update_and_file_job_exclude_each_other() {
    let mut coordinator = AppCoordinator::new();
    assert!(coordinator.begin_update_check());
    coordinator.finish_update_check(found());

    coordinator
        .begin_file_job(FileJobState::Combining)
        .expect("job");
    coordinator.begin_update_install().expect_err("job running");
    coordinator.finish_file_job().expect("finish");

    coordinator.begin_update_install().expect("install");
    coordinator
        .begin_file_job(FileJobState::Inspecting)
        .expect_err("updating");
}
