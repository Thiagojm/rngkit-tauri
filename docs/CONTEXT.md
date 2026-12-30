# Project context

## What it is

RngKit is a Windows-first Tauri 2 + Svelte 5 desktop app that collects fixed-size samples from one selected source (BitBabbler, TrueRNG, RDSEED, PseudoRNG), shows cumulative Z live, records sessions, writes XLSX reports, and combines compatible CSVs. v0.2.0 is published on GitHub (unsigned Windows NSIS and amd64 `.deb`).

## Map

- `src/pages`, `src/components`: Collect, Reports, Combine, Help. `src/state`: app state. `src/chart`: uPlot live chart.
- `src-tauri/src`: `coordinator` (lifecycle), `collection`, `reports`, `combine`, `commands` (IPC), `updates.rs`, `preferences.rs`, `diagnostics.rs`.
- `src-tauri/resources/device-setup`: offline driver/udev kit bundled with the app.
- [rngkit-core](https://github.com/Thiagojm/rngkit-core): sources, counting, statistics, recording, readers, concatenation, XLSX. Fix those there, then bump the pin.
- `docs/specs`, `docs/plans`: approved designs and history. Where they cite `PROJECT_CONTEXT.md`, `DECISIONS.md`, or `TODO.md` of this repository, this file replaced them.

## Decisions and constraints

- One explicitly selected source per session. No silent selection, fallback, XOR between sources, reconnect, resume, or force quit: data origin must be certain.
- Discovery never opens a source; startup discovers once and selects nothing.
- Z = (2C - N) / sqrt(N). Z and +/-1.96 are descriptive: no p-values, confidence claims, or pass/fail. Help keeps "Z shows balance over time; it does not certify randomness."
- The live chart keeps every committed point.
- Never persist or expose entropy (outside session recordings), seeds, serials, selectors, device paths, or raw diagnostic chains.
- Capabilities stay `core:default` and `dialog:default`, with restricted CSP. Open actions use only backend-known paths, never frontend paths.
- A native session is BIN + CSV + `manifest.json`; the CSV is the commit marker. A present manifest is authoritative; never advise deleting it to bypass validation.
- Inputs are never modified and outputs never overwritten; an existing XLSX needs explicit Replace.
- Combine is CSV-only and needs equal bits and interval; source and fold may differ. Output is schema 2, or schema 3 when mixed; schema 1 stays readable. Manifests hold no absolute paths.
- Legacy v3 clocks are local time without a zone; they are converted to UTC with this computer's time zone. Current CSV clocks are UTC. Charts show local time.
- Native-session reports do not recount the BIN against the CSV; the user judged that check unnecessary.
- Invalid session settings block Start; never collect with stale accepted values.
- UI is English, 800x600 minimum, 4.5:1 text contrast, reduced motion supported. It says "combined file"; codes, manifests, and Help's File formats keep "derived bundle".
- Device setup: WinUSB only for BitBabbler `0403:7840`; manufacturer CDC for TrueRNG3 `04d8:f5fe`. On Linux, never unload `ftdi_sio` or grant world access. The app never runs Zadig, INF installs, or the Linux helper.
- TrueRNG INF/CAT stay out of the package until redistribution permission is documented.
- Type checks run TypeScript 7 (`@typescript/native`); `typescript` stays at 6 only because typescript-eslint needs it.
- Updates (from 0.2.0): one check at startup, silent on failure and never recorded as a diagnostic (that would open the error panel offline); download and install only on click, never during a session or file job. Only NSIS and `.deb` builds use the network.
- The updater requires a signature for the exact version; the public key is in `tauri.conf.json`. The private key exists only in GitHub secrets and the user's copy: losing it ends updates for installed apps. Never read or request it.
- `createUpdaterArtifacts` stays `false`; only the draft job of `release.yml` signs, so branch builds need no key.
- A release that adds a `.deb` dependency cannot reach users through the updater (`dpkg -i` does not install dependencies).
- The app icon source is `public/favicon.svg`; after editing it, run `npx tauri icon` to a temporary folder and copy only the files already in `src-tauri/icons`.
- The menu shows "Update to X", which only opens the banner: installing closes the app, so it needs the banner's own button.
- NSIS is per-user and downloads WebView2 if missing, to keep the installer small.
- `release.yml` packages only on `v*` tags or manual dispatch, after versions agree and CI passed on the exact SHA; tags create a draft. Publishing a stable draft offers it to every installed app.
- TrueRNGpro, RngKitPSG v2, multi-source, and statistical inference are non-goals for now.

## Where we are

v0.2.0 is the first version with the updater; its [plan](plans/2026-12-29-auto-update-plan.md) records what was tested. 0.1.0 cannot update itself. The redesigned interface and the new icon are on `main`, not released. A second visual pass (Reports, Combine, and Help layouts, rewritten Help text) is on `feat/visual-polish`, checked only in the browser build.

## Next

1. The user checks the redesign, including `feat/visual-polish`, in the native window. Do not release 0.3.0 until the user asks: they chose to wait.
2. The user installs 0.2.0 by hand on Ubuntu (Windows is done); 0.3.0 will be the first real update on both.

Pending tests:
- Updating on Linux (password prompt, install, reopen) and updating from a real GitHub release.
- NSIS with WebView2 present, missing, and offline when present; Help kit as standard user; uninstall preserving session data.
- Linux hardware: both devices after login/reconnect, repeated setup, unrelated FTDI unchanged.
- The redesign on Linux and in a native session with real devices.
- Remaining open/folder actions, display scaling, screen reader, symlink privileges, native 100k/1M chart.

Deferred:
- Sample-count limit with automatic finalization, then session name and notes.
- Cleanup of old TrueRNG INF/CAT left by updates; Windows code signing; Store.
