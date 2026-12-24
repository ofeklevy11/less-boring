#!/bin/sh
# less-boring: one command installs everything (macOS, Linux, Git Bash). No admin rights, no changes to your PATH.
#   curl -fsSL https://raw.githubusercontent.com/ofeklevy11/less-boring/main/install.sh | sh
# Options go to setup.mjs: ... | sh -s -- --no-voice
set -eu
main() {
  REPO="ofeklevy11/less-boring"; REF="${LESS_BORING_REF:-main}"; HOME_LB="${LESS_BORING_HOME:-$HOME/.less-boring}"; NODE_V="24.24.0"
  case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*)
    d="$(cd "$(dirname "$0")" 2>/dev/null && pwd || pwd)"; ps1="$d/install.ps1"
    if [ ! -f "$ps1" ]; then ps1="$(mktemp -d)/install.ps1"; curl -fsSL --retry 3 "https://raw.githubusercontent.com/$REPO/$REF/install.ps1" -o "$ps1"; fi
    exec powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$(cygpath -w "$ps1")" "$@";; esac
  mkdir -p "$HOME_LB"; TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT INT TERM
  fetch() { if command -v curl >/dev/null 2>&1; then curl -fsSL --retry 3 "$1" -o "$2"; else wget -q "$1" -O "$2"; fi; }
  NODE=""
  for n in "$HOME_LB/node/bin/node" "$(command -v node 2>/dev/null || true)"; do
    [ -n "$n" ] && [ -x "$n" ] && [ -x "$(dirname "$n")/npm" ] && "$n" -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||(a===22&&b>=12)?0:1)' 2>/dev/null && { NODE="$n"; break; }
  done
  if [ -z "$NODE" ]; then
    case "$(uname -s)-$(uname -m)" in
      Darwin-arm64) P=darwin-arm64; H=a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14;;
      Darwin-x86_64) P=darwin-x64; H=584e8ea7a28ae61bd74d550c23883026b6febf7c0def35588a0ff62128875272;;
      Linux-x86_64) P=linux-x64; H=dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937;;
      Linux-aarch64|Linux-arm64) P=linux-arm64; H=b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8;;
      *) echo "This computer is not supported: $(uname -s) $(uname -m)"; exit 1;; esac
    echo "[node] downloading a private Node.js $NODE_V (your own Node, if any, is not touched)"
    fetch "https://nodejs.org/dist/v$NODE_V/node-v$NODE_V-$P.tar.gz" "$TMP/node.tgz"
    GOT="$( (sha256sum "$TMP/node.tgz" 2>/dev/null || shasum -a 256 "$TMP/node.tgz") | cut -d' ' -f1)"
    [ "$GOT" = "$H" ] || { echo "The Node.js download is damaged, nothing was installed. Run the command again."; exit 1; }
    rm -rf "$HOME_LB/node"; mkdir -p "$HOME_LB/node"; tar -xzf "$TMP/node.tgz" -C "$HOME_LB/node" --strip-components 1; NODE="$HOME_LB/node/bin/node"
  fi
  HERE=""; case "$0" in *install.sh) HERE="$(cd "$(dirname "$0")" && pwd)";; esac
  if [ -n "$HERE" ] && [ -f "$HERE/skills/less-boring/setup/setup.mjs" ]; then SRC="$HERE"
  else echo "[skill] downloading less-boring"; fetch "https://codeload.github.com/$REPO/tar.gz/$REF" "$TMP/src.tgz"; mkdir -p "$TMP/src"; tar -xzf "$TMP/src.tgz" -C "$TMP/src" --strip-components 1; SRC="$TMP/src"; fi
  "$NODE" "$SRC/skills/less-boring/setup/setup.mjs" "$@"
}
main "$@"
