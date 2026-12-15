#!/bin/bash
set -Eeuo pipefail

: "${RELEASE_BUCKET:?Missing release bucket}"
: "${RELEASE_KEY:?Missing release object key}"
: "${APP_VERSION:?Missing application version}"
: "${ARCHIVE_NAME:?Missing archive name}"

root=/var/www/servicedesk
release_dir="${root}/releases/v${APP_VERSION}/$(basename "$(dirname "$RELEASE_KEY")")"
archive="/tmp/${ARCHIVE_NAME}"
previous_target="$(readlink -f "${root}/current" 2>/dev/null || true)"

restore_previous_release() {
  result=$?
  if [[ $result -ne 0 ]]; then
    if [[ -n "$previous_target" ]]; then
      ln -sfn "$previous_target" "${root}/current.next"
      mv -Tf "${root}/current.next" "${root}/current"
    else
      rm -f "${root}/current.next" "${root}/current"
    fi
    if nginx -t; then
      systemctl reload nginx
    else
      echo "Nginx configuration is invalid during release recovery." >&2
    fi
  fi
  exit "$result"
}
trap restore_previous_release EXIT

mkdir -p "$release_dir"
aws s3 cp "s3://${RELEASE_BUCKET}/${RELEASE_KEY}" "$archive"
aws s3 cp "s3://${RELEASE_BUCKET}/${RELEASE_KEY}.sha256" "${archive}.sha256"
(cd /tmp && sha256sum -c "${ARCHIVE_NAME}.sha256")
unzip -tq "$archive"
unzip -oq "$archive" -d "$release_dir"
test -s "${release_dir}/index.html"
test -s "${release_dir}/version.json"

ln -sfn "$release_dir" "${root}/current.next"
mv -Tf "${root}/current.next" "${root}/current"
nginx -t
systemctl reload nginx
curl --fail --silent --show-error --retry 10 --retry-connrefused --retry-delay 2 \
  http://127.0.0.1/version.json |
  python3 -c 'import json,sys; assert json.load(sys.stdin)["version"] == sys.argv[1]' "$APP_VERSION"

trap - EXIT
echo "Deployed ServiceDesk Pro ${APP_VERSION} from ${RELEASE_KEY}"
