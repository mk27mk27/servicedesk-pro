# v2.0.0 Exercise and v2.0.1 Hotfix Guide

The active application source/configuration is the corrected v2.0.1 release. Versioned executable snapshots are under `members/v2.0.0/app` and `members/v2.0.1/app`; source of truth is the root files and snapshots are regenerated only after review. The v2.0.0 source is intentionally defective and is never part of normal packaging or release workflow.

## Team collaboration (manual)

The repository owner/team performs Git operations. From the approved repository URL, each member manually clones, opens the workspace, starts from the latest integrated `develop`, creates the assigned feature/hotfix branch, creates/edits their owned files in VS Code, reviews their change, stages only approved source paths, commits with a meaningful message, pushes the branch, and raises a GitHub PR to the agreed base. Kamil reviews Abinaya; Ishwa reviews Nisha/Mano; Nisha reviews Ishwa. Require green PR checks and human approval. For hotfix, use the reviewed `hotfix/ticket-submission` PR and do not bypass normal release gates. The assistant does not execute Git commands or remote writes.

## CR-001 implementation

- Inputs: validated impact and urgency, each `Low|Medium|High`.
- Matrix (impact row / urgency column): High → P1/P2/P3; Medium → P2/P3/P4; Low → P3/P4/P4.
- Targets: P1 1h, P2 4h, P3 8h, P4 24h, explicitly simulated/not enforced.
- Duplicate key: uppercase employee ID + category + subject normalized by trim, whitespace collapse, and case folding. Reject an existing match in Open or In Progress; allow after Resolved/Closed. No continue-anyway bypass.
- Tests: all nine combinations, target mapping, valid create, duplicate cases, resolution behavior, priority sort/filter, migration, persistence, invalid fields, runtime failure, and responsive workflows.

## Build the isolated v2.0.0 artifact

Only the exercise owner/admin can approve an isolated account/instance/URL and schedule. The local snapshot builder requires an explicit approval argument; it only creates source files and performs no upload/deployment:

```powershell
node scripts/sync-member-release-snapshots.js APPROVED REFRESH
```

The script refuses to overwrite an existing snapshot. It places exercise config only in `members/v2.0.0/app/release-config.json`. For a ZIP artifact, use the reviewed `scripts/build-v2.0.0-exercise.ps1` after confirming the isolated exercise approval. Verify `VERSION=2.0.0`, `exerciseDefect=priority-calculation`, artifact checksum, and destination before use. Do not copy the defective config to root `release-config.json`, normal release bucket, normal GitHub release workflow, or production. The incident verification workflow performs tests only; deployment to an isolated host, if required, is a separate approved administrator operation.

Run the gated browser test against the already deployed isolated host only:

```powershell
$env:BASE_URL = 'https://<approved-isolated-host>'
$env:SERVICEDESK_INCIDENT_EXERCISE = 'APPROVED'
npm.cmd run test:incident-exercise
```

The dedicated workflow additionally requires `APPROVED`, a protected `isolated-incident-exercise` environment, and an administrator-configured `ISOLATED_HOST_SUFFIX`. Its ordinary valid-ticket smoke check is expected to fail on v2.0.0 and preserve evidence. If it unexpectedly passes, it did not reproduce the controlled defect; investigate rather than call the incident verified.

## v2.0.1 corrective release and rollback

Root `VERSION` and `release-config.json` must both say 2.0.1 with empty `exerciseDefect`. Normal packaging/deployment checks reject a mismatch or enabled defect. Apply the hotfix in the reviewed branch, run all HTML/CSS/JS/JSON checks and browser tests, inspect package/manifest/checksum, retain the previous known-good artifact, and obtain protected environment approval. The normal workflow uses OIDC and preconfigured SSM, then runs HTTP and browser business verification and uploads sanitized evidence.

If post-deployment verification fails, hold promotion and use [the v2.0.1 rollback procedure](../members/v2.0.1/hotfix-and-rollback.md). Verify the previous artifact checksum, SSM completion, Nginx activation, HTTP response, and full browser workflow. A page HTTP 200 is not enough. Preserve failed release evidence and record recovery time/approver.

## Incident closure

Record incident ID, severity, times, affected release, impact, exception/trace/log data, HTTP and browser outcomes, actual bounded load metrics, root cause, correction, regression tests, rollback, preventive actions, owners, and closure approval. Distinguish JS business failure from host performance. Use measured values only. Clean up the isolated environment and preserve approved sanitized evidence before cleanup.
