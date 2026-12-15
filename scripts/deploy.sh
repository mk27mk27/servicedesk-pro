#!/bin/bash
set -euo pipefail

if [[ $# -ne 5 ]]; then
  echo "Usage: deploy.sh <artifact-zip> <release-bucket> <ec2-instance-id> <commit-sha> <aws-region>" >&2
  exit 2
fi

ARTIFACT="$1"
BUCKET="$2"
INSTANCE_ID="$3"
COMMIT_SHA="$4"
REGION="$5"
VERSION=$(cat VERSION)
ARTIFACT_NAME=$(basename "$ARTIFACT")
RELEASE_KEY="releases/v${VERSION}/${COMMIT_SHA}/${ARTIFACT_NAME}"

[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Invalid VERSION file" >&2; exit 2; }
[[ "$COMMIT_SHA" =~ ^[A-Fa-f0-9]{7,64}$ ]] || { echo "Invalid commit SHA" >&2; exit 2; }
[[ "$BUCKET" =~ ^[a-z0-9.-]{3,63}$ ]] || { echo "Invalid S3 bucket name" >&2; exit 2; }
[[ "$ARTIFACT_NAME" == "servicedesk-pro-${VERSION}.zip" ]] || {
  echo "Artifact name does not match the application version" >&2
  exit 2
}

aws s3 cp "$ARTIFACT" "s3://${BUCKET}/${RELEASE_KEY}"
aws s3 cp "${ARTIFACT}.sha256" "s3://${BUCKET}/${RELEASE_KEY}.sha256"

TEMP_DIR=$(mktemp -d)
trap 'rm -rf "$TEMP_DIR"' EXIT

REMOTE_SCRIPT=$(base64 -w0 scripts/deploy-remote.sh)
python3 - "$TEMP_DIR/parameters.json" "$REMOTE_SCRIPT" "$BUCKET" "$RELEASE_KEY" "$VERSION" "$ARTIFACT_NAME" <<'PY'
import json
import shlex
import sys

path, script, bucket, key, version, archive = sys.argv[1:]
command = (
    f"echo {shlex.quote(script)} | base64 -d > /tmp/servicedesk-deploy-remote.sh && "
    "chmod 700 /tmp/servicedesk-deploy-remote.sh && "
    f"RELEASE_BUCKET={shlex.quote(bucket)} "
    f"RELEASE_KEY={shlex.quote(key)} "
    f"APP_VERSION={shlex.quote(version)} "
    f"ARCHIVE_NAME={shlex.quote(archive)} "
    "bash /tmp/servicedesk-deploy-remote.sh"
)
with open(path, "w", encoding="utf-8") as handle:
    json.dump({"commands": [command]}, handle)
PY

COMMAND_ID=$(aws ssm send-command \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --parameters "file://${TEMP_DIR}/parameters.json" \
  --region "$REGION" \
  --query "Command.CommandId" \
  --output text)

echo "SSM command: $COMMAND_ID"
if ! aws ssm wait command-executed \
  --command-id "$COMMAND_ID" \
  --instance-id "$INSTANCE_ID" \
  --region "$REGION"; then
  aws ssm get-command-invocation \
    --command-id "$COMMAND_ID" \
    --instance-id "$INSTANCE_ID" \
    --region "$REGION" \
    --query '{Status:Status,Output:StandardOutputContent,Error:StandardErrorContent}' \
    --output json
  exit 1
fi

aws ssm get-command-invocation \
  --command-id "$COMMAND_ID" \
  --instance-id "$INSTANCE_ID" \
  --region "$REGION" \
  --query '{Status:Status,Output:StandardOutputContent}' \
  --output json
