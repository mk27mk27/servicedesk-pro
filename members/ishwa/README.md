# Member 4 — Ishwa, DevOps

Own pull-request validation and the approved v1.0.0 packaging/release path. GitHub Actions uses short-lived credentials through the Terraform-managed GitHub OIDC role; do not add static AWS keys or run Terraform apply from CI.

## 1. Clone and branch

```bash
git clone https://github.com/mk27mk27/servicedesk-pro.git
cd servicedesk-pro
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/ci-cd
```

## 2. Review and validate

Coordinate changes to `.github/workflows/pr-validation.yml`, `.github/workflows/release.yml`, `scripts/package.sh`, `scripts/deploy.sh`, `scripts/preflight.sh`, `scripts/ssm-wait.sh`, and `scripts/smoke-test.sh`. Preserve the protected `approved-production` environment gate, main-only role trust, SSM deployment and post-deployment checks. Terraform provisioning remains a separate, human-approved workflow.

```bash
cd testing
npm ci
npx playwright install chromium
npm run validate:html
npm run validate:css
npm run validate:js
npm run validate:json
npm test
cd ..
bash -n scripts/package.sh scripts/deploy.sh scripts/preflight.sh scripts/ssm-wait.sh scripts/smoke-test.sh scripts/rollback.sh
bash scripts/package.sh /tmp/servicedesk-release-check
```

Check that the package is version `1.0.0`, contains only the root application source/version, and has a checksum. Do not upload/deploy it to AWS without explicit approval.

## 3. Review, commit, push

```bash
git status --short
git diff --check
git diff -- .github/workflows scripts
git add .github/workflows/pr-validation.yml .github/workflows/release.yml scripts/package.sh scripts/deploy.sh scripts/preflight.sh scripts/ssm-wait.sh scripts/smoke-test.sh scripts/rollback.sh
git diff --cached --check
git diff --cached
git commit -m "ci: validate and package reviewed releases"
git push -u origin feature/ci-cd
```

Remove unchanged paths from the explicit `git add` command. Never use `git add .`; keep artifacts, reports, secrets and environment-specific values out of the commit.

## 4. Pull request and release handoff

Open `feature/ci-cd` → `develop`, summarize checks and approval safeguards, request an independent review, fix feedback, rerun checks, commit and push. A release to `main` requires the team's reviewed PR, green CI, protected environment approval, exact AWS account/role variables, and successful HTTP/browser verification. Report failures as failures; do not claim deployment on a workflow start alone.
