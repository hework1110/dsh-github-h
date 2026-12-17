#!/usr/bin/env sh
# dsh-github-panel one-click installer for macOS / Linux.
#
# Usage:
#   sh install.sh                 # clone into ~/.dsh/plugins/dsh-github-panel, install deps, register profile
#   sh install.sh --help
#
# Environment overrides:
#   DSH_GITHUB_PANEL_DIR    install directory (default: $HOME/.dsh/plugins/dsh-github-panel)
#   DSH_GITHUB_PANEL_REPO   git repository URL or local path (default: GitHub repo)
#   DSH_GITHUB_PANEL_REF    branch or tag to install (default: main)
#   DSH_PROFILE_DIR         DSH profile directory (default: auto-detected under ~/.dsh/profiles)
#   DSH_GITHUB_PANEL_NO_PNPM=1  skip pnpm and always use the symlink fallback
#
# This script never asks for, reads, writes or prints a GitHub token. The token
# is entered later in the workbench and stored in DSH's own credential store.

set -eu

PKG="dsh-github-panel"
REPO_URL="${DSH_GITHUB_PANEL_REPO:-https://github.com/hework1110/dsh-github-panel.git}"
REF="${DSH_GITHUB_PANEL_REF:-main}"
INSTALL_DIR="${DSH_GITHUB_PANEL_DIR:-$HOME/.dsh/plugins/$PKG}"
PROFILE_DIR="${DSH_PROFILE_DIR:-}"

say()  { printf '[dsh-github-panel] %s\n' "$*"; }
warn() { printf '[dsh-github-panel] warning: %s\n' "$*" >&2; }
die()  { printf '[dsh-github-panel] error: %s\n' "$*" >&2; exit 1; }

usage() {
  cat <<'EOF'
dsh-github-panel installer (macOS / Linux)

Usage:
  sh install.sh          clone or update the plugin, install dependencies, and register it in your DSH profile
  sh install.sh --help   show this help

Environment variables:
  DSH_GITHUB_PANEL_DIR    install directory (default: $HOME/.dsh/plugins/dsh-github-panel)
  DSH_GITHUB_PANEL_REPO   repository URL or local path (default: https://github.com/hework1110/dsh-github-panel.git)
  DSH_GITHUB_PANEL_REF    branch or tag (default: main)
  DSH_PROFILE_DIR         DSH profile directory (default: auto-detect; prefers ~/.dsh/profiles/desktop)
  DSH_GITHUB_PANEL_NO_PNPM=1  always use the symlink fallback instead of pnpm

The script never handles GitHub tokens. After installation, fully quit and
restart DSH, then connect from the GitHub workbench in the right sidebar.
EOF
}

case "${1:-}" in
  -h|--help) usage; exit 0 ;;
  '') ;;
  *) die "unknown option: $1 (run with --help for usage)" ;;
esac

# Git Bash / MSYS / Cygwin: hand Windows-friendly paths to node and link targets.
to_host_path() {
  if command -v cygpath >/dev/null 2>&1; then
    cygpath -m "$1"
  else
    printf '%s' "$1"
  fi
}

INSTALL_DIR="$(to_host_path "$INSTALL_DIR")"
if [ -n "$PROFILE_DIR" ]; then PROFILE_DIR="$(to_host_path "$PROFILE_DIR")"; fi

# ---------- prerequisites ----------
command -v git >/dev/null 2>&1 || die "git not found. Install git first: https://git-scm.com/downloads"
command -v node >/dev/null 2>&1 || die "node not found. Install Node.js 22.19+ (24 recommended)."
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if [ "$NODE_MAJOR" -lt 22 ]; then
  warn "Node $(node -v) is older than the supported Node 22.19+; continuing anyway."
fi

# ---------- 1. clone or fast-forward update ----------
if [ -d "$INSTALL_DIR/.git" ]; then
  say "Updating existing checkout: $INSTALL_DIR"
  if [ -n "$REF" ]; then
    git -C "$INSTALL_DIR" fetch --depth 1 origin "$REF"
  else
    git -C "$INSTALL_DIR" fetch --depth 1 origin
  fi
  git -C "$INSTALL_DIR" merge --ff-only FETCH_HEAD
