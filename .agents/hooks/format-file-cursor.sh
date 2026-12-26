#!/usr/bin/env bash
#
# Resolve the Cursor afterFileEdit payload to a file path, then format it.
# Cursor passes {"file_path":"..."} — one file per event.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

FILE_PATH="$(jq -r '.file_path // empty' 2>/dev/null)"
[ -n "$FILE_PATH" ] && "$SCRIPT_DIR/format-file.sh" "$FILE_PATH"

exit 0
