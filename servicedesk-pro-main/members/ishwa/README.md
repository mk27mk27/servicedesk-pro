# Member 4 — Ishwa (DevOps Engineer)

## Duties and files to create/review

- `.github/workflows/pr-validation.yml`, `release.yml`, `infrastructure.yml`, gated incident exercise workflow.
- `scripts/package.sh`, `deploy.sh`, `ssm-wait.sh`, `smoke-test.sh`, `rollback.sh`.
- `playwright.config.js`, `tests/deployment-smoke.spec.js`, deployment/rollback guides.

## Human-operated clone → branch → PR steps

1. Create/authorize an empty GitHub repository, then manually run `git clone <repository-url>` in a user terminal. Configure branch protection and approved collaborators through GitHub.
2. Manually establish `main` and `develop` according to team policy. Feature owners start from latest `develop`; Ishwa owns the CI/CD feature branch and release PR.
3. Create/edit the listed workflow/scripts in VS Code. Run local validators and Playwright; inspect `git diff --check` and test reports before staging.
4. Manually stage only reviewed paths, commit with a meaningful message, and push the feature branch. Open a PR in GitHub to `develop`; require CI and a different member's review.
5. Keep infrastructure plan/apply separate. Keep ordinary release automation on the corrected release only. The v2.0.0 exercise builder is never called by normal release automation.
6. Configure protected deployment environment and pre-provisioned OIDC role/SSM instance access only from administrator-provided values. No embedded keys, no IAM policy modifications, no direct live edits.
7. Reviewed `develop`→`main` PR only after approval. Release verification includes ZIP/checksum, SSM completion, HTTP and browser ticket workflow, evidence upload, and previous release retention.

All Git actions above are manual instructions for the team. This assistant has not cloned, staged, committed, pushed, or created a remote PR.