elif [ -e "$INSTALL_DIR" ]; then
  if [ -d "$INSTALL_DIR" ] && [ -z "$(ls -A "$INSTALL_DIR" 2>/dev/null)" ]; then
    rmdir "$INSTALL_DIR"
    mkdir -p "$(dirname "$INSTALL_DIR")"
    if [ -n "$REF" ]; then
      git clone --depth 1 --branch "$REF" --single-branch -- "$REPO_URL" "$INSTALL_DIR"
    else
      git clone --depth 1 -- "$REPO_URL" "$INSTALL_DIR"
    fi
  else
    die "install directory exists and is not a git checkout: $INSTALL_DIR. Choose another DSH_GITHUB_PANEL_DIR or move it away."
  fi
else
  say "Cloning $REPO_URL"
  mkdir -p "$(dirname "$INSTALL_DIR")"
  if [ -n "$REF" ]; then
    git clone --depth 1 --branch "$REF" --single-branch -- "$REPO_URL" "$INSTALL_DIR"
  else
    git clone --depth 1 -- "$REPO_URL" "$INSTALL_DIR"
  fi
fi

[ -f "$INSTALL_DIR/package.json" ] || die "clone result has no package.json: $INSTALL_DIR"
ACTUAL_NAME="$(node -p "JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8')).name" "$INSTALL_DIR/package.json")"
[ "$ACTUAL_NAME" = "$PKG" ] || die "package.json name is '$ACTUAL_NAME', expected '$PKG'. Stopping."
say "Plugin source ready at $INSTALL_DIR"

# ---------- 2. install dependencies (the plugin declares none) ----------
if command -v npm >/dev/null 2>&1; then
  say "Installing dependencies (none are required at runtime) ..."
  ( cd "$INSTALL_DIR" && npm install --omit=dev --no-audit --no-fund --ignore-scripts --no-package-lock )
else
  warn "npm not found; skipping the dependency step (the plugin has no runtime dependencies)."
fi

say "Checking plugin syntax ..."
( cd "$INSTALL_DIR" && node --check index.js && node --check github.js && node --check client.js )

