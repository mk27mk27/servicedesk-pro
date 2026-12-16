# ServiceDesk Pro

ServiceDesk Pro is a static IT support ticket portal at the **v1.0.0 baseline**. The app uses HTML, CSS and vanilla JavaScript; fictional ticket data is stored in the current browser's `localStorage`. There is no backend, shared ticket database, employee directory, or enforced SLA.

## Project pages

- [Case study and acceptance criteria](reqirumet.md)
- [Architecture and implementation flow](FLOW.md)
- [Team member guides](members/index.html)
- [Nisha's complete Terraform/deployment guide](members/nisha-terraform-deployment.html)
- [Terraform operator runbook](docs/terraform-runbook.md)
- [Monitoring guide](docs/monitoring-guide.md)

## Run and test locally

Testing dependencies, `package.json`, lock file, Playwright config, and the three browser test files are in `testing/`. From the repository root:

```bash
cd testing
npm ci
npx playwright install chromium
npm run validate:html
npm run validate:css
npm run validate:js
npm run validate:json
npm test
npm start
```

Open `http://127.0.0.1:4173`. To stop the static server, press `Ctrl+C`. For PowerShell, use `npm.cmd`/`npx.cmd` if script execution policy blocks the PowerShell shims. The tests serve the app from the repository root and use only fictional ticket data.

## Version and release boundary

`VERSION` is `1.0.0`. This repository contains the baseline release only. Release packaging includes the root application source and version file; no optional enhancement/exercise configuration is required. GitHub Actions validation uses `testing/`; the release workflow deploys only after the protected environment approval and assumes the AWS role through GitHub OIDC.

## AWS and Terraform safety

The Terraform files define separate state bootstrap and workload resources, including a GitHub OIDC provider (when absent), a main-branch deployment role, a least-privilege EC2 role/profile, network/EC2 resources, and three private S3 buckets total. The example account is `868859238853`; never run `terraform apply`, deploy, or destroy without administrator approval for the verified account and exact plan. See [Nisha's guide](members/nisha-terraform-deployment.html) for the ordered operator procedure.

### Linux Bash quick start — use the checked-in tfvars examples directly

Run these commands from the repository root. Replace the profile name with the configured profile that returns account `868859238853`. No `Copy-Item` or copy/edit step is needed for the bootstrap plan:

```bash
aws configure list-profiles
export AWS_PROFILE=YOUR_APPROVED_PROFILE
aws sts get-caller-identity

terraform fmt -check -recursive infra
terraform -chdir=infra/bootstrap init -backend=false
terraform -chdir=infra/bootstrap validate
terraform -chdir=infra/bootstrap plan -input=false -var-file=terraform.tfvars.example -out=/tmp/servicedesk-bootstrap.tfplan
terraform -chdir=infra/bootstrap show -no-color /tmp/servicedesk-bootstrap.tfplan
```

Confirm the AWS identity is authorized and the returned account is exactly `868859238853`. Review the saved plan and obtain administrator approval **before** running:

```bash
terraform -chdir=infra/bootstrap apply /tmp/servicedesk-bootstrap.tfplan
STATE_BUCKET=$(terraform -chdir=infra/bootstrap output -raw state_bucket_name)
```

The workload example uses the `t3.medium` Linux/Nginx target, public HTTP (`0.0.0.0/0` on port 80), and actual repository IDs. This exposes the demo website to the internet; it does not open SSH or monitoring ports. Restrict the CIDR to your approved client IP range if internet-wide access is not intended. The Terraform workload creates an EC2 IAM role and instance profile named `servicedesk-ec2-profile`, with Systems Manager core permissions and read-only access to this app's release objects. The IAM user `participant17` is the operator identity used to run Terraform; it is not attached to EC2. Confirm that user is authorized to create the listed IAM, EC2, VPC, and S3 resources.

Your AWS output already showed the account-level GitHub OIDC provider, so its ARN is set in the example and `create_github_oidc` remains `true`; Terraform will reuse the supplied ARN rather than attempt duplicate creation. If a fresh AWS check shows no provider, clear `existing_github_oidc_provider_arn` in a private local tfvars file to let Terraform create it. The example values are ready for a plan:

```bash
cat > infra/workload/backend.hcl <<EOF
bucket         = "$STATE_BUCKET"
key            = "workload/terraform.tfstate"
region         = "ap-south-1"
encrypt        = true
use_lockfile   = true
EOF
terraform -chdir=infra/workload init -backend=false
terraform -chdir=infra/workload validate
terraform -chdir=infra/workload init -backend-config=backend.hcl
aws iam get-open-id-connect-provider --open-id-connect-provider-arn arn:aws:iam::868859238853:oidc-provider/token.actions.githubusercontent.com --query 'ClientIDList' --output json
terraform -chdir=infra/workload plan -input=false -var-file=terraform.tfvars.example -out=/tmp/servicedesk-workload.tfplan
terraform -chdir=infra/workload show -no-color /tmp/servicedesk-workload.tfplan
```

The OIDC provider query must include `sts.amazonaws.com`. Review the complete plan and obtain administrator approval for that exact saved plan before applying it with `terraform -chdir=infra/workload apply /tmp/servicedesk-workload.tfplan`. If the bucket prefix is not approved, OIDC provider/audience details differ, the AWS identity/account is wrong, or any plan proposes unexpected changes, stop and ask the administrator. Never use `-auto-approve`.

The workload is Amazon Linux/Nginx, so `windows_exporter_version` does not apply and is intentionally not a Terraform input.

Never commit `.tfvars`, backend configuration, Terraform state/plans, AWS credentials, `.env`, or generated monitoring secrets/configuration. Do not enter real employee or ticket data into the demo.

## Team workflow

Each member must work on an assigned feature branch, run relevant checks, stage only reviewed files, commit and push their branch, and open a pull request. Protect `main`; do not push feature work directly to it. See [members/team-workflow.html](members/team-workflow.html) and the role-specific guides.
