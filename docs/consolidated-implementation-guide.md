# ServiceDesk Pro Consolidated Implementation Guide

This adapts the supplied SmartCart consolidated guide to ServiceDesk Pro and its case-study constraints. Follow the phases in order. All Git operations, Terraform apply/destroy actions, deployments, and load tests are manual and require the appropriate approval.

## Required adaptations

| SmartCart guide | ServiceDesk Pro implementation |
|---|---|
| Windows Server, PowerShell, IIS | Amazon Linux 2023, Bash, Nginx |
| Windows Exporter | Node Exporter, with no public exporter port |
| Releases, recovery, evidence buckets plus local state | Exactly three buckets: remote Terraform state, releases, evidence |
| Terraform-created EC2 and GitHub IAM roles/OIDC provider | No IAM resources in Terraform. Use only administrator-preprovisioned profiles/roles |
| `version.json` and release validation | Included in the ServiceDesk package and HTTP smoke test |
| SSM RunPowerShellScript | SSM `AWS-RunShellScript` |
| SmartCart sample identities, IDs, regions, and resource values | Use only the ServiceDesk team’s verified values and current Terraform outputs |

The supplied guide contains IAM resource creation and Windows-only examples. Those are intentionally not copied because this project prohibits IAM changes and requires Linux/Nginx. If the administrator has not supplied an existing authorized role and EC2 instance profile, automatic deployment must remain blocked.

## Phase 1 — Frontend

1. Work from the repository root.
2. Run `npm ci`, `npm run validate:js`, `npm run validate:json`, and `npm test`.
3. Use a local HTTP server; do not open `index.html` through a `file://` URL because categories load from JSON.
4. Verify the ticket workflow at desktop, tablet, and mobile viewports.
5. Keep v1.0.0 limited to the baseline. Do not implement CR-001 or intentionally introduce the future defect.

## Phase 2 — GitHub repository and collaboration

1. Keep `main` for reviewed release source and `develop` for integration.
2. Develop baseline work on feature branches and submit pull requests.
3. Require passing CI and review before merge.
4. Demonstrate and document a resolved merge conflict as a team exercise.
5. Inspect staged files before each commit. Never stage `.tfvars`, backend configuration, Terraform state, credentials, or generated test output.

## Phase 3 — Continuous integration

Pull requests run JavaScript/JSON checks and Playwright at desktop, tablet, and mobile dimensions. Fix failures before merging. CI passing does not mean CD or AWS deployment succeeded.

## Phase 4 — AWS identity and Terraform

1. Authenticate with the administrator-approved sandbox profile.
2. Verify `aws sts get-caller-identity` returns the intended account.
3. Use `ap-south-1`.
4. Bootstrap the state bucket separately, then configure the workload S3 backend.
5. Run `terraform fmt`, `init`, `validate`, and a saved `plan`; inspect the plan before any approved apply.
6. The workload provides Amazon Linux 2023, EBS, a VPC, subnet, internet gateway, route table, security group, Nginx bootstrap, and releases/evidence buckets. Together with bootstrap state, that is exactly three S3 buckets.
7. Supply an approved client CIDR. Do not assume the region policy approves public ingress.
8. Supply an existing administrator-provisioned EC2 instance profile through `instance_profile_name` for SSM and private S3 access. Terraform creates no IAM users, roles, policies, or OIDC providers.
9. Keep Terraform state and actual variable/backend files private and backed up.

## Phase 5 — Deployment prerequisites

Before any release workflow is enabled, an administrator must confirm:

- The existing GitHub OIDC deployment role ARN.
- Trust scoped to `mk27mk27/servicedesk-pro` and the approved release environment/branch.
- Role permissions for the project’s release/evidence S3 paths and required SSM operations.
- EC2 has an existing instance profile with SSM managed-instance and release-object read access.
- The instance is running, status checks pass, and SSM reports `Online`.
- The website client CIDR is approved.

`participant17` is an IAM user ARN, not a role ARN. It is not accepted as `AWS_DEPLOY_ROLE_ARN`. Do not create IAM resources or upload long-lived access keys to GitHub.

## Phase 6 — GitHub Actions variables and release

Set repository Actions variables from verified Terraform outputs:

| Variable | Value source |
|---|---|
| `AWS_ACCOUNT_ID` | Approved account identity |
| `AWS_REGION` | `ap-south-1` |
| `AWS_DEPLOY_ROLE_ARN` | Existing administrator-approved role |
| `RELEASES_BUCKET` | Terraform output |
| `EVIDENCE_BUCKET` | Terraform output |
| `EC2_INSTANCE_ID` | Terraform output |
| `WEBSITE_URL` | Terraform output |

The release sequence is:

1. Push a reviewed release to `main` only after all prerequisites pass.
2. GitHub Actions reruns baseline tests and packages `servicedesk-pro-1.0.0.zip`.
3. The workflow verifies account identity, instance profile, EC2 running state, and SSM online state.
4. It uploads the ZIP and SHA-256 checksum to the private releases bucket.
5. SSM runs a Linux shell command to download, verify, extract to a versioned release directory, atomically switch Nginx's `current` symlink, validate Nginx, and check local HTTP.
6. If activation fails, the remote script attempts to restore the previous release.
7. Actions runs HTTP/version checks and the Playwright browser workflow against the deployed URL.
8. It records a release manifest with actual commit, deployment time, and verification status, then uploads it and test evidence to the evidence bucket.
9. A workflow or browser test failure is a failed deployment verification, even if the home page responds.

Never deploy from a failed or partially completed pipeline. Keep the prior release artifact for rollback.

## Phase 7 — Linux EC2 verification

After the workflow reports success:

1. Open the output `WEBSITE_URL`.
2. Check `/version.json` returns version `1.0.0`.
3. Create a valid ticket, verify an invalid submission is rejected, filter tickets, advance statuses, and reload to check persistence.
4. Check the release manifest and sanitized CI/CD evidence.
5. Use only the approved SSM shell session for Linux service/log diagnostics. Do not open SSH solely to bypass missing SSM permissions.

## Phase 8 — Monitoring

1. Configure monitoring targets from actual Terraform outputs; do not commit an EC2 address as a fixed target.
2. Start local Prometheus, Grafana, Loki, Tempo, and Blackbox Exporter after reviewing Compose configuration.
3. Connect Node Exporter and Alloy only through an approved restricted tunnel or endpoint; never expose raw exporter ports publicly.
4. Configure browser telemetry only after an authorized collector is reachable.
5. Verify real Prometheus targets, probes, logs, traces, and dashboard queries before recording monitoring as operational.

## Phase 9 — SRE baseline and future exercises

Run k6 only against an approved target with a bounded workload. Capture actual measurements and distinguish application workflow checks from infrastructure performance.

CR-001, the intentionally defective v2.0.0 exercise, and the v2.0.1 hotfix remain future stages. Do not run them during the v1.0.0 baseline.

## Current recovery/cleanup guard

The last user-supplied AWS checks reported the EC2 terminated and the VPC absent, while the workload Terraform state still listed `aws_vpc.service`. The S3 bucket listing was not conclusive, and bootstrap bucket deletion failed because it contained object versions. Reconcile current AWS resources with both Terraform states before any new plan/apply/destroy. Do not empty the state bucket until workload state is safely backed up and no longer needed.
