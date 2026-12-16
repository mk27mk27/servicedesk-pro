# ServiceDesk Pro

ServiceDesk Pro is a browser-local IT support portal. Current corrected application source is **v2.0.1**. It includes the v1 ticket workflow plus CR-001 priority calculation, simulated response targets, priority/status filtering and sorting, duplicate-open-ticket prevention, and regression coverage. Tickets remain in this browser's localStorage; there is no backend or database.

## Versioned member handover and source

- [Members index](members/index.html) links to each member's source handover and the version folders.
- [v2.0.0 isolated exercise pack](members/v2.0.0/README.md) contains a runnable app snapshot, version-specific five-member duties, expected failure test, evidence requirements, and recovery guidance. It is intentionally defective and must only be used in a protected isolated exercise environment.
- [v2.0.1 corrected release pack](members/v2.0.1/README.md) contains corrected runnable source, five-member duties, hotfix and rollback steps.
- Canonical source remains at repository root; the versioned app snapshots under `members/v2.0.0/app` and `members/v2.0.1/app` are generated copies.

## Local run and validation

From the repository root:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
npm.cmd start
```

Open `http://127.0.0.1:4173`. Then run:

```powershell
npm.cmd run validate:html
npm.cmd run validate:css
npm.cmd run validate:js
npm.cmd run validate:json
npm.cmd test
```

Use `npm.cmd` in PowerShell if execution policy blocks `npm.ps1`. The static server is development/test-only; the application is still served as static files.

## Priority rules

| Impact | High urgency | Medium urgency | Low urgency |
|---|---|---|---|
| High | P1 / 1h | P2 / 4h | P3 / 8h |
| Medium | P2 / 4h | P3 / 8h | P4 / 24h |
| Low | P3 / 8h | P4 / 24h | P4 / 24h |

Targets are illustrative, not enforced SLAs. Duplicate prevention applies to same normalized fictional employee ID, category, and subject while an existing ticket is Open or In Progress. There is no bypass.

## Release and incident workflow

- Normal release: `VERSION=2.0.1`, `release-config.json` version matches and `exerciseDefect` is empty. The packaging/deployment scripts reject mismatched or defective normal artifacts.
- v2.0.0 exercise: build only after explicit exercise approval; deploy only to a protected isolated environment through an administrator-approved path. The provided build script does not upload/deploy. The normal release workflow never invokes it.
- v2.0.1 hotfix: reviewed source/tests, protected approval, SSM completion, HTTP and browser ticket workflow verification, sanitized evidence.
- Rollback: use a retained known-good artifact and the reviewed [hotfix/rollback runbook](members/v2.0.1/hotfix-and-rollback.md); verify checksum, SSM, Nginx, HTTP, and browser behavior.

## Team instructions

Role ownership and manual clone → branch → PR steps are under `members/<role>/README.md` and `members/team-workflow.html`. The assistant does not execute Git commands, push to GitHub, create PRs, run Terraform apply/destroy, or deploy AWS resources.

## Monitoring

Mano's end-to-end instructions are in [monitoring-guide.md](docs/monitoring-guide.md). Local Grafana/Prometheus/Loki/Tempo/Alloy/Alertmanager are loopback-bound. Live EC2 metrics/logs, authorized webhook notifications, and remote browser traces require approved targets/connectivity and are not claimed active until verified. k6 requires explicit approval and an approved URL.

## Terraform and AWS

The operator sequence, remote state locking, security checks, approval gates, verification, and cleanup are documented in [terraform-runbook.md](docs/terraform-runbook.md). Local Terraform formatting and backend-disabled validation do not provision resources; AWS plan/apply and deployment require administrator approval.
