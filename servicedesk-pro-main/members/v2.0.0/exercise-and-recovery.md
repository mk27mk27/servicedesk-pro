# v2.0.0 isolated exercise, evidence, and recovery

## Isolation gates

- Exercise owner and sandbox administrator explicitly approve an isolated account/instance/URL, access, window, and cleanup plan.
- Do not use the normal EC2 URL, production environment, normal release bucket prefix, or routine release workflow. The builder makes a local artifact only; it performs no upload or deploy.
- Keep fictional ticket values only. Telemetry endpoint must be authorized and reachable from the test browser. Disable the exercise after evidence capture.
- Keep normal `VERSION` and `release-config.json` on v2.0.1. The exercise-specific configuration is copied only into `members/v2.0.0/app`.

## Build and verification

1. Run `node scripts/sync-member-release-snapshots.js APPROVED REFRESH` from the repository root to regenerate versioned app snapshots. This copies source only.
2. If a local exercise ZIP is needed, run `scripts/build-v2.0.0-exercise.ps1 -ApprovedExercise APPROVED`. It only packages files and writes a checksum manifest; it does not upload/deploy.
3. Inspect the artifact contents and manifest; verify v2.0.0 and `exerciseDefect: priority-calculation`.
4. Deploy only through the sandbox administrator's approved isolated procedure (never by editing a live host manually).
5. Open the isolated URL. Confirm page/assets may return HTTP 200 while valid ticket submission displays “failed unexpectedly,” no success confirmation is shown, and no ticket is stored.
6. Run the dedicated incident Playwright test with `BASE_URL` and `SERVICEDESK_INCIDENT_EXERCISE=APPROVED`. The normal suite skips this test. The browser test captures failure/exception event payloads; actual remote collector delivery must be independently verified.
7. Record incident ID/severity, UTC start, affected release and instance, users/functional impact, HTTP/browser outcome, trace/log links, alert firing/resolution, sample counts/units/workload, and separate EC2 performance findings.

## Rollback decision

If recovery is required before v2.0.1 is approved, Ishwa uses the reviewed artifact rollback procedure in `members/v2.0.1/hotfix-and-rollback.md` to restore the prior known-good release. Verify checksum, SSM completion, Nginx, HTTP, and full browser workflow. Do not equate HTTP 200 with recovery. Retain the failed v2.0.0 artifact/evidence privately for incident analysis; do not overwrite or delete the only evidence.

## Incident closure

Abinaya supplies root cause and regression tests; Kamil verifies UI/error messaging; Nisha confirms environment/resource state; Ishwa records release/rollback timeline; Mano supplies telemetry and bounded workload measurements. Close only after reviewed v2.0.1 deployment and repeated ticket workflow pass, unexpected exceptions stop, applicable alerts recover, owners approve, and cleanup/evidence retention are documented. Do not invent missing measurements or claim a simulated test was a real AWS incident.
