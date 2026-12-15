# Rollback Guide

The releases bucket retains previous version directories and ZIP artifacts.

1. Confirm the target previous release directory.
2. Confirm the EC2 instance ID.
3. Execute `scripts/rollback.sh v1.0.0 <instance-id>` only after approval.
4. Run `scripts/smoke-test.sh <website-url>`.
5. Review Nginx logs and Grafana evidence.
