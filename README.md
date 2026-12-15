# ServiceDesk Pro

ServiceDesk Pro is a v1.0.0 browser-local IT support ticket portal. It provides a responsive employee support interface, a six-category service catalogue, ticket validation and confirmation, My Tickets filtering, ticket lifecycle transitions, and localStorage persistence.

## Implemented baseline

- FR-01 Home and navigation
- FR-02 Six-category service catalogue
- FR-03 Ticket creation
- FR-04 Accessible validation
- FR-05 Unique confirmation reference
- FR-06 My Tickets filtering
- FR-07 Open to Closed lifecycle
- FR-08 localStorage persistence and corrupt-data recovery
- FR-09 v1.0.0 version display
- FR-10 Responsive layouts

## Local run

```bash
npm ci
npm start
```

Open `http://127.0.0.1:4173`.

Run local validation:

```bash
npm run validate:js
npm run validate:json
npx playwright install chromium
npm test
```

## Project structure

| Path | Owner | Purpose |
|---|---|---|
| `index.html` | Kamil | Application pages and semantic structure |
| `css/` | Kamil | Enterprise and responsive styling |
| `data/categories.json` | Kamil | Six support categories |
| `js/app.js` | Kamil | Initialization, navigation and UI rendering |
| `js/tickets.js` | Abinaya | Ticket operations and confirmation |
| `js/validation.js` | Abinaya | Ticket input validation |
| `js/storage.js` | Abinaya | localStorage reads and writes |
| `js/lifecycle.js` | Abinaya | Status transition rules |
| `js/telemetry.js` | Mano | Optional browser telemetry |
| `tests/` | Abinaya/Kamil | Playwright functional and responsive tests |
| `infra/` | Nisha | Terraform state bootstrap and workload |
| `.github/workflows/` | Ishwa | Validation, infrastructure and release automation |
| `scripts/` | Ishwa | Packaging, deployment, rollback and smoke testing |
| `monitoring/` | Mano | Local observability stack and configuration |
| `docs/` | All | Architecture and operational handover |

## Manual workflow

1. Use feature branches and open reviewed pull requests.
2. Merge approved changes into `develop`, then create a reviewed PR to `main`.
3. Bootstrap the state bucket with `infra/bootstrap` and approved credentials.
4. Initialize the workload backend separately.
5. Run format, validate, plan, and approved apply manually.
6. Configure GitHub Actions variables and have the administrator confirm the existing OIDC deployment role, EC2 instance profile, SSM access, and approved client CIDR.
7. Release on `main` only after review and only when deployment prerequisites are confirmed. The release workflow then deploys automatically; it does not create AWS/IAM resources.

This implementation has not performed Git operations or changed AWS resources. See [the consolidated implementation guide](docs/consolidated-implementation-guide.md) for the adapted Linux flow and [the progress report](docs/project-progress.md) for verified and unresolved status.

## AWS infrastructure

Terraform creates one Linux EC2 instance, a VPC, public subnet, internet gateway, route table, security group, EBS, and exactly three private S3 buckets:

- `servicedesk-tfstate-<suffix>`
- `servicedesk-releases-<suffix>`
- `servicedesk-evidence-<suffix>`

Do not hardcode credentials or specific EC2 public IP addresses.

## Monitoring

Local Grafana, Prometheus, Loki, Tempo, and Blackbox Exporter run through Docker Compose. EC2 monitoring uses Node Exporter and Alloy over approved restricted connectivity. Browser telemetry remains disabled until `servicedesk.telemetry.endpoint` is configured to an authorized collector.

## Known limitations

- AWS identifiers and endpoints are pending.
- Grafana is not populated with real measurements.
- Browser telemetry is disabled until a collector is configured.
- k6 must only run against an approved EC2 endpoint.
- This baseline does not implement priority, urgency, duplicate prevention, v2.0.0, or v2.0.1.
- AWS resource/state status is unresolved after reported teardown attempts; reconcile Terraform state before any apply or destroy.

## Future roadmap

CR-001 is documented only. The future v2.0.0 controlled defect and v2.0.1 hotfix must remain isolated, manually gated, and evidence-driven.
