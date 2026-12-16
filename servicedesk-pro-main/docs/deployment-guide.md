# Deployment Guide — Corrected v2.0.1

No cloud deployment is performed by this local project implementation. All AWS commands below are for authorized operators in the approved sandbox only. Do not put account IDs, role ARNs, bucket names, URLs, credentials, or tfvars into public documentation.

## Prerequisites and approvals

- Infrastructure state/resources reconciled and approved; exactly three private encrypted/versioned S3 buckets exist.
- Approved Linux EC2 is running, Nginx configured, SSM reports Online, and its pre-existing instance profile can access the release bucket.
- GitHub Actions protected `approved-production` environment uses an administrator-provisioned OIDC role trusted for this repository. Do not create/modify IAM policies or store AWS access keys.
- Repository variables are set from verified outputs: `AWS_ACCOUNT_ID`, `AWS_REGION`, `AWS_DEPLOY_ROLE_ARN`, `RELEASES_BUCKET`, `EVIDENCE_BUCKET`, `EC2_INSTANCE_ID`, `WEBSITE_URL`.
- `VERSION=2.0.1`, `release-config.json` version matches and `exerciseDefect` is empty.

## Human-reviewed release sequence

1. Team manually branches/clones, runs tests, and merges a reviewed release PR to `main`. Git operations are manual; see `members/team-workflow.html` and role guides.
2. GitHub Actions runs HTML/CSS/JavaScript/JSON validation and all normal Playwright tests. It packages the app with its release config, SHA-256, and pending manifest. The packager rejects a defect-enabled/mismatched normal config.
3. Protected environment approval authorizes AWS OIDC. Preflight checks account, region, EC2 running state, and SSM Online.
4. Deployment uploads the artifact/checksum to the private releases bucket, runs the remote checksum check and Nginx activation through Systems Manager, waits for command Success, and performs local EC2 HTTP verification.
5. Pipeline runs public HTTP page/assets checks and the browser business test (`tests/deployment-smoke.spec.js`) through `BASE_URL`.
6. It records pass/fail in a manifest and uploads sanitized test evidence to the evidence bucket. No ticket export or secret data is permitted.
7. If any verification fails, hold promotion and use [rollback-guide.md](rollback-guide.md) with an approved previous release; then rerun both HTTP and browser checks.

## Infrastructure is separate

Terraform format/validate/plan/apply is a separately reviewed human activity. Bootstrap the state bucket first, configure native S3 lockfiles, attach only an administrator-provisioned EC2 instance profile, inspect the full workload plan, and obtain explicit approval before apply. The release workflow never applies Terraform. Follow [terraform-runbook.md](terraform-runbook.md) for the complete sequence. If credentials, SSM or access are missing, escalate to the sandbox administrator rather than relaxing policies or switching to SSH.
