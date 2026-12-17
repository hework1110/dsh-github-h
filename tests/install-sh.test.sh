#!/usr/bin/env bash
# Isolated smoke test for install.sh.
#
# Uses only a temporary HOME, a synthetic minimal DSH profile and a local git
# fixture built from the current checkout. It never reads or writes the real
# ~/.dsh and needs no network or GitHub token.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname -- "$0")/.." && pwd)"
INSTALLER="$REPO_ROOT/install.sh"

fail() { printf 'FAIL: %s\n' "$*" >&2; exit 1; }
pass() { printf 'ok   %s\n' "$*"; }

[ -f "$INSTALLER" ] || fail "install.sh not found next to tests/"

for cmd in git node npm; do
  command -v "$cmd" >/dev/null 2>&1 || fail "required command not found: $cmd"
done

hostpath() {
  if command -v cygpath >/dev/null 2>&1; then cygpath -m "$1"; else printf '%s\n' "$1"; fi
}

WORK="$(mktemp -d "${TMPDIR:-/tmp}/dsh-github-panel-install.XXXXXX")"
cleanup() { rm -rf "$WORK" 2>/dev/null || true; }
trap cleanup EXIT HUP INT TERM

WORK_HOST="$(hostpath "$WORK")"
HOME_DIR="$WORK_HOST/home"
PROFILE_DIR="$HOME_DIR/.dsh/profiles/desktop"
INSTALL_DIR="$WORK_HOST/plugin"
FIXTURE="$WORK_HOST/fixture"
LOG1="$WORK/first.log"
LOG2="$WORK/second.log"
LOGH="$WORK/help.log"
LOGBAD="$WORK/unknown.log"
LOGNOP="$WORK/no-profile.log"
LOGNOTGIT="$WORK/notgit.log"

mkdir -p "$PROFILE_DIR" "$FIXTURE"
printf '%s\n' '{' \
  '  "name": "dsh-profile-desktop",' \
  '  "private": true,' \
  '  "dependencies": { "existing-plugin": "1.0.0" },' \
  '  "dsh": { "profile": { "bundles": ["@deepseek-ai/dsh-base", "existing-plugin"] } }' \
  '}' > "$PROFILE_DIR/package.json"
cp "$PROFILE_DIR/package.json" "$WORK/profile-before.json"

# Local git fixture: only what install.sh clones and validates.
cp "$REPO_ROOT/package.json" "$REPO_ROOT/index.js" "$REPO_ROOT/github.js" "$REPO_ROOT/client.js" "$FIXTURE/"
( cd "$FIXTURE" && git init -q -b main && git -c user.name=fixture -c user.email=fixture@example.invalid add -A && git -c user.name=fixture -c user.email=fixture@example.invalid commit -q -m fixture )

# --help and unknown arguments
if sh "$INSTALLER" --help >"$LOGH" 2>&1; then pass "--help exits 0"; else fail "--help should exit 0"; fi
grep -q 'DSH_GITHUB_PANEL_DIR' "$LOGH" || fail "--help should document DSH_GITHUB_PANEL_DIR"
if sh "$INSTALLER" --definitely-not-an-option >"$LOGBAD" 2>&1; then fail "unknown option should exit non-zero"; else pass "unknown option is rejected"; fi

# First install.
if ! env HOME="$HOME_DIR" DSH_PROFILE_DIR="$PROFILE_DIR" DSH_GITHUB_PANEL_REPO="$FIXTURE" DSH_GITHUB_PANEL_DIR="$INSTALL_DIR" DSH_GITHUB_PANEL_NO_PNPM=1 sh "$INSTALLER" >"$LOG1" 2>&1; then
  tail -n 30 "$LOG1" >&2
  fail "first install failed"
