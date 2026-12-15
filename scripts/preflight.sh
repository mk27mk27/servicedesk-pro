#!/bin/bash
set -euo pipefail

if [[ $# -ne 3 ]]; then
  echo "Usage: preflight.sh <expected-account-id> <region> <ec2-instance-id>" >&2
  exit 2
fi

EXPECTED_ACCOUNT="$1"
REGION="$2"
INSTANCE_ID="$3"
ACTUAL_ACCOUNT=$(aws sts get-caller-identity --query Account --output text)

if [[ "$ACTUAL_ACCOUNT" != "$EXPECTED_ACCOUNT" ]]; then
  echo "AWS account mismatch: expected ${EXPECTED_ACCOUNT}, received ${ACTUAL_ACCOUNT}" >&2
  exit 1
fi

INSTANCE_JSON=$(aws ec2 describe-instances \
  --instance-ids "$INSTANCE_ID" \
  --region "$REGION" \
  --query 'Reservations[0].Instances[0]' \
  --output json)

INSTANCE_STATE=$(python3 -c 'import json,sys; print(json.load(sys.stdin)["State"]["Name"])' <<<"$INSTANCE_JSON")
PROFILE_ARN=$(python3 -c 'import json,sys; print((json.load(sys.stdin).get("IamInstanceProfile") or {}).get("Arn", ""))' <<<"$INSTANCE_JSON")

if [[ "$INSTANCE_STATE" != "running" ]]; then
  echo "EC2 instance is not running: ${INSTANCE_STATE}" >&2
  exit 1
fi

if [[ -z "$PROFILE_ARN" ]]; then
  echo "EC2 has no instance profile; SSM and private S3 download require approved preconfigured instance permissions." >&2
  exit 1
fi

PING_STATUS=$(aws ssm describe-instance-information \
  --filters "Key=InstanceIds,Values=${INSTANCE_ID}" \
  --region "$REGION" \
  --query 'InstanceInformationList[0].PingStatus' \
  --output text)

if [[ "$PING_STATUS" != "Online" ]]; then
  echo "EC2 is not online in Systems Manager (PingStatus=${PING_STATUS})." >&2
  exit 1
fi

echo "Preflight passed: account=${ACTUAL_ACCOUNT}, instance=${INSTANCE_ID}, SSM=${PING_STATUS}"
