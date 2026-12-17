#!/usr/bin/env bash
set -euo pipefail

package=$1
test "$(dpkg-deb -f "$package" Architecture)" = amd64
scratch=$(mktemp -d "${RUNNER_TEMP:?}/pandacode-wayland.XXXXXX")
dpkg-deb -x "$package" "$scratch/package"
app="$scratch/package/usr/bin/pandacode"
test -x "$app"

export XDG_RUNTIME_DIR="$scratch/runtime"
export XDG_CONFIG_HOME="$scratch/config" XDG_DATA_HOME="$scratch/data" XDG_CACHE_HOME="$scratch/cache"
mkdir -m 700 "$XDG_RUNTIME_DIR"
unset DISPLAY
export WAYLAND_DISPLAY=wayland-pandacode
weston --backend=headless --socket="$WAYLAND_DISPLAY" --idle-time=0 > "$scratch/weston.log" 2>&1 &
compositor=$!
trap 'kill "$compositor" 2>/dev/null || true' EXIT
for ((attempt=0; attempt<100; attempt++)); do
  [[ -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" ]] && break
  sleep 0.1
done
if [[ ! -S "$XDG_RUNTIME_DIR/$WAYLAND_DISPLAY" ]]; then
  cat "$scratch/weston.log" >&2
  exit 1
fi

status=0
GDK_BACKEND=wayland WAYLAND_DEBUG=client dbus-run-session -- timeout 25s "$app" > "$scratch/app.log" 2>&1 || status=$?
if [[ "$status" != 124 ]] || ! grep -Eq 'xdg_surface[@#][0-9]+\.get_toplevel' "$scratch/app.log"; then
  echo 'PandaCode did not open a Wayland window and stay running for the startup check.' >&2
  tail -n 100 "$scratch/app.log" >&2
  exit 1
fi
