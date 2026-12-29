# RngKit Auto-Update Design

**Status:** Approved by the user on 2026-12-29.

**Date:** 2026-12-29

**Relationship to existing designs:** Replaces only the statements that the
updater and update signing are out of scope. Recording, statistics, privacy,
IPC authority, and release gates remain in force.

## 1. Context

- v0.1.0 is public on GitHub as a per-user Windows NSIS installer and an amd64
  `.deb`. It has no updater and makes no network requests.
- `release.yml` builds both packages from a `v*` tag and opens a draft release.
  The maintainer publishes the draft by hand.
- `coordinator` already allows only one file job at a time and refuses one
  while a session is collecting or stopping (`begin_file_job`, `start`).
- The stable `tauri-plugin-updater` 2.14.1 installs NSIS and `.deb` packages,
  needs Rust 1.90, and always verifies a minisign signature. With
  `requireSignedVersion` it also rejects a package whose signed version
  differs from the announced one.
- Tauri CLI 2.13.1 records the package type in the binary while bundling, and
  can sign a finished file separately: `tauri signer sign --app-version`.

## 2. Goals and non-goals

Goals:

1. An installed app tells the user that a newer stable release exists.
2. The user installs it from the app with one action, on Windows and Linux.
3. An update never interrupts a session or a file job, and never touches
   recordings, reports, or preferences.
4. Without internet the app works exactly as it does today.
5. Publishing a draft release is all the maintainer does to offer an update.

Non-goals: silent or background downloads, forced updates, prerelease
channels, downgrades, delta updates, showing release notes inside the app, a
setting to turn the check off, Windows code signing (SmartScreen warnings on
manually downloaded installers remain), and other package formats.

## 3. User experience

**Startup.** An installed app checks once, in the background, after the window
has loaded. No update, no internet, and any other failure show nothing. A
failed startup check is not recorded as a diagnostic, because any diagnostic
opens the error panel and every offline launch would show it.

**Banner.** When an update exists, a non-modal banner under the header, on every
screen, reads:

> RngKit 0.2.1 is available. You have 0.2.0. RngKit will close to install it and
> then open again.

Actions: **Update now**, **Release notes** (opens the browser), and **Later**
(hides the banner until the next launch or manual check).

- While a session is collecting or stopping, or a file job is running,
  **Update now** is disabled with the reason visible and linked by
  `aria-describedby`.
- After the click, the banner shows "Downloading and installing RngKit 0.2.1..."
  and Start, Reports, and Combine actions are disabled through the existing
  job lock. There is no percentage: the packages are under 10 MB.
- On Linux the banner adds: "Your system will ask for an administrator
  password."
- On failure the banner says "The update was not installed. Your current
  version still works." with **Try again** and **Open download page**.

**Help.** A "Version and updates" section shows the installed version and a
**Check for updates** button. Unlike the startup check, it always reports a
result: up to date, update available (the banner reappears), or could not check.
Its text also says that RngKit contacts GitHub at startup to look for a new
version and sends no session data.

## 4. Architecture

All update logic is in Rust. The frontend gets no updater permission, no npm
plugin, and no network access: capabilities and CSP do not change.

| Part | Responsibility |
| --- | --- |
| `src-tauri/src/updates.rs` (new) | Backend trait (live and fake), the pending update, check and install flow |
| `src-tauri/src/commands/updates.rs` (new) | `check_for_update`, `install_update`, `open_download_page` |
| `coordinator`, `dto` | `FileJobState::Updating` and an `update` snapshot |
| `UpdateBanner.svelte` (new), `HelpPage.svelte` | Presentation only |

**Snapshot.** `AppStateDto.update` holds `currentVersion`,
`availableVersion | null`, and `phase`: `idle`, `checking`, `upToDate`,
`available`, `installing`, `checkFailed`, or `installFailed`. **Later** is
frontend-only state.

**Check.** The command runs only when the binary's bundle type is NSIS or Deb.
Development and `--no-bundle` builds report `idle` and never use the network;
their Help button is disabled with "Updates are available only in the installed
app." The request times out after 15 seconds. A check during another check or
an installation returns the current snapshot. The startup check maps
`checkFailed` to no visible message.

**Install.**

1. Take the `Updating` file job. This atomically refuses an active session or
   job, and then refuses new ones until it is released.
2. Download with a 10-minute limit. The plugin verifies signature and version.
3. Install on a blocking thread, never holding the coordinator lock.
4. Windows: preferences are saved in the plugin's `on_before_exit`, the
   installer runs in passive mode (progress bar only), and the app restarts.
   Linux: `dpkg -i` runs through the system password prompt; then preferences
   are saved and the app restarts.
5. Any failure releases the job, keeps the update available, and sets
   `installFailed`.

