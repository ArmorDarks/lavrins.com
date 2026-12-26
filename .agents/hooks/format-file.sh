#!/usr/bin/env bash
#
# format-file.sh — Format a single file using the project's configured formatters.
#
# Usage:
#   .agents/hooks/format-file.sh <file_path>
#
# Each agent has its own resolver script (format-file-{claude,codex,cursor,antigravity}.sh)
# that parses that tool's hook payload and invokes this with a plain file path.
# Exit 0 always — never break the agent flow.
# All output suppressed — formatting is fire-and-forget.
# Unfixable lint errors should be caught by `npm run lint`, not here.

FILE_PATH="$1"

# --- Guard clauses ---

[ -z "$FILE_PATH" ] && exit 0
[ -f "$FILE_PATH" ] || exit 0
[[ "$FILE_PATH" == */node_modules/* ]] && exit 0
[[ "$(basename "$FILE_PATH")" == "package-lock.json" ]] && exit 0

# --- Resolve project root from the edited file's location ---

find_package_root() {
  local dir="$1"
  while [ "$dir" != "/" ]; do
    [ -f "$dir/package.json" ] && echo "$dir" && return
    [ -d "$dir/.git" ] && return  # don't escape the repo
    dir="$(dirname "$dir")"
  done
}

ABS_FILE_PATH="$(cd "$(dirname "$FILE_PATH")" && pwd)/$(basename "$FILE_PATH")"
PKG_DIR="$(find_package_root "$(dirname "$ABS_FILE_PATH")")"
[ -z "$PKG_DIR" ] && exit 0

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

PRETTIER="$PKG_DIR/node_modules/.bin/prettier"
ESLINT="$SCRIPT_DIR/eslint-fix-only.mts"
STYLELINT="$PKG_DIR/node_modules/.bin/stylelint"

# --- Detect file type and format ---

EXT="${FILE_PATH##*.}"

case "$EXT" in
  # JS/TS files: Prettier first, then ESLint --fix (only auto-fixable rules)
  ts|tsx|js|jsx|mjs|cjs|mts|cts)
    [ -x "$PRETTIER" ] && "$PRETTIER" --write "$FILE_PATH" &>/dev/null || true
    [ -f "$ESLINT" ] && node "$ESLINT" "$FILE_PATH" &>/dev/null || true
    ;;

  # Style files: Stylelint --fix (includes Prettier via stylelint-prettier/recommended)
  css|scss|sass)
    [ -x "$STYLELINT" ] && "$STYLELINT" --fix "$FILE_PATH" &>/dev/null || true
    ;;

  # Everything else: let Prettier decide if it supports the file type
  *)
    [ -x "$PRETTIER" ] && "$PRETTIER" --write "$FILE_PATH" &>/dev/null || true
    ;;
esac

exit 0
