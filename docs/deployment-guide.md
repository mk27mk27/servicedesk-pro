# Deployment Guide

No deployment is executed automatically in this baseline implementation.

1. Bootstrap `infra/bootstrap` with approved AWS credentials.
2. Use region `ap-south-1`, account ID `868859238853`, and bucket prefix `servicedeskpro-team4-2026`.
3. Record the generated state bucket name.
4. Provide an approved `client_cidr` before planning; do not use a broad CIDR unless authorized.
5. Initialize `infra/workload` with an S3 backend configuration.
6. Run `terraform fmt`, `init`, `validate`, `plan`, and reviewed `apply`.
7. Review the Terraform outputs.
8. Configure GitHub variables and an existing approved deployment role. OIDC role creation is not configured.
9. Merge a reviewed release to `main`.
8. Review the generated package, checksum, manifest, smoke test, and evidence.
