# Member 2 — Abinaya, application logic

Own the v1.0.0 form validation, ticket operations, browser-local storage and lifecycle. Use fictional employee IDs and ticket details only. Do not add a backend, send ticket content to telemetry, or add features outside the baseline.

## 1. Clone and branch

```bash
git clone https://github.com/mk27mk27/servicedesk-pro.git
cd servicedesk-pro
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/ticket-workflow
```

For an existing branch, use `git switch feature/ticket-workflow` and `git pull --ff-only origin feature/ticket-workflow` instead of creating it.

## 2. Implement and test

Coordinate DOM IDs and category IDs with Kamil. Own `js/validation.js`, `js/tickets.js`, `js/storage.js`, `js/lifecycle.js`, and `js/app.js` only as agreed. Add or adjust the consolidated test files under `testing/tests/`; do not create additional spec files beyond the three-file suite.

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
```

Verify required-field and supported-value errors, valid ticket creation, persistence after reload, storage recovery, filters, and legal status transitions. Keep the tests aligned with the actual v1.0.0 UI.

## 3. Review, commit, push

```bash
git status --short
git diff --check
git diff -- js testing/tests
git add js/app.js js/validation.js js/tickets.js js/storage.js js/lifecycle.js testing/tests
git diff --cached --check
git diff --cached
git commit -m "feat: implement ticket validation and lifecycle"
git push -u origin feature/ticket-workflow
```

Only stage files you changed and reviewed; never stage `node_modules`, reports, credentials, `.env`, `.tfvars`, Terraform state/plans, or use `git add .`.

## 4. Pull request and handoff

Open a pull request from `feature/ticket-workflow` into `develop`. Summarize changed behavior and test results, request a teammate reviewer, wait for required CI/review, and address feedback on the same branch with new commits and pushes. Share the merged PR and commit SHA with Kamil so UI and app contracts stay aligned.
