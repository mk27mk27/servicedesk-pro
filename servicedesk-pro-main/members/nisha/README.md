# Member 3 — Nisha (Cloud Engineer)

## Duties and files to create/review

- `infra/bootstrap/`: state bucket bootstrap and outputs.
- `infra/workload/`: VPC/subnet/IGW/routes/security group, Linux EC2/EBS, releases/evidence buckets.
- `infra/workload/user-data.sh`: Nginx preparation.
- `docs/configuration-inventory.md`: measured outputs after approved provisioning.
- `docs/terraform-runbook.md`: exact bootstrap, backend locking, plan/apply approval, verification, handoff, and cleanup sequence.

Exactly three buckets total: state (bootstrap), releases, evidence. Never create/modify IAM policies. Use existing authorized roles and fictional application data.

## Human-operated collaboration steps

1. `git clone <repository-url>`, open VS Code, and use the latest integrated `develop` branch. Nisha creates the agreed `feature/infrastructure` branch manually.
2. Inspect the sandbox and existing state before editing Terraform. Create/edit the listed files in VS Code; do not put credentials in `.tfvars`, evidence, or Git.
3. Run `terraform fmt -check -recursive infra`; run `terraform init -backend=false` and `terraform validate` separately for bootstrap/workload. Bootstrap the state bucket first; then configure the workload S3 backend with native lockfiles.
4. Review the full plan with the administrator and request explicit approval before any apply. Do not execute apply/destroy just because a plan succeeds.
5. Ask Ishwa to review. Commit/push only the reviewed feature changes, then open PR to `develop` via GitHub. Include sanitized plan evidence, not state/plan secrets.

## Stop conditions

Local Terraform 1.17.0 formatting, backend-disabled initialization, and validation have been verified. The frontend suite also passes 48 tests with the three gated incident-exercise cases skipped. No AWS plan/apply or resource changes were performed. If resource state disagrees with AWS, a bucket version delete fails, or account/role access is missing, stop and escalate to the sandbox administrator. Never loosen bucket public access, security groups, or state protections to force progress.
