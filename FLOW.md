# ServiceDesk Pro — Architecture and Delivery Flow

**Application baseline:** v1.0.0  
**Project state:** Source, tests, Terraform definitions and workflows are maintained in this repository. No AWS infrastructure is considered deployed until an authorized operator applies an approved plan and verifies the result.

## 1. Purpose and boundaries

ServiceDesk Pro is a responsive IT support ticket demo for fictional employees. It provides a home page, six-category catalogue, ticket form, input validation, confirmation, ticket list/filters, legal lifecycle transitions, browser-local persistence and visible release version.

- Application code is static HTML, CSS and vanilla JavaScript; there is no backend, shared database, employee directory, or real ITSM integration.
- Tickets and displayed statistics are stored in the current browser's `localStorage`; they are not shared across browsers or devices.
- Use fictional data only. Do not enter real employee/ticket details.
- Ticket states and local dashboards are illustrative; do not claim they represent live business or service health.
- `VERSION` identifies the baseline as `1.0.0`. No later application enhancements or exercise releases are part of this source.

## 2. Component flow

1. The browser loads root `index.html`, `css/`, `js/` and `data/categories.json`.
2. The form validates employee ID, category, subject, description and impact, then creates a unique reference.
3. Ticket data is persisted only in the same browser origin's `localStorage`.
4. The ticket list supports reference/category/status filters and valid lifecycle transitions.
5. Three Playwright spec files in `testing/tests/` cover page/catalogue, form/ticket lifecycle and validation behavior. `testing/` owns npm manifests, lock file and Playwright configuration.
6. Pull-request GitHub Actions installs the tools in `testing/`, validates HTML/CSS/JavaScript/JSON, checks the three-file suite, and runs browser tests.
7. The release workflow packages the root v1.0.0 app, verifies checksums, waits for protected environment approval, assumes an AWS role through GitHub OIDC, deploys over SSM, and checks HTTP/browser behavior.

## 3. AWS and Terraform flow

The exact run order and commands are in [Nisha's one-page operator guide](members/nisha-terraform-deployment.html) and [Terraform runbook](docs/terraform-runbook.md).

1. Verify the approved AWS account and operator identity. Reference account: `868859238853`; current operator IAM user: `participant17`. This user is not the EC2 role/profile.
2. Bootstrap the private, encrypted, versioned Terraform state bucket.
3. Configure and initialize the workload's encrypted S3 backend with native lockfile support.
4. Review the saved workload plan: network, approved-size EC2/Nginx, two application buckets, GitHub OIDC provider creation only when its existing ARN input is empty, and a constrained main-branch deployment role.
5. Apply only the exact saved plan after explicit administrator approval. Workload creates the EC2 role/profile with SSM core access and scoped read access to release artifacts.
6. The current example allows public HTTP on port 80 (`0.0.0.0/0`); narrow it before applying if global access is not intended. SSH and exporter ports remain closed.
6. Verify outputs and configure protected GitHub environment/variables before releasing.

Bootstrap creates the state bucket; workload creates the releases and evidence buckets: exactly three in total. Buckets remain private, encrypted and protected from public access. The workload role trusts only this immutable GitHub subject:

```text
repo:mk27mk27@196591413/servicedesk-pro@1497563119:ref:refs/heads/main
```

Its audience is `sts.amazonaws.com`. Never store AWS keys, `.tfvars`, backend configuration, state, saved plans or secret-bearing outputs in Git.

## 4. Team Git flow

Each member clones `https://github.com/mk27mk27/servicedesk-pro.git`, updates `develop`, creates the assigned feature branch, edits owned files, runs checks, reviews the staged diff, commits, pushes the branch and opens a pull request into `develop`. Protected `main` receives only reviewed changes. The complete sequence and all member branch names are in [team-workflow.html](members/team-workflow.html); role-specific tasks are under [members/](members/).

Do not use `git add .`, push directly to protected branches, force-push shared branches, or stage generated/private files. Git operations are manual and require repository authorization.

## 5. Monitoring boundaries

The local Grafana/Prometheus/Loki/Tempo/Alloy/Alertmanager stack is optional, loopback-bound by default, and described in [monitoring-guide.md](docs/monitoring-guide.md). Live EC2 metrics/logs, browser traces, webhook notifications and load tests require approved reachable targets and must be verified before reporting them. Do not expose exporter ports publicly or include ticket content in telemetry.

## 6. Safe closeout

Save only sanitized evidence to approved locations. Keep infrastructure within the administrator-approved cost/time window. Destruction requires a separate explicit approval and a reviewed destroy plan; shared IAM OIDC/state resources must not be removed without explicit ownership approval.
