# v2.0.1 member duties and execution flow

## Shared corrected behavior

The P1–P4 calculation is deterministic and throws only for unsupported values, which validation should reject before the calculation. A valid ticket includes urgency, priority, simulated response target, reference, timestamps, status, and history. Active duplicates compare uppercase fictional employee ID, category, and normalized subject. Priority/status filters and sorting are available. Telemetry is optional and cannot break submission.

## Member 1 — Kamil, UI/accessibility

1. Review urgency radio labels, inline errors, priority badge/target, duplicate message, filter/sort controls, and v2.0.1 badge.
2. Verify home/catalogue/form/confirmation/My Tickets/details on 375×667, 768×1024, 1440×900. Run responsive Playwright and manually check keyboard focus, contrast, screen-reader names, and overflow.
3. Fix only canonical `index.html`/`css/` and test files; PR and review are manual.

## Member 2 — Abinaya, logic/hotfix tests

1. Verify all nine matrix pairs and all four targets.
2. Test invalid impact/urgency, valid create, duplicate with case/whitespace normalization, duplicate not blocked after resolved/closed, priority filter, sort, reload, legacy v1 migration, storage failure, and lifecycle history.
3. Verify runtime exception is user-visible and has no success record; add regression tests before release.
4. Review the v2.0.0 root cause and ensure exercise defect is disabled in current `release-config.json`.

## Member 3 — Nisha, environment/inventory

1. Do not repair state by guesswork. Administrator reconciles existing state/resources before plan/apply.
2. Confirm approved EC2, Nginx, SSM Online, role/profile, network CIDRs, and exactly three private encrypted/versioned buckets.
3. Record actual outputs for current v2.0.1 in the inventory. No IAM policy creation, secrets in files, or unapproved cleanup.

## Member 4 — Ishwa, hotfix release

1. Team manually creates the agreed hotfix branch from the latest integrated source, adds only the correction/tests, commits and pushes, then opens a reviewed PR. Never deploy from a working directory or bypass required checks.
2. Require HTML/CSS/JS/JSON validation and all Playwright projects; inspect artifact, SHA-256, manifest, and prior release availability.
3. Promote through the protected normal environment only. SSM activation must report Success; run HTTP and `BASE_URL=<approved-url> npm.cmd run test:deployment`.
4. Preserve pass/fail report, commit SHA, release version, UTC deploy/verification time, and approver in sanitized evidence.

## Member 5 — Mano, recovery/SRE

1. Verify real Prometheus/Blackbox targets, Node Exporter CPU/memory/disk/network, Nginx logs/latency, Tempo traces, Grafana panels, alert receiver, and firing/resolved delivery.
2. Rerun the same bounded approved workload; compare sample count, CPU, HTTP P95/5xx, browser exceptions and valid ticket success by version.
3. Confirm the priority runtime exception disappears on v2.0.1 and applicable alerts return to resolved. Keep infrastructure and browser business metrics distinct.

## Completion gate

All reviewers approve, all regression checks pass, release verification succeeds, no unexpected JS exceptions occur during workflow retest, monitoring comparison uses actual values, rollback path is available, and incident owners approve closure. A local Playwright pass is not equivalent to cloud deployment evidence.
