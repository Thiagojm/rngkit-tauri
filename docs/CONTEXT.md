# Project context

## What it is

RngKit is a Windows-first Tauri 2 + Svelte 5 desktop app that collects fixed-size samples from one selected source (BitBabbler, TrueRNG, RDSEED, PseudoRNG), shows cumulative Z live, records sessions, writes XLSX reports, and combines compatible CSVs. v0.1.0 is published on GitHub (unsigned Windows NSIS and amd64 `.deb`).

## Map

- `src/pages`, `src/components`: Collect, Reports, Combine, Help. `src/state`: app state. `src/chart`: uPlot live chart.
- `src-tauri/src`: `coordinator` (lifecycle), `collection`, `reports`, `combine`, `commands` (IPC), `preferences.rs`, `diagnostics.rs`.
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
- Legacy v3 CSV clocks are local time; current CSV clocks are UTC. Charts show local time.
- Invalid session settings block Start; never collect with stale accepted values.
- UI is English, 800x600 minimum, 4.5:1 text contrast, reduced motion supported. It says "combined file"; codes, manifests, and Help's File formats keep "derived bundle".
- Device setup: WinUSB only for BitBabbler `0403:7840`; manufacturer CDC for TrueRNG3 `04d8:f5fe`. On Linux, never unload `ftdi_sio` or grant world access. The app never runs Zadig, INF installs, or the Linux helper.
- TrueRNG INF/CAT stay out of the package until redistribution permission is documented.
- NSIS is per-user and downloads WebView2 if missing, to keep the installer small.
- `release.yml` packages only on `v*` tags or manual dispatch, after versions agree and CI passed on the exact SHA; tags create a draft.
- TrueRNGpro, RngKitPSG v2, multi-source, and statistical inference are non-goals for now.

## Where we are

The usability polish is on `main`. The 2026-12-29 review confirmed counting, Z, and both charts; its findings are open below. BitBabbler and TrueRNG were reviewed in code only.

## Next

1. Fix review findings:
   - Combine misorders mixed current (UTC) and legacy (local) CSVs.
   - Reports on a current CSV without manifest show wrong start and duration.
   - Native-session reports do not check CSV counts against the BIN.
   - The XLSX Summary sheet stores numbers as text.
   - The XLSX chart time labels overlap the zero line and lack dates; zeros are not shown.
2. Auto-update from GitHub releases on Windows and Linux (needs design).
3. Redesign the front end to be prettier and friendlier (needs design).

Pending tests:
- NSIS with WebView2 present, missing, and offline when present; Help kit as standard user; uninstall preserving session data.
- Linux hardware: both devices after login/reconnect, repeated setup, unrelated FTDI unchanged.
- Remaining open/folder actions, display scaling, screen reader, symlink privileges, native 100k/1M chart.

Deferred:
- Sample-count limit with automatic finalization, then session name and notes.
- Cleanup of old TrueRNG INF/CAT left by updates; signing; Store.
