# Deployment Guide

The GitHub Actions release workflow deploys on a push to `main` or manual dispatch, but only after its required variables and pre-provisioned AWS access are configured. Infrastructure apply/destroy is a separate, manually reviewed operation.

## Current safety gate

Do not run Terraform apply or destroy yet. The last reported AWS checks showed a terminated EC2 instance and a missing VPC, while the workload state still listed `aws_vpc.service`. A bootstrap bucket deletion failed because it contained object versions, after its versioning, encryption, and public-access-block settings had been removed. First have the administrator verify the bucket and restore its approved security controls; back up both Terraform states and reconcile actual resources before any further changes. See [the project progress report](project-progress.md).

## Provisioning sequence

1. Authenticate with the administrator-approved profile and verify the account and `ap-south-1` region.
2. Back up the bootstrap and workload Terraform state files privately.
3. Inventory the actual buckets, EC2, and network resources and reconcile them with the states. Do not delete the state bucket or its object versions until workload state is safely retained and no longer needed.
4. Bootstrap the state bucket only if it is confirmed absent and approved.
5. Configure the workload S3 backend using the state bucket output.
6. Set an administrator-approved `client_cidr` and, if required, an existing approved `instance_profile_name`. Terraform does not create IAM resources.
7. Run `terraform fmt`, `init`, `validate`, and a saved `plan`; inspect the plan before any explicitly approved `apply`.
8. Record verified outputs for the release bucket, evidence bucket, instance ID, and website URL.

## GitHub Actions prerequisites

An administrator must provide an existing OIDC role ARN trusted for this repository/release environment and confirm its S3/SSM permissions. The EC2 instance must have an existing authorized instance profile and be online in Systems Manager. The `participant17` IAM user ARN is not an OIDC role and cannot be passed as `AWS_DEPLOY_ROLE_ARN`.

Configure these Actions variables from verified values:

- `AWS_ACCOUNT_ID`
- `AWS_REGION`
- `AWS_DEPLOY_ROLE_ARN`
- `RELEASES_BUCKET`
- `EVIDENCE_BUCKET`
- `EC2_INSTANCE_ID`
- `WEBSITE_URL`

`id-token: write` enables a workflow to request a GitHub OIDC token; it does not configure AWS trust or permissions by itself. Do not put long-lived AWS access keys in GitHub.

## Release and verification

After review, merge the release to `main`. Actions runs tests, packages the versioned ZIP and checksum, validates AWS identity and deployment preflight, uploads the artifact, deploys through SSM using Linux shell commands, runs HTTP/version and browser checks, and uploads a verification manifest/evidence. Review the full run and deployed application before reporting success. On any failure, do not treat a responding homepage as a successful deployment.

For detailed phase mapping and Linux-only implementation decisions, see [the consolidated implementation guide](consolidated-implementation-guide.md).
