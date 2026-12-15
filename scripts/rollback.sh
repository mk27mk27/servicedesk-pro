#!/bin/bash
set -euo pipefail

if [[ $# -lt 2 ]]; then
  echo "Usage: rollback.sh <previous-release-directory> <ec2-instance-id>" >&2
  exit 2
fi

PREVIOUS_RELEASE="$1"
INSTANCE_ID="$2"

COMMAND_ID=$(aws ssm send-command \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --parameters "commands=rm -f /var/www/servicedesk/current,ln -s /var/www/servicedesk/releases/${PREVIOUS_RELEASE} /var/www/servicedesk/current,nginx -t && systemctl reload nginx" \
  --query "Command.CommandId" --output text)

echo "$COMMAND_ID"
