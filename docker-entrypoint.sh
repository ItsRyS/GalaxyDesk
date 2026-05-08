#!/bin/sh
set -eu

grafana_url=${GRAFANA_URL:-http://GRAFANA_IP:3000}
info_screen_url=${INFO_SCREEN_URL:-http://INFO_SCREEN_IP}
status_timeout_ms=${STATUS_TIMEOUT_MS:-2000}
refresh_ms=${REFRESH_MS:-300000}
inactivity_reload_ms=${INACTIVITY_RELOAD_MS:-600000}

escape_js_string() {
  printf '%s' "$1" | sed "s/\\\\/\\\\\\\\/g; s/'/\\\\'/g"
}

cat > /usr/share/nginx/html/config.js <<EOF
window.LAUNCHER_CONFIG = {
  grafana: '$(escape_js_string "$grafana_url")',
  info: '$(escape_js_string "$info_screen_url")',
  statusTimeout: $status_timeout_ms,
  refreshMs: $refresh_ms,
  inactivityReloadMs: $inactivity_reload_ms
};
EOF
