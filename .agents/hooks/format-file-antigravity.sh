#!/usr/bin/env bash
#
# Resolve the Antigravity PostToolUse payload to a file path, then format it.
# Antigravity passes {"toolCall":{"name":"write_file|edit_file","args":{"Path":"..."}}}
# with an absolute path — one file per event. Hooks run with cwd set to the
# directory holding hooks.json (.agents/), and stdout must be a JSON object, so
# the formatter's output is discarded and `{}` is always printed.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

FILE_PATH="$(jq -r '.toolCall.args.Path // empty' 2>/dev/null)"
[ -n "$FILE_PATH" ] && "$SCRIPT_DIR/format-file.sh" "$FILE_PATH" &>/dev/null

echo '{}'
exit 0
