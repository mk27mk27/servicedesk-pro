# Member 3 — Nisha, cloud

Own the Terraform and AWS handoff for the ServiceDesk Pro v1.0.0 baseline. Use the complete ordered procedure in [Nisha's Terraform and deployment guide](../nisha-terraform-deployment.html), which includes account verification, state bootstrap, workload backend, exact GitHub OIDC trust, plan review/approval, deployment, tests, Git push/PR, and cleanup safeguards.

## Branch and handoff

```bash
git clone https://github.com/mk27mk27/servicedesk-pro.git
cd servicedesk-pro
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/nisha-terraform-deployment
```

Use the existing branch and fast-forward pull instead if continuing work. The AWS account is `868859238853`; the current operator authenticated as IAM user `participant17`. This user is not the EC2 instance profile: Terraform creates the EC2 role/profile for Systems Manager and release downloads. The example exposes HTTP port 80 to `0.0.0.0/0`; restrict it if global access is not intended. Never use unapproved credentials or run `terraform apply`/`destroy` without explicit approval for the exact saved plan.

Review only your changed infrastructure, workflow and guide paths:

```bash
git status --short
git diff --check
git diff -- infra docs/terraform-runbook.md members/nisha-terraform-deployment.html
git add infra/bootstrap infra/workload docs/terraform-runbook.md members/nisha-terraform-deployment.html members/nisha/README.md
git diff --cached --check
git diff --cached
git commit -m "infra: configure reviewed AWS deployment role"
git push -u origin feature/nisha-terraform-deployment
```

Open a pull request to `develop`; summarize Terraform validation and sanitized plan conclusions, never attach state/plans/credentials, request review, resolve feedback and push updates. Do not use `git add .`.
