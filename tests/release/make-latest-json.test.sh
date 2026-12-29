#!/usr/bin/env bash
# Isolated tests for scripts/release/make-latest-json.py.
set -eu

ROOT=$(CDPATH='' cd -- "$(dirname -- "$0")/../.." && pwd -P)
SCRIPT=$ROOT/scripts/release/make-latest-json.py
PYTHON=$(command -v python3 || command -v python)
WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
FAILS=0

pass() { printf 'ok %s\n' "$1"; }
fail_test() {
  printf 'not ok %s\n' "$1" >&2
  printf '  %s\n' "$2" >&2
  FAILS=$((FAILS + 1))
}

# Fake minisign text: correct layout, meaningless key and signature bytes.
minisign() {
  "$PYTHON" - "$@" <<'PY'
import base64, sys
key, size, comment = sys.argv[1], int(sys.argv[2]), sys.argv[3]
body = base64.b64encode(b"Ed" + key.encode() + bytes(size)).decode()
text = f"untrusted comment: test\n{body}\n"
if comment:
    text += f"trusted comment: timestamp:1\tfile:x\t{comment}\n{body}\n"
print(base64.b64encode(text.encode()).decode(), end="")
PY
}

# reset: a complete, valid release directory.
reset() {
  rm -rf "$WORK/dir"
  mkdir "$WORK/dir"
  local file
  for file in RngKit_1.2.3_x64-setup.exe RngKit_1.2.3_amd64.deb; do
    : >"$WORK/dir/$file"
    minisign GOODKEY1 64 version:1.2.3 >"$WORK/dir/$file.sig"
  done
}

run() {
  "$PYTHON" "$SCRIPT" --dir "$WORK/dir" --version 1.2.3 --config "$WORK/conf.json" 2>&1
}

expect_fail() {
  local name=$1
  local needle=$2
  local out
  if out=$(run); then
    fail_test "$name" "expected failure"
  elif [ -e "$WORK/dir/latest.json" ]; then
    fail_test "$name" "latest.json was written"
  else
    case "$out" in
      *"$needle"*) pass "$name" ;;
      *) fail_test "$name" "expected '$needle' in: $out" ;;
    esac
  fi
}

printf '{"plugins":{"updater":{"pubkey":"%s"}}}' "$(minisign GOODKEY1 32 '')" >"$WORK/conf.json"
EXE=$WORK/dir/RngKit_1.2.3_x64-setup.exe
DEB=$WORK/dir/RngKit_1.2.3_amd64.deb

reset
if out=$(run) && "$PYTHON" - "$WORK/dir" <<'PY'; then
import json, sys
from pathlib import Path
root = Path(sys.argv[1])
base = "https://github.com/Thiagojm/rngkit-tauri/releases/download/v1.2.3/"
def entry(name):
    return {"signature": (root / (name + ".sig")).read_text(), "url": base + name}
assert json.loads((root / "latest.json").read_text()) == {
    "version": "1.2.3",
    "platforms": {
        "windows-x86_64-nsis": entry("RngKit_1.2.3_x64-setup.exe"),
        "linux-x86_64-deb": entry("RngKit_1.2.3_amd64.deb"),
    },
}
PY
  pass "complete release"
else
  fail_test "complete release" "$out"
fi

reset
rm "$DEB"
expect_fail "missing package" "expected one *.deb package, found 0"
reset
: >"$WORK/dir/RngKit_1.2.2_x64-setup.exe"
expect_fail "duplicated package" "expected one *.exe package, found 2"
reset
rm "$EXE.sig"
expect_fail "missing signature" "missing signature"
reset
printf 'not base64!' >"$EXE.sig"
expect_fail "unreadable signature" "not valid base64"
reset
minisign OTHERKEY 64 version:1.2.3 >"$DEB.sig"
expect_fail "signature from another key" "key other than"
reset
minisign GOODKEY1 64 version:1.2.2 >"$EXE.sig"
expect_fail "signature for another version" "signed for version 1.2.2, not 1.2.3"
reset
minisign GOODKEY1 64 other:1 >"$EXE.sig"
expect_fail "signature without a version" "signed for version None"

if [ "$FAILS" -ne 0 ]; then
  printf '%s test(s) failed\n' "$FAILS" >&2
  exit 1
fi
printf 'all tests passed\n'
