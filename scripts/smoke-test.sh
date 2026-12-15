#!/bin/bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: smoke-test.sh <website-url>" >&2
  exit 2
fi

URL="${1%/}"
for path in / /css/style.css /css/responsive.css /js/app.js /js/tickets.js /data/categories.json /version.json; do
  curl --fail --silent --show-error --max-time 15 "$URL$path" >/dev/null
done

VERSION=$(curl --fail --silent --show-error --max-time 15 "$URL/version.json" |
  python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])')
EXPECTED_VERSION=$(cat VERSION)
if [[ "$VERSION" != "$EXPECTED_VERSION" ]]; then
  echo "Expected version $EXPECTED_VERSION, got $VERSION" >&2
  exit 1
fi

echo "HTTP smoke test passed for $URL (v$VERSION)"
