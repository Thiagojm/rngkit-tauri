# RngKit Auto-Update Implementation Plan

**Spec:** [2026-12-29-auto-update-design.md](../specs/2026-12-29-auto-update-design.md)
(approved 2026-12-29)

## Execution state

- **Approval:** spec approved; both phases authorized on 2026-12-29.
- **Execution mode:** continuous, with one user test at the end.
- **Completed:** Phases 1 and 2 (Steps 1-10). All `AGENTS.md` checks except the
  physical tests passed on Windows, with stable Rust and 1.94.
- **Windows rehearsal (Step 6):** 9.0.0 updated itself to 9.0.1 from a local
  server and reopened, with preferences and a PseudoRNG recording unchanged. A
  tampered package, a signature for another version, and a signature from
  another key were refused; an unreachable server was silent at startup and
  reported by the manual check. Update now was disabled during the session.
- **Signing (Step 8):** the workflow's signing and manifest commands ran locally
  with a throwaway key.
- **Released:** merged and published as v0.2.0 on 2026-12-29. The workflow signed
  both installers; the public `latest.json` and downloads verify against the
  app's public key.
- **User decisions after testing (2026-12-29):** the user asked the agent to run
  the final test, then merge and release. Startup notice, update, reopening, and
  offline start passed. Both GitHub secrets exist.
- **Real update:** on 2026-12-30 the user updated the installed 0.2.0 to 0.3.0 on
  Windows from the GitHub release; settings and recordings were kept.
- **Pending:** updating on Linux, never run.
- **Installed:** 0.2.0 on Windows over a removed 0.1.0; its check against GitHub
  reported the latest version, with preferences and recordings unchanged.
- **Next action:** install 0.2.0 on Ubuntu, then update it to 0.3.0.

## Goal and out of scope

Goal: an installed RngKit offers a newer published release and installs it after
one click, on Windows and Linux, as the spec describes.

Out of scope: the spec's non-goals, the version bump to 0.2.0, tagging,
publishing, and the front-end redesign.

## Corrections to the spec

Found while tracing the code. Neither changes the approved behavior.

1. The spec says a failed startup check is recorded as a diagnostic. Any
   diagnostic makes `ErrorPanel.svelte` visible, so every offline launch would
   show an error. A failed startup check is therefore **not** recorded.
   Failed installs and failed manual checks report through the update phase.
2. `deriveControls` does not disable **Start** or **Create** for a running file
   job; only the backend refuses. Both must be disabled in the UI during an
   update.

Step 9 applies correction 1 to the spec text.

## Prerequisites

1. **User:** generate a password-protected key outside the repository, with the
   command given at the start of Phase 1, and send only the content of the
   `.pub` file. Save the private key and password in a password manager.
2. Work on branch `feat/auto-update`, created from `main`.
3. Dependency approved with this plan: `tauri-plugin-updater` 2.14.x (stable),
   default features off, `rustls-tls` and `system-proxy` on. No npm package.

## Phase 1: Updating inside the app

**Goal:** a packaged app finds, verifies, and installs an update from a test
server.

### Step 1. State and lock

Files: `src-tauri/src/dto/state.rs`, `dto/mod.rs`, `coordinator/state.rs`,
`coordinator/fixtures.rs`.

- Add `FileJobState::Updating`, `UpdatePhase`, and `UpdateSnapshot`
  (`currentVersion`, `availableVersion`, `phase`) to `AppStateDto`.
- Add coordinator methods to begin and finish a check, and to begin and fail an
  install. Installing calls the existing `begin_file_job` and `finish_file_job`.

Accept: tests prove that an update is refused while collecting, stopping, or
during a file job; that collection and file jobs are refused while updating; and
that a failed install releases the lock and keeps the version available.

### Step 2. Update backend and commands

Files: `src-tauri/Cargo.toml`, `Cargo.lock`, `src-tauri/src/updates.rs` (new),
`src-tauri/src/commands/updates.rs` (new), `commands/mod.rs`, `lib.rs` (plugin,
managed handle, both handler lists), `src-tauri/tauri.conf.json`.

- `UpdateBackend` has blocking `check` and `install` methods, with a live and a
  fake implementation, like the project's other handles. The live one keeps
  the pending plugin `Update`.
- Commands: `check_for_update`, `install_update`, `open_download_page`, using
  `spawn_blocking` and never holding the coordinator lock while waiting.
- Check timeout 15 seconds; download limit 10 minutes.
- The bundle-type gate is a pure function of `Option<BundleType>`: only NSIS and
  Deb may use the network.
- Save preferences in `on_before_exit` (Windows), and before `restart` (Linux).
- `open_download_page` reuses `spawn_open` with the constant URL.
- Configure the user's public key, the HTTPS endpoint, `requireSignedVersion`,
  and passive mode.

Accept: tests with the fake backend cover no update, update found, check
failure, install failure and retry, double click, and the bundle-type gate.
No default test uses the network.

### Step 3. Security tests

