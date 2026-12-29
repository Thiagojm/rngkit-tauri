#!/usr/bin/env python3
"""Write latest.json, the file installed apps read to find an update."""

from __future__ import annotations

import argparse
import base64
import json
import sys
from pathlib import Path

RELEASES = "https://github.com/Thiagojm/rngkit-tauri/releases/download"
PACKAGES = {"windows-x86_64-nsis": "*.exe", "linux-x86_64-deb": "*.deb"}


def fail(message: str) -> None:
    print(message, file=sys.stderr)
    raise SystemExit(1)


def minisign_lines(label: str, encoded: str) -> list[str]:
    """Tauri stores minisign keys and signatures as base64 of the whole file."""
    try:
        return base64.b64decode(encoded, validate=True).decode("utf-8").splitlines()
    except ValueError:
        fail(f"{label} is not valid base64 text")


def key_id(label: str, lines: list[str]) -> bytes:
    """Bytes 2 to 10 of the second line, after the two-byte algorithm."""
    try:
        raw = base64.b64decode(lines[1], validate=True)
    except (IndexError, ValueError):
        fail(f"{label} is not a minisign file")
    if len(raw) < 10:
        fail(f"{label} is not a minisign file")
    return raw[2:10]


def signed_version(lines: list[str]) -> str | None:
    comment = lines[2] if len(lines) > 2 else ""
    for field in comment.removeprefix("trusted comment: ").split("\t"):
        if field.startswith("version:"):
            return field.removeprefix("version:")
    return None


def package_entry(directory: Path, pattern: str, version: str, pubkey_id: bytes) -> dict:
    found = sorted(directory.glob(pattern))
    if len(found) != 1:
        fail(f"expected one {pattern} package, found {len(found)}")
    package = found[0]
    sig_path = package.with_name(package.name + ".sig")
    if not sig_path.is_file():
        fail(f"missing signature: {sig_path.name}")
    signature = sig_path.read_text(encoding="utf-8").strip()
    lines = minisign_lines(sig_path.name, signature)
    if key_id(sig_path.name, lines) != pubkey_id:
        fail(f"{sig_path.name} was made with a key other than the app's public key")
    signed = signed_version(lines)
    if signed != version:
        fail(f"{sig_path.name} is signed for version {signed}, not {version}")
    return {"signature": signature, "url": f"{RELEASES}/v{version}/{package.name}"}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, required=True, help="signed packages")
    parser.add_argument("--version", required=True)
    parser.add_argument("--config", type=Path, default=Path("src-tauri/tauri.conf.json"))
    args = parser.parse_args()
    config = json.loads(args.config.read_text(encoding="utf-8"))
    pubkey = config["plugins"]["updater"]["pubkey"]
    pubkey_id = key_id("public key", minisign_lines("public key", pubkey))
    manifest = {
        "version": args.version,
        "platforms": {
            target: package_entry(args.dir, pattern, args.version, pubkey_id)
            for target, pattern in PACKAGES.items()
        },
    }
    (args.dir / "latest.json").write_text(
        json.dumps(manifest, indent=2) + "\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
