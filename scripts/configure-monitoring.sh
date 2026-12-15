#!/bin/bash
set -euo pipefail

TEMPLATE="monitoring/prometheus/prometheus.yml.template"
OUTPUT="monitoring/prometheus/prometheus.yml"

: "${WEBSITE_URL:?Set WEBSITE_URL from approved infrastructure outputs}"
: "${NODE_EXPORTER_TARGET:?Set NODE_EXPORTER_TARGET to approved restricted EC2 address}"

sed \
  -e "s|__WEBSITE_URL__|${WEBSITE_URL}|g" \
  -e "s|__NODE_EXPORTER_TARGET__|${NODE_EXPORTER_TARGET}|g" \
  "$TEMPLATE" > "$OUTPUT"

echo "Generated $OUTPUT"
echo "Reload monitoring services only after explicit review: docker compose -f monitoring/docker-compose.yml restart prometheus grafana"
