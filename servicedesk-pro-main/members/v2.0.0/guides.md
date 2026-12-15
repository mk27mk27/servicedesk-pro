# v2.0.0 member duties and implementation sequence

## Shared source and requirements

CR-001 adds an impact/urgency matrix, response target display, priority filtering/sorting, and same-browser duplicate-open-ticket prevention. Matrix: High impact (High/Medium/Low urgency → P1/P2/P3); Medium impact → P2/P3/P4; Low impact → P3/P4/P4. Simulated response targets: P1 1h, P2 4h, P3 8h, P4 24h. They are illustrative, not enforced SLAs. No “continue anyway” duplicate bypass.

## Member 1 — Kamil, UI

1. Start from the approved integrated development source and inspect `index.html`, `css/`, `data/categories.json`, and the root member1 handover page.
2. Add urgency radio controls and accessible error placement; priority/response badges; priority/status filter and sort controls; narrow-screen layout.
3. Run HTML/CSS validation and `tests/responsive.spec.js`; review keyboard focus and contrast at 375×667, 768×1024, 1440×900.
4. Raise a reviewed UI PR; Abinaya reviews. Record only actual work/review evidence.

## Member 2 — Abinaya, application logic and tests

1. Integrate `js/priority.js` deterministic matrix; validate both impact and urgency.
2. Add priority and response target to each new ticket. Migrate old v1 tickets by assigning Medium urgency and recalculating deterministic priority.
3. Block same uppercase employee + category + normalized subject when status is Open/In Progress. Resolved/Closed may be resubmitted.
4. Add filter/sort, confirmation/details display, runtime error handling, and tests for matrix, targets, duplicates, valid submission, persistence, lifecycle, filters, and responsive workflows. To refresh the source snapshot, use `node scripts/sync-member-release-snapshots.js APPROVED REFRESH`; build an isolated local exercise artifact only with the guarded PowerShell script.
5. Keep the defect switch off in normal source/config. Build the exercise snapshot only after the exercise approver confirms the isolated target. PR reviewed by Kamil.

## Member 3 — Nisha, cloud

1. Review the existing sandbox/state before making infrastructure changes; reconcile any drift with the administrator.
2. Keep the state bucket bootstrap separate from workload and exactly three private buckets total. Confirm encryption, versioning, public access block, security-group CIDRs, and pre-existing roles.
3. Run Terraform fmt/init/validate/plan in the approved account. Do not apply without a separate human approval. Keep the v2 exercise host isolated from the normal workload and use approved access only.
4. Record actual EC2/bucket IDs in the inventory; do not copy credentials/state into this version folder. PR reviewed by Ishwa.

## Member 4 — Ishwa, release and collaboration

1. Team manually clones the approved repository, creates/updates feature branches from latest integrated develop, adds reviewed source files, commits, pushes the feature branch, opens a PR, and waits for checks/review. Do not use the assistant to run these operations; the repository owner retains Git control.
2. Keep the ordinary release workflow pinned to the corrected source and reject any `exerciseDefect` config.
3. The exercise artifact must be locally built using the gated script and delivered only to an administrator-approved isolated target through the dedicated process; do not wire it into normal release/rollback automation.
4. Record commit/artifact SHA, release ID, deployment time, failed browser verification, and test report only from actual runs. PR reviewed by Nisha.

## Member 5 — Mano, SRE

1. Prepare Grafana, Prometheus, Loki, Tempo, Alloy, Blackbox, and approved collector configuration. Keep all local UI/collector bindings private/loopback until an authorized secure tunnel is established.
2. Verify browser exception and ticket failure traces separately from HTTP probe, 5xx, CPU, and latency. HTTP 200 and normal EC2 CPU can coexist with a broken browser workflow.
3. Measure a separately approved bounded load run; record sample count, units, release, interval, and workload. Stop if costly/unsafe.
4. Provide a real notification route before claiming alerts work; capture firing and resolved notifications. Complete incident details only from observed telemetry. PR reviewed by Ishwa.

## Review/merge and ownership

Use the agreed sequential feature → develop → reviewed release workflow in `members/team-workflow.html`. Every participant reviews another person's change. Git instructions in that guide are human-operated; the assistant does not execute them. The v2.0.0 smoke verification is expected to fail ticket creation and must remain a failed verification record; it is not evidence that recovery passed.
