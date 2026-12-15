# Member 2 — Abinaya (JavaScript Developer)

## Duties and files to create/review

- `js/validation.js`: required fields, EMP-#### format, supported category, impact, urgency.
- `js/priority.js`: deterministic matrix and P1/P2/P3/P4 target mapping.
- `js/tickets.js`: unique references, local storage, confirmation, duplicate checks, filter/sort, ticket details.
- `js/storage.js`, `js/lifecycle.js`: persistence/recovery and Open → In Progress → Resolved → Closed.
- `js/app.js`: form orchestration and safe visible runtime failure.
- `tests/priority.spec.js`, ticket, validation, storage and lifecycle specs.

Canonical code stays in root. Each version folder has an executable snapshot copied from canonical source.

## Human-operated collaboration steps

1. `git clone <repository-url>`, open the workspace, and synchronize with the latest approved `develop` branch manually.
2. Create `feature/ticket-workflow` for the integrated v2 change or the approved `hotfix/ticket-submission` for the corrective release.
3. Edit canonical files and add/update tests in VS Code. Run `npm ci`, all `npm run validate:*` checks, then `npm test`.
4. Review behavior with fictional values. Confirm invalid validation is expected—not counted as a valid submission failure. Do not send employee IDs, descriptions, or references to telemetry.
5. Request Kamil's review. Stage only app/test/docs files, commit, push the feature branch, and open a PR to `develop` or the designated hotfix base using GitHub UI. Wait for checks and human approval.

## v2 acceptance

The matrix appears in `js/priority.js`; target hours are P1=1, P2=4, P3=8, P4=24. Active duplicates use case-insensitive employee ID, exact category, and trim/collapse-whitespace/case-folded subject; Open/In Progress block, Resolved/Closed do not. Test all nine matrix combinations, storage reload, migration of v1 tickets, error recovery, and no duplicate bypass.
