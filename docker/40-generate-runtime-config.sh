#!/bin/sh
set -eu

ENV_FILE="${BOOKHUB_ENV_FILE:-/etc/bookhub/.env}"
OUTPUT_FILE="/tmp/config.js"

if [ ! -r "$ENV_FILE" ]; then
  echo "[bookhub-web] ERROR: Cannot read runtime config file '${ENV_FILE}'." >&2
  echo "[bookhub-web] Ensure /opt/bookhub-web/.env is bind-mounted readonly and readable by UID 101." >&2
  exit 1
fi

read_env_value() {
  key="$1"
  awk -F= -v k="$key" '
    $0 ~ /^[[:space:]]*#/ { next }
    $0 ~ /^[[:space:]]*$/ { next }
    {
      name = $1
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", name)
      if (name == k) {
        val = substr($0, index($0, "=") + 1)
        gsub(/\r$/, "", val)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", val)
        if ((substr(val, 1, 1) == "\"" && substr(val, length(val), 1) == "\"") ||
            (substr(val, 1, 1) == "'"'"'" && substr(val, length(val), 1) == "'"'"'")) {
          val = substr(val, 2, length(val) - 2)
        }
        print val
        exit
      }
    }
  ' "$ENV_FILE"
}

js_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g'
}

API_BASE_URL="$(read_env_value VITE_API_BASE_URL)"
APP_TITLE="$(read_env_value VITE_APP_TITLE)"

if [ -z "$API_BASE_URL" ]; then
  echo "[bookhub-web] ERROR: VITE_API_BASE_URL is missing or empty in '${ENV_FILE}'." >&2
  exit 1
fi

ESCAPED_API_URL="$(js_escape "$API_BASE_URL")"
ESCAPED_APP_TITLE="$(js_escape "${APP_TITLE:-BookHub — Nhà Sách Trực Tuyến Chính Hãng}")"

cat > "$OUTPUT_FILE" <<EOF
window.__BOOKHUB_CONFIG__ = Object.freeze({
  VITE_API_BASE_URL: "${ESCAPED_API_URL}",
  VITE_APP_TITLE: "${ESCAPED_APP_TITLE}"
});
EOF

chmod 644 "$OUTPUT_FILE"
echo "[bookhub-web] Generated runtime config ${OUTPUT_FILE} from ${ENV_FILE} (VITE_API_BASE_URL=${API_BASE_URL})."
