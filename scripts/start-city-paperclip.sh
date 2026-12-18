#!/usr/bin/env bash
# Start the isolated local board on the same host as Office. No account or provider environment is inherited.
set -euo pipefail
base="${XDG_DATA_HOME:-$HOME/.local/share}"
root="$base/qubit-office-paperclip"
node="$base/qubit-office-paperclip-node/node_modules/.bin/node"
if systemctl --user is-active --quiet office-paperclip; then exit 0; fi
if [[ ! -x "$node" || ! -f "$root/node_modules/paperclipai/dist/index.js" ]]; then
  echo "Install the local Paperclip runtime first. See docs/city/TEAM-SOURCES.md." >&2
  exit 1
fi
mkdir -p -m 700 "$root/data/home"
options=(run --bind loopback)
if [[ ! -f "$root/data/instances/default/config.json" ]]; then
  options=(onboard --yes --bind loopback --no-install-service)
fi
systemd-run --user --collect --unit=office-paperclip --working-directory="$root" /usr/bin/env -i \
  HOME="$root/data/home" PATH="$(dirname "$node"):/usr/bin:/bin" PORT=3149 HOST=127.0.0.1 \
  BROWSER=none PAPERCLIP_OPEN_BROWSER=false HEARTBEAT_SCHEDULER_ENABLED=false \
  "$node" node_modules/paperclipai/dist/index.js "${options[@]}" --data-dir "$root/data"