**Links.** `open_download_page` opens a backend constant,
`https://github.com/Thiagojm/rngkit-tauri/releases/latest`. It takes no
argument and never uses a URL from the manifest.

**Configuration** (`tauri.conf.json`, `plugins.updater`): the public key,
`requireSignedVersion: true`, passive install mode, and one endpoint:
`https://github.com/Thiagojm/rngkit-tauri/releases/latest/download/latest.json`.
GitHub's `latest` ignores drafts and prereleases, so publishing the draft is what
offers the update, and release candidates never reach users.

## 5. Release pipeline

`createUpdaterArtifacts` stays `false`, so local and CI builds need no key.

In `release.yml`, only the tag-only `publish-draft` job changes. After
downloading both installers it:

1. checks out the tag and installs the locked CLI with
   `npm ci --ignore-scripts`;
2. signs each installer with `tauri signer sign --app-version <version>`. The
   secrets are visible to this step only, so build dependencies never see them;
3. runs `scripts/release/make-latest-json.py`, which writes `latest.json` with
   the version, date, and entries `windows-x86_64-nsis` and `linux-x86_64-deb`
   using the tag's download URLs. It fails if a package or signature is missing
   or duplicated, or if a signature's key ID differs from the public key in
   `tauri.conf.json`;
4. attaches `latest.json` to the draft along with the installers and
   checksums.

The draft text drops the statement that the updater is out of scope.

## 6. Signing key

- The user generates a password-protected key on their own computer. The agent
  never sees the private key or password.
- GitHub Actions secrets: `TAURI_SIGNING_PRIVATE_KEY` and
  `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. The user keeps a copy of both in a
  password manager. Only the public key is committed.
- Losing the key means installed apps can no longer update; users would have to
  install a version with a new key by hand.
- Accepted risk: whoever controls the GitHub account could sign an update.

## 7. Limits and edge cases

- **v0.1.0 users** must install the first updater-enabled version by hand.
- **Linux dependencies:** `dpkg -i` does not download packages. A release that
  adds a `.deb` dependency cannot be delivered this way, and the plan must record
  this as a release rule.
- **Linux password prompt:** the plugin uses `pkexec`, then `zenity` or
  `kdialog`, then `sudo`. Cancelling the first prompt can therefore show a
  second one. Cancelling everything leaves the current version in place.
- **Closing during a download** is allowed and abandons the update.
- **Windows installer failure after RngKit closes:** the app cannot report it.
  The installer shows its own error and the next launch offers the update again.
- **Unsaved screen state**, such as a Combine selection, is lost on restart.
  Files on disk are not affected.
- **Privacy:** GitHub receives the IP address and a generic updater user agent.
  Nothing about sessions, devices, or preferences is sent.

## 8. Acceptance criteria and validation

| Criterion | Validation |
| --- | --- |
| Startup check is silent on failure; manual check reports it | Rust tests with the fake backend; component tests |
| No update during a session or file job, and neither can start during an update | Coordinator tests in both directions |
| A failed install releases the lock and can be retried | Rust test |
| Development and unbundled builds never use the network | Rust test on the bundle-type gate |
| Errors shown or recorded contain no paths, URLs, or raw error chains | Existing redaction checks extended |
| Capabilities and CSP unchanged; endpoint is HTTPS; signed version required | `security.rs` |
| Banner works by keyboard, at 800x600, in both themes | Playwright |
| `latest.json` is correct; bad input fails the release | Script test in CI, next to the existing release tests |
| Secrets appear only in the signing step | `security.rs` on `release.yml` |
| A real update works on Windows | Local rehearsal below, then the first real update |
| A real update works on Ubuntu | User test; cannot be proven on this Windows machine or by CI |

**Rehearsal before any release:** build two versions of a separately named test
app with a throwaway key and a local server, install the older one, and update
it. Tampered, wrongly versioned, and unreachable packages must be refused. The
different name and identifier keep it apart from an installed RngKit. The
throwaway configuration is never committed.

## 9. Alternatives rejected

- **Only link to the download page:** smallest, but the user still downloads and
  installs by hand, which is what this feature removes.
- **The plugin's JavaScript API:** would add frontend permissions and place the
  collection lock outside the backend that owns it.
- **`createUpdaterArtifacts: true`:** would expose the key to the whole build and
  make local installer builds fail without it.
- **AppImage for Linux:** updates without a password, but adds a third package
  format and does not help `.deb` users.

## 10. Resolved decisions

- User, 2026-12-29: notify, and install only after a click.
- User, 2026-12-29: key in GitHub Actions secrets plus the user's own copy.
- Assumption: the first updater-enabled version is 0.2.0. Tagging and publishing
  it are separate approvals.
