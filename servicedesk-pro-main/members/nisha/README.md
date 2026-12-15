# Member 3 — Nisha (Cloud Engineer)

## Duties and files to create/review

- `infra/bootstrap/`: state bucket bootstrap and outputs.
- `infra/workload/`: VPC/subnet/IGW/routes/security group, Linux EC2/EBS, releases/evidence buckets.
- `infra/workload/user-data.sh`: Nginx preparation.
- `docs/configuration-inventory.md`: measured outputs after approved provisioning.

Exactly three buckets total: state (bootstrap), releases, evidence. Never create/modify IAM policies. Use existing authorized roles and fictional application data.

## Human-operated collaboration steps

1. `git clone <repository-url>`, open VS Code, and use the latest integrated `develop` branch. Nisha creates the agreed `feature/infrastructure` branch manually.
2. Inspect the sandbox and existing state before editing Terraform. Create/edit the listed files in VS Code; do not put credentials in `.tfvars`, evidence, or Git.
3. Run `terraform fmt -check -recursive infra`; run `terraform init -backend=false` and `terraform validate` separately for bootstrap/workload as appropriate. Bootstrap the state bucket first in the approved sandbox; configure remote backend after it exists.
4. Review the full plan with the administrator and request explicit approval before any apply. Do not execute apply/destroy just because a plan succeeds.
5. Ask Ishwa to review. Commit/push only the reviewed feature changes, then open PR to `develop` via GitHub. Include sanitized plan evidence, not state/plan secrets.

## Stop conditions

At last review Terraform CLI was not installed locally. If resource state disagrees with AWS, a bucket version delete fails, or account/role access is missing, stop and escalate to the sandbox administrator. Never loosen bucket public access, security groups, or state protections to force progress. No AWS create/delete operations are performed by the coding assistant.
