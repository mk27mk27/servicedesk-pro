#!/bin/bash
set -euo pipefail

if [[ $# -lt 3 ]]; then
  echo "Usage: deploy.sh <artifact-zip> <s3-release-bucket> <ec2-instance-id>" >&2
  exit 2
fi

ARTIFACT="$1"
BUCKET="$2"
INSTANCE_ID="$3"
VERSION=$(cat VERSION)
S3_KEY="releases/v${VERSION}/${ARTIFACT}"

aws s3 cp "$ARTIFACT" "s3://${BUCKET}/${S3_KEY}"
aws s3 cp "${ARTIFACT}.sha256" "s3://${BUCKET}/${S3_KEY}.sha256"

COMMAND_ID=$(aws ssm send-command \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --parameters "commands=mkdir -p /var/www/servicedesk/releases/v${VERSION},aws s3 cp s3://${BUCKET}/${S3_KEY} /tmp/servicedesk.zip,cd /var/www/servicedesk/releases/v${VERSION} && unzip -o /tmp/servicedesk.zip,rm -f /var/www/servicedesk/current && ln -s /var/www/servicedesk/releases/v${VERSION} /var/www/servicedesk/current,nginx -t && systemctl reload nginx" \
  --query "Command.CommandId" --output text)

echo "$COMMAND_ID"