fi
pass "first install exits 0"
[ -f "$INSTALL_DIR/package.json" ] || fail "plugin checkout is missing"
[ -f "$PROFILE_DIR/node_modules/dsh-github-panel/package.json" ] || fail "plugin link is missing in profile node_modules"
grep -q '"dsh-github-panel": "link:' "$PROFILE_DIR/package.json" || fail "profile dependencies lacks link: entry"
grep -q 'dsh-github-panel' "$PROFILE_DIR/package.json" || fail "profile manifest was not updated"
node -e '
const fs = require("node:fs");
const m = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
if (!m.dependencies || !String(m.dependencies["dsh-github-panel"]).startsWith("link:")) process.exit(1);
if (!m.dependencies["existing-plugin"]) process.exit(1);
const b = m.dsh && m.dsh.profile && m.dsh.profile.bundles;
if (!Array.isArray(b) || b.filter(x => x === "dsh-github-panel").length !== 1) process.exit(1);
if (!b.includes("@deepseek-ai/dsh-base") || !b.includes("existing-plugin")) process.exit(1);
' "$PROFILE_DIR/package.json" || fail "profile manifest content is incorrect"
pass "profile manifest keeps existing entries and adds link + bundle"

BACKUPS1="$(find "$PROFILE_DIR" -maxdepth 1 -name 'package.json.bak-*' | wc -l | tr -d ' ')"
[ "$BACKUPS1" = "1" ] || fail "expected exactly one backup after first install, got $BACKUPS1"
pass "profile manifest was backed up"

HASH1="$(node -p "require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(process.argv[1])).digest('hex')" "$PROFILE_DIR/package.json")"

# Second run: idempotent.
if ! env HOME="$HOME_DIR" DSH_PROFILE_DIR="$PROFILE_DIR" DSH_GITHUB_PANEL_REPO="$FIXTURE" DSH_GITHUB_PANEL_DIR="$INSTALL_DIR" DSH_GITHUB_PANEL_NO_PNPM=1 sh "$INSTALLER" >"$LOG2" 2>&1; then
  tail -n 30 "$LOG2" >&2
  fail "second install failed"
fi
pass "second install exits 0"
grep -q 'unchanged' "$LOG2" || fail "second install should report an unchanged profile"
BACKUPS2="$(find "$PROFILE_DIR" -maxdepth 1 -name 'package.json.bak-*' | wc -l | tr -d ' ')"
[ "$BACKUPS2" = "1" ] || fail "second install should not add a backup (got $BACKUPS2)"
HASH2="$(node -p "require('node:crypto').createHash('sha256').update(require('node:fs').readFileSync(process.argv[1])).digest('hex')" "$PROFILE_DIR/package.json")"
[ "$HASH1" = "$HASH2" ] || fail "second install changed the profile manifest"
pass "repeated install is idempotent (manifest unchanged, one backup)"

# Existing non-git directory must not be touched.
NOTGIT_DIR="$WORK_HOST/not-a-repo"
mkdir -p "$NOTGIT_DIR"
printf 'keep\n' > "$NOTGIT_DIR/keep.txt"
if env HOME="$HOME_DIR" DSH_PROFILE_DIR="$PROFILE_DIR" DSH_GITHUB_PANEL_REPO="$FIXTURE" DSH_GITHUB_PANEL_DIR="$NOTGIT_DIR" DSH_GITHUB_PANEL_NO_PNPM=1 sh "$INSTALLER" >"$LOGNOTGIT" 2>&1; then
  fail "installer should refuse a non-empty non-git install directory"
fi
[ -f "$NOTGIT_DIR/keep.txt" ] || fail "installer must not delete contents of a non-git directory"
pass "non-git install directory is refused without deleting its contents"

# No profile: clone and warn, exit 0, do not create ~/.dsh.
NO_HOME="$WORK_HOST/home-empty"
mkdir -p "$NO_HOME"
NO_INSTALL="$WORK_HOST/plugin-no-profile"
if ! env HOME="$NO_HOME" DSH_PROFILE_DIR="" DSH_GITHUB_PANEL_REPO="$FIXTURE" DSH_GITHUB_PANEL_DIR="$NO_INSTALL" DSH_GITHUB_PANEL_NO_PNPM=1 sh "$INSTALLER" >"$LOGNOP" 2>&1; then
  tail -n 20 "$LOGNOP" >&2
  fail "installer without a DSH profile should still succeed after cloning"
fi
[ -f "$NO_INSTALL/package.json" ] || fail "plugin checkout missing in no-profile run"
[ ! -e "$NO_HOME/.dsh" ] || fail "installer must not create a DSH profile out of thin air"
pass "no-profile run installs the source and leaves DSH state alone"

printf '\ninstall-sh.test: all checks passed\n'
