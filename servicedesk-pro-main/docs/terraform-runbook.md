# Terraform Operator Runbook

This runbook provisions the ServiceDesk Pro infrastructure in an approved AWS sandbox. It is an operator procedure, not authorization. Do not run `apply` or `destroy` until the administrator has approved the account, region, network scope, cost, and exact saved plan. This project creates no IAM users, roles, policies, or OIDC providers.

## Architecture and invariants

- `infra/bootstrap` creates the **state bucket** first. Its own Terraform state stays local and must be retained securely.
- `infra/workload` uses the state bucket as its S3 backend with versioning and native S3 lockfiles (`use_lockfile = true`). Terraform 1.10.0 or later is required; no DynamoDB lock table is created.
- Workload creates the VPC, subnet, internet gateway, route table, security group, one small Linux EC2/EBS host, and only the **releases** and **evidence** buckets. Together with bootstrap there are exactly three project buckets.
- EC2 attaches the administrator-provisioned instance profile named by `instance_profile_name`. The existing profile must provide the approved Systems Manager and private release-bucket access needed by deployment. Terraform does not create or alter that profile.
- Nginx serves HTTP on port 80. The security group does not open SSH, HTTPS without TLS, or exporter/collector ports. Set the website client CIDR only to an administrator-approved range.
- All three buckets must remain encrypted, versioned, and blocked from public access. Bucket deletion is not force-enabled.

## 1. Confirm prerequisites and stop conditions

1. Obtain written approval for the AWS account, region, bucket suffix, client CIDR, instance type, and estimated cost.
2. Use the already-authorized AWS CLI profile/role. Do not place access keys in source, shell history, `.tfvars`, or GitHub variables.
3. Confirm local tools:

   ```sh
   terraform version
   aws --version
   aws sts get-caller-identity
   ```

   Terraform must be at least `1.10.0`; confirm the returned account is the approved one.
4. Inspect existing AWS resources, bootstrap/workload state, and bucket versions before proceeding. If state is missing, stale, locked, or disagrees with AWS, **stop** and reconcile with the administrator. Do not import, replace, unlock, or destroy resources as a guess.
5. From the repository root, confirm the worktree and formatting:

   ```sh
   git status --short
   terraform fmt -check -recursive infra
   ```

## 2. Prepare and validate the state-bucket bootstrap

1. Copy `infra/bootstrap/terraform.tfvars.example` to the ignored local file `infra/bootstrap/terraform.tfvars`.
2. Replace the examples with the approved `aws_region`, 12-digit `account_id`, and globally unique lowercase `bucket_prefix`. Do not commit the local file.
3. Initialize without a remote backend, validate, and create a reviewable plan:

   ```sh
   terraform -chdir=infra/bootstrap init -backend=false
   terraform -chdir=infra/bootstrap validate
   terraform -chdir=infra/bootstrap plan -input=false \
     -var-file=terraform.tfvars \
     -out=/tmp/servicedesk-bootstrap.tfplan
   terraform -chdir=infra/bootstrap show -no-color /tmp/servicedesk-bootstrap.tfplan
   ```

4. Confirm the plan creates only `servicedesk-tfstate-<approved-suffix>`, with versioning enabled, server-side encryption, and all four S3 public-access-block settings enabled. Confirm the AWS provider account guard matches the approved account.
5. Have the administrator/reviewer approve this exact plan. Only then apply the saved plan:

   ```sh
   terraform -chdir=infra/bootstrap apply /tmp/servicedesk-bootstrap.tfplan
   terraform -chdir=infra/bootstrap output -raw state_bucket_name
   ```

6. Verify bucket versioning, encryption, and public-access-block configuration through the approved AWS console or `aws s3api`. Keep the bootstrap state file, plan, and outputs private and backed up according to the sandbox procedure.

## 3. Configure the workload inputs and remote backend

1. Copy `infra/workload/terraform.tfvars.example` to the ignored local file `infra/workload/terraform.tfvars`. Set the approved region/account/suffix, `client_cidr`, and the **existing** `instance_profile_name`. Use a small approved instance type. Replace every example value.
2. Obtain the actual state bucket name from the bootstrap output. Create the ignored local `infra/workload/backend.hcl` with these values, replacing every placeholder:

   ```hcl
   bucket       = "servicedesk-tfstate-<approved-suffix>"
   key          = "workload/terraform.tfstate"
   region       = "<approved-region>"
   encrypt      = true
   use_lockfile = true
   ```

   The S3 role must be authorized for the workload state object and its `.tflock` object. Use the existing approved role; do not disable locking or create a separate lock table.
