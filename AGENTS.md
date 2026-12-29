# Agent instructions

Before continuing work or planning a feature, read `docs/CONTEXT.md`. If a fact there disagrees with the code, trust the code, tell the user, and correct the file. If the code violates a decision or constraint, change neither and tell the user.

## Commands

```text
npm ci
npm run format:check
npm run check
npm run lint
npm run test:unit -- --run
npm run test:e2e
npm run build
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo clippy --locked --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings
cargo test --locked --manifest-path src-tauri/Cargo.toml --all-targets
cargo +1.94.0 test --locked --manifest-path src-tauri/Cargo.toml --all-targets
npm run tauri dev
npm run tauri -- build --no-bundle -- --locked
npm run tauri -- build --bundles nsis -- --locked
cargo test --manifest-path src-tauri/Cargo.toml --test hardware bitb -- --ignored --test-threads=1 --nocapture
```

The last one opens real hardware; replace `bitb` with `trng`, `rdseed`, or `discover`.

## Rules

- Commit, push, release, signing, publication, deployment, and remote deletion are separate approvals.
- Default tests never enumerate or open hardware. Physical tests are ignored, opt-in, and serial.
- Use locked versions; no floating dependencies or prereleases. Do not install a toolchain silently.
- Floors: Node `^22.22.2 || ^24.15.0 || >=26.0.0`, npm `>=10`, Rust 1.94.
- Pin `rngkit-*` to one exact, reachable Git revision, never a local path. Update `src/library-revision.ts` with it.
- Browser tests use production assets without real Tauri IPC or hardware; on Windows they run in Edge.
- CI on `main` and PRs builds with `--no-bundle`. Ubuntu CI proves compilation, not Linux hardware support.
