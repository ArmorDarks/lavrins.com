#!/usr/bin/env bash
#
# Resolve the Codex PostToolUse payload to file paths, then format each.
# Codex passes an apply_patch diff, which may touch several files — extract the
# touched paths from the patch header lines and format them one by one.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Codex delivers the apply_patch invocation in tool_input.command, either as a
# single string or as an argv array (e.g. ["apply_patch", "<patch text>"]).
# Join arrays back into newline-separated text so the patch headers stay on
# their own lines for sed to match.
jq -r '(.tool_input.command // empty) | if type == "array" then join("\n") else . end' 2>/dev/null \
  | sed -nE \
      -e 's/^\*\*\* (Add|Update) File: (.*)$/\2/p' \
      -e 's/^\*\*\* Move to: (.*)$/\1/p' \
  | sort -u \
  | while IFS= read -r FILE_PATH; do
      [ -n "$FILE_PATH" ] && "$SCRIPT_DIR/format-file.sh" "$FILE_PATH"
    done

exit 0