3. Validate workload configuration without connecting to the AWS backend:

   ```sh
   terraform -chdir=infra/workload init -backend=false
   terraform -chdir=infra/workload validate
   ```

4. Initialize against the bootstrapped remote backend:

   ```sh
   terraform -chdir=infra/workload init \
     -backend-config=backend.hcl
   ```

   If Terraform reports local state to migrate, stop and inspect it. Use `-migrate-state` only after the administrator has verified and approved the source state and destination bucket/key. Do not use `-reconfigure` to hide a state mismatch.
5. Confirm the remote state is readable and the state lock can be acquired by one operator. Do not run concurrent plans/applies against this stack.

## 4. Review the workload plan

1. Re-run formatting and validation after input/backend configuration:

   ```sh
   terraform fmt -check -recursive infra
   terraform -chdir=infra/workload validate
   ```

2. Create and inspect a saved plan:

   ```sh
   terraform -chdir=infra/workload plan -input=false \
     -var-file=terraform.tfvars \
     -out=/tmp/servicedesk-workload.tfplan
   terraform -chdir=infra/workload show -no-color /tmp/servicedesk-workload.tfplan
   ```

3. Review every resource and any data refresh. The expected workload includes:
   - one VPC, public subnet, internet gateway, route table, and route association;
   - one security group allowing HTTP only from the approved client CIDR, with no SSH or telemetry ingress;
   - one small Amazon Linux EC2 instance with gp3 EBS, Nginx user data, and the approved existing instance profile;
   - the releases and evidence buckets only; the bootstrap state bucket makes three total.
4. For each bucket, confirm versioning, encryption, and public access blocking. Confirm there is no fourth project bucket, IAM change, unexpected replacement, or destructive action. Review data-transfer and instance costs.
5. Do not upload the plan publicly; Terraform plans can contain sensitive values. Provide sanitized findings to the administrator and request approval for this exact plan.

## 5. Apply only the approved plan

After explicit approval, verify no files, inputs, state, or plan changed since review, then apply the saved plan:

```sh
terraform -chdir=infra/workload apply /tmp/servicedesk-workload.tfplan
```

If Terraform asks for a new plan, the saved plan is stale: stop, produce and review a new plan, and obtain approval again. On any access, lock, drift, or bucket error, stop and escalate; do not weaken controls or run `-lock=false`.

## 6. Verify and hand off

1. Record outputs securely and check the returned instance and bucket names:

   ```sh
   terraform -chdir=infra/workload output
   terraform -chdir=infra/workload output -raw website_url
   ```

2. Confirm EC2 is running and Systems Manager reports the instance `Online`. Verify the attached instance profile is the approved one. If it is offline or lacks required access, ask the administrator to resolve it; do not fall back to unapproved SSH.
3. Verify Nginx configuration/service via the approved Systems Manager operator path, then check the URL with `curl -fsSI <approved-website-url>`. HTTP readiness alone does not prove that the ticket workflow works; the release pipeline must also pass its browser smoke test.
4. Verify all three buckets' versioning, encryption, and public-access blocks. Record sanitized IDs, region, instance profile name, and observed results in `docs/configuration-inventory.md`; keep account IDs and role ARNs out of public evidence.
5. Hand the non-secret outputs to the release owner through the approved channel. Terraform apply remains separate from application deployment.

## 7. CI and ongoing changes

The GitHub infrastructure workflow runs format, initialization without a backend, and configuration validation only. It intentionally does not run an unauthenticated AWS plan or apply. Authorized operators create and review real plans using the procedure above. Every infrastructure change requires a fresh plan and human approval; no workflow automatically applies Terraform.

## 8. Cleanup and retention

Cleanup requires separate administrator approval. Preserve required evidence and known-good release artifacts first. Review a new workload destroy plan, then destroy only approved workload resources. The releases/evidence buckets are not force-destroyed; retain their data unless the owner approves a separate version-aware retention/deletion procedure. Keep the state bucket until all workloads and remote states are retired. Remove it last only if the administrator explicitly authorizes that operation and confirms state backups and lockfile use are no longer needed.

Never use `terraform destroy`, `force_destroy`, manual S3 version deletion, or state-file removal as a shortcut around a failed plan or access check.
