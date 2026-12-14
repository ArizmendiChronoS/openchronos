#!/bin/bash
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NOTEBOOK="${OPENCHRONOS_NOTEBOOK:-$(dirname "$ROOT")/OpenChronos Notebook}"
if command -v node >/dev/null 2>&1; then
  NODE="$(command -v node)"
elif [ -x /Applications/ChatGPT.app/Contents/Resources/node ]; then
  NODE=/Applications/ChatGPT.app/Contents/Resources/node
else
  printf 'OpenChronos needs Node.js 22 or newer.\n' >&2
  read -r -p 'Press Return to close this window. ' || true
  exit 1
fi

"$NODE" -e 'if (+process.versions.node.split(".")[0] < 22) process.exit(1)' || {
  printf 'OpenChronos needs Node.js 22 or newer.\n' >&2
  exit 1
}

launch_log="$(mktemp -t openchronos-launch)"
"$NODE" "$ROOT/server/pilot.cjs" "$NOTEBOOK" >"$launch_log" 2>&1 &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true; wait "$server_pid" 2>/dev/null || true; rm -f "$launch_log"' EXIT
trap 'exit 0' HUP INT TERM
for attempt in {1..50}; do
  address="$(head -n 1 "$launch_log")"
  if [[ "$address" =~ ^http://127\.0\.0\.1:[0-9]+$ ]]; then
    if [ "${OPENCHRONOS_NO_BROWSER:-0}" != 1 ]; then
      /usr/bin/open "$address"
    fi
    printf '%s\nKeep this window open while you use the notebook. Press Control-C when finished.\n' "$address"
    wait "$server_pid"
    exit
  fi
  if ! kill -0 "$server_pid" 2>/dev/null; then
    cat "$launch_log" >&2
    if [ -t 0 ]; then read -r -p 'Press Return to close this window. ' || true; fi
    exit 1
  fi
  sleep .1
done
printf 'The notebook did not start.\n' >&2
cat "$launch_log" >&2
exit 1