File: `src-tauri/tests/security.rs`.

Accept: tests pin the exact endpoint, `requireSignedVersion: true`, no
`dangerous*` or `allowDowngrades` option, a non-empty public key, unchanged
capabilities and CSP, a constant download URL, and update errors without paths,
URLs, or raw error chains.

### Step 4. Banner, controls, and Help

Files: `src/ipc/types.ts`, `src/ipc/client.ts`, `src/state/types.ts`,
`src/state/app-state.svelte.ts`, `src/state/controls.ts`,
`src/state/mock-scenarios.ts`, `src/copy.ts`,
`src/components/app/UpdateBanner.svelte` (new), `AppShell.svelte`,
`src/pages/HelpPage.svelte`, and `tests/e2e/ipc-mock.ts`.

- Check once after `hydrate`. Merge only the `update` part of the answer, so a
  slow check cannot overwrite newer session state.
- Show the installing state immediately after the click.
- Add the `updating` reason and disable Start and Create (correction 2).
- Place "Version and updates" in the Help topics, with the privacy sentence.

Accept: unit and component tests cover each phase, the disabled reasons, silent
startup failure, visible manual failure, and Later. Playwright covers keyboard
use, 800x600, both themes, and contrast.

### Step 5. Automated verification

Run every check listed in `AGENTS.md` except the physical tests, including Rust
1.94, plus `npm audit` and an unbundled build. Independent parts run in
parallel. All must pass.

### Step 6. Windows rehearsal

In the scratch folder only, with a throwaway key and a config override that
changes `productName`, `mainBinaryName`, `identifier`, version, public key, and
endpoint (local server). A different binary name matters: the installer closes
a running program with the same name.

1. Build and install test version 9.0.0; serve 9.0.1.
2. Prove: update found, installed, and reopened as 9.0.1, with preferences and
   an existing recording unchanged.
3. Prove refusal of: a tampered package, one signed for another version, one
   signed with another key, and an unreachable server.
4. Prove that Update now is disabled during a PseudoRNG session.
5. Uninstall the test app and remove its files.

Accept: every item observed. The override is never committed. If one cannot be
performed, it is reported as not tested.

**User test for Phase 1:** run the test app, look at the banner and Help in both
themes, and update it once.

**Complete when:** Steps 1-6 pass, CI is green on the branch, and the user has
tested, unless continuous execution was chosen.

## Phase 2: Release pipeline and documents

**Goal:** publishing a draft release offers the update.

### Step 7. Manifest script

Files: `scripts/release/make-latest-json.py` (new, standard library only),
`tests/release/make-latest-json.test.sh` (new), `.github/workflows/ci.yml`.

Accept: tests cover correct output, and failure for a missing or duplicated
package, a missing signature, a signature from another key, and a signature
made for another version. CI runs them with the existing release tests.

### Step 8. Release workflow

Files: `.github/workflows/release.yml`, `src-tauri/tests/security.rs`.

- In `publish-draft`: check out the tag, set up Node 24, run
  `npm ci --ignore-scripts`, sign both installers, generate `latest.json`, then
  compute checksums and create the draft with `latest.json` attached.
- Update the header comment and the draft text.

Accept: tests prove that the secrets appear only in the signing step and that
`createUpdaterArtifacts` is still `false`. Run the same signing and manifest
commands locally with a throwaway key.

### Step 9. Documents

- `README.md`: updating, the startup check and what GitHub sees, and packaging.
- `docs/CONTEXT.md`: merged state, updater decisions, pending tests, and these
  release rules: a release that adds a `.deb` dependency cannot be delivered by
  the updater; publishing a stable draft offers it to every user; losing the key
  ends updates for installed apps.
- Spec: correction 1 and status. This plan: execution state.

### Step 10. Repeat Step 5

**User steps for Phase 2:** add both GitHub secrets, by hand or with the
commands given then. The agent only confirms that their names exist.

**Complete when:** Steps 7-10 pass, CI is green, and both secret names exist.

## After this plan (separate approvals)

1. Merge the branch.
2. Bump to 0.2.0, tag, inspect the draft (`latest.json` included), publish, and
   install it by hand on Windows and Ubuntu.
3. The next release, 0.2.1, is the first real proof of the update on both
   systems. Until then, Linux updating counts as untested.

## Risks and safeguards

- **Broken updater shipped in 0.2.0:** users would need another manual download.
  The Windows rehearsal and the Ubuntu user test reduce this risk.
- **Wrong key in the secrets:** the manifest script compares key IDs and fails
  the release before a draft exists.
- **Interrupted `dpkg`:** same risk as a manual install; reinstalling the `.deb`
  repairs it.
- **Startup races:** the update answer changes only the update state.

## Decision authority

- **Resolved:** everything in the spec and this plan.
- **Delegated:** names, layout details, copy polish, and test structure.
- **Needs renewed approval:** other dependencies, frontend permissions or CSP,
  automatic downloads, a different key location or endpoint, and anything that
  merges, tags, or publishes.