# ---------- 3. locate the DSH profile and register the bundle ----------
if [ -z "$PROFILE_DIR" ]; then
  if [ -f "$HOME/.dsh/profiles/desktop/package.json" ]; then
    PROFILE_DIR="$HOME/.dsh/profiles/desktop"
  else
    COUNT=0
    ONLY=""
    for candidate in "$HOME/.dsh/profiles"/*; do
      [ -f "$candidate/package.json" ] || continue
      COUNT=$((COUNT + 1))
      ONLY="$candidate"
    done
    if [ "$COUNT" -eq 1 ]; then PROFILE_DIR="$ONLY"; fi
  fi
fi

if [ -z "$PROFILE_DIR" ] || [ ! -f "$PROFILE_DIR/package.json" ]; then
  warn "No DSH profile was found. The plugin source is installed at $INSTALL_DIR."
  warn "Open DSH > Plugins > Add plugin and choose that directory, or rerun with DSH_PROFILE_DIR=/path/to/profile."
  exit 0
fi

PROFILE_DIR="$(to_host_path "$PROFILE_DIR")"
say "Registering the plugin in DSH profile: $PROFILE_DIR"
STAMP="$(date +%Y%m%d-%H%M%S)"
REG_RESULT="$(node - "$PROFILE_DIR/package.json" "$INSTALL_DIR" "$PKG" "$STAMP" <<'NODE'
const fs = require('node:fs')
const [profilePath, installDir, pkgName, stamp] = process.argv.slice(2)
const raw = fs.readFileSync(profilePath, 'utf8')
let manifest
try { manifest = JSON.parse(raw) } catch (error) {
  console.error('cannot parse ' + profilePath + ': ' + error.message)
  process.exit(2)
}
if (manifest === null || typeof manifest !== 'object' || Array.isArray(manifest)) {
  console.error('unexpected DSH profile manifest: ' + profilePath)
  process.exit(2)
}
let changed = false
if (manifest.dependencies === null || typeof manifest.dependencies !== 'object' || Array.isArray(manifest.dependencies)) {
  manifest.dependencies = {}
  changed = true
}
const linkSpec = 'link:' + installDir.replace(/\\/g, '/')
if (manifest.dependencies[pkgName] !== linkSpec) {
  manifest.dependencies[pkgName] = linkSpec
  changed = true
}
if (manifest.dsh === null || typeof manifest.dsh !== 'object' || Array.isArray(manifest.dsh)) {
  manifest.dsh = {}
  changed = true
}
if (manifest.dsh.profile === null || typeof manifest.dsh.profile !== 'object' || Array.isArray(manifest.dsh.profile)) {
  manifest.dsh.profile = {}
  changed = true
}
if (!Array.isArray(manifest.dsh.profile.bundles)) manifest.dsh.profile.bundles = []
if (!manifest.dsh.profile.bundles.includes(pkgName)) {
  manifest.dsh.profile.bundles.push(pkgName)
  changed = true
}
if (changed) {
  const backupPath = profilePath + '.bak-' + stamp
  fs.copyFileSync(profilePath, backupPath)
  fs.writeFileSync(profilePath, JSON.stringify(manifest, null, 2) + '\n', 'utf8')
  console.log('changed ' + backupPath)
} else {
  console.log('unchanged')
}
NODE
)" || die "failed to update the DSH profile manifest: $PROFILE_DIR/package.json"
say "Profile manifest: $REG_RESULT"

# Link the dependency. Prefer pnpm (what DSH itself uses) and fall back to a symlink.
LINKED=0
if [ "${DSH_GITHUB_PANEL_NO_PNPM:-0}" != "1" ] && command -v pnpm >/dev/null 2>&1; then
  say "Linking with pnpm ..."
  if ( cd "$PROFILE_DIR" && pnpm install --prefer-offline ); then
    LINKED=1
  else
    warn "pnpm install failed; falling back to a symlink."
  fi
fi
if [ "$LINKED" -ne 1 ]; then
  NODE_MODULES="$PROFILE_DIR/node_modules"
  LINK_PATH="$NODE_MODULES/$PKG"
  mkdir -p "$NODE_MODULES"
  if [ -L "$LINK_PATH" ]; then
    rm -f "$LINK_PATH"
  elif [ -e "$LINK_PATH" ]; then
    # Some shells without native symlinks (e.g. Git Bash without winsymlinks)
    # turn `ln -s` into a directory copy. Replace only an entry that is clearly
    # this plugin; never remove an unrelated directory.
    EXISTING_NAME="$(node -p "try { JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8')).name } catch { '' }" "$LINK_PATH/package.json" 2>/dev/null || true)"
    if [ "$EXISTING_NAME" = "$PKG" ]; then
      rm -rf "$LINK_PATH"
    else
      die "cannot replace an existing non-plugin directory with a symlink: $LINK_PATH. Move it away and rerun."
    fi
  fi
  ln -s "$INSTALL_DIR" "$LINK_PATH"
fi

[ -f "$PROFILE_DIR/node_modules/$PKG/package.json" ] || die "plugin link was not created: $PROFILE_DIR/node_modules/$PKG/package.json"

cat <<EOF

Installation complete: $PKG
  plugin directory: $INSTALL_DIR
  DSH profile:      $PROFILE_DIR

Next steps:
  1. Fully quit and restart DSH (Desktop or Web) so the new bundle is loaded.
  2. Open the GitHub workbench: click the GitHub button next to the composer, or
     open the right sidebar and pick "GitHub workbench" from the guide.
  3. Paste a GitHub Personal Access Token and click Connect.
     Classic token: repo scope. Fine-grained token: Issues / Pull requests / Actions read access.
     The token is stored only in DSH's local credential store.
EOF
