# Rollback Guide — v2.0.1

Rollback requires an approved operator, valid AWS identity, retained artifact/checksum, running SSM-managed EC2, and human approval. The normal rollback script refuses v2.0.0 as a target because that is the defective exercise version.

1. Stop promotion and preserve the failed release manifest/logs/test reports. Confirm prior version, release bucket, and instance ID from the sanitized inventory.
2. In approved Git Bash/Linux only, run:

```bash
bash scripts/rollback.sh <previous-version> <releases-bucket> <ec2-instance-id>
```

3. The script downloads the retained ZIP checksum, verifies it on the instance, extracts to a versioned directory, runs `nginx -t`, switches the current symlink, reloads Nginx, checks local HTTP, and waits for SSM Success. Review command invocation details.
4. Verify public HTTP/assets and the complete browser business workflow:

```bash
bash scripts/smoke-test.sh <approved-website-url>
BASE_URL=<approved-website-url> npm run test:deployment
```

5. Confirm restored release/version, ticket submission and priority, unexpected exceptions stopped, and relevant alerts resolved. Record UTC recovery time, actual verification outcome, owner, and approver.
6. Retain the failed artifact and sanitized evidence for root-cause analysis. Never edit live EC2 files by hand. No Terraform or IAM change is a rollback shortcut.
