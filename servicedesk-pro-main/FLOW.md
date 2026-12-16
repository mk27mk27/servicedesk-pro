# ServiceDesk Pro — Architecture, Implementation and Operations Flow

**Project category:** IT Support Ticket Management & Service Reliability  
**Release state:** v2.0.1 corrected source in the root; v2.0.0 is a gated isolated exercise snapshot only.  
**Document status:** Source and local tests are being validated; AWS deployment/live telemetry remain unverified until performed by authorized operators.

## 1. Project Overview

ServiceDesk Pro is a browser-based employee self-service portal for a mid-sized organization. Fictional employees can report IT issues, request assistance, and track their own support tickets. It replaces an inconsistent demonstration of support intake with a repeatable, testable workflow and a documented path to deployment and service-reliability evidence.

### Objectives and scope

- Deliver an accessible, responsive home page, service catalogue, ticket form, confirmation, and ticket tracking flow.
- Validate fictional employee IDs, category, impact, urgency, and required fields; generate unique references; calculate priority/response targets; prevent active duplicates; persist tickets in browser storage; and enforce legal lifecycle transitions.
- Establish automated browser tests, reviewed GitHub collaboration, Terraform preparation, an Nginx/EC2 deployment path, and a local observability stack.
- Keep application behavior static and browser-local: no backend, database, employee directory, or real ITSM integration.
- Keep AWS, release deployment, and monitoring configuration gated on approved sandbox access, credentials/roles, endpoints, and human approval.

Intended users are fictional employees and the five project participants. Ticket data and statistics belong to one browser profile and are not shared across devices or people. Status indicators are simulated ticket workflow states, not service health. No real employee, confidential, or production ticket data may be entered. The demo does not enforce an SLA.

### Release versions and boundaries

- **v1.0.0:** baseline ticket flow remains available in the prior source history/member handover material.
- **v2.0.0:** CR-001 feature release configuration with an intentionally triggered priority-calculation failure for the exercise only. It must be separately authorized, generated into `members/v2.0.0/app`, and deployed only to an isolated exercise target by an administrator. The normal workflow rejects an enabled exercise defect.
- **v2.0.1:** current corrected application source. `VERSION` and `release-config.json` must agree and the normal config must have an empty `exerciseDefect`.

Priority matrix: High impact => P1/P2/P3 by High/Medium/Low urgency; Medium => P2/P3/P4; Low => P3/P4/P4. Simulated targets are P1 1h, P2 4h, P3 8h, P4 24h—not an enforced SLA. Same-browser duplicate protection blocks same uppercase employee ID/category/normalized subject only for Open or In Progress tickets.

### Supplied guide applicability

The supplied SmartCart DOCX is a different commerce project and specifies Windows EC2/IIS, products, cart, and checkout. Those product and infrastructure instructions conflict with this ServiceDesk case study and are not copied. Its phased implementation/checkpoint approach is used only as a planning pattern. The controlling requirements here are ServiceDesk Pro, Linux EC2, Nginx, localStorage tickets, and exactly three private S3 buckets.

## 2. Architecture

### Component responsibilities

- **HTML5:** semantic page sections, accessible labels, navigation, ticket form, filters, and status controls.
- **CSS3:** visual system and responsive layouts for mobile, tablet, and desktop.
- **Vanilla JavaScript:** navigation, input validation, deterministic priority calculation, duplicate prevention, ticket operations, filtering/sorting, persistence, confirmation, and optional browser trace telemetry.
- **Static JSON:** fixed service catalogue; it is not an employee or ticket database.
- **Browser localStorage:** ticket records/history and displayed release version, scoped to the current browser origin.
- **Playwright:** Chromium-based functional, responsive, persistence, lifecycle, and smoke checks.
- **GitHub / pull requests:** human-reviewed team collaboration. All Git operations are manual and remain under project-owner control.
- **GitHub Actions:** PR validation and separately reviewed release/infrastructure workflows. Workflow files alone do not mean AWS prerequisites or deployment have been configured.
- **Terraform:** separate state bootstrap and workload definitions. Bootstrap creates the state bucket; workload creates EC2/network and the other two buckets, yielding exactly three buckets total.
- **AWS VPC/subnet/Internet Gateway/route table/security group:** approved network boundary and controlled public HTTP access to the Nginx website. Exporter/collector ports must not be made public.
- **Linux EC2/EBS/Nginx:** small approved host, persistent block storage, and static application delivery from a versioned release directory.
- **Three private S3 buckets:** versioned Terraform state, release packages/manifests/checksums, and sanitized evidence. Encryption and public-access blocks are required.
- **Docker Compose:** runs the local monitoring services. Bind their UI/collector ports to loopback unless the operator deliberately configures an approved secure tunnel.
- **Prometheus:** scrapes configured infrastructure/exporter metrics and Blackbox probe results; it does not collect business metrics from the website itself.
- **Node Exporter:** host CPU, memory, disk, and network metrics from EC2, reachable only through an approved restricted path.
- **Blackbox Exporter:** HTTP availability and probe duration for the approved website URL.
- **Nginx logs / Alloy / Loki:** Nginx access and error logs are collected/forwarded through an authorized connection. Request-time logging must be enabled for useful latency queries.
- **Tempo:** receives OTLP/HTTP JSON spans from the browser through Alloy when an authorized reachable endpoint and CORS policy are configured. The minimal exporter emits trace spans, not Prometheus business counters; verify actual ingestion before claiming telemetry is live.
- **Grafana:** queries Prometheus, Loki, and Tempo data sources and renders dashboards/alerts. Grafana does not directly collect metrics from the browser application.
- **Alertmanager:** routes Prometheus rule notifications to an approved HTTPS webhook rendered into ignored local configuration. Configure and test firing/resolved delivery; the example endpoint is only a placeholder.
- **k6:** explicitly approved low bounded HTTP workload against the approved EC2 URL; it is separate from JavaScript defect exercises.

### Architecture diagram

```mermaid
flowchart LR
  subgraph Browser["1. Browser application"]
    UI["HTML + CSS + vanilla JS"]
    CAT["Static categories JSON"]
    LS["localStorage: tickets, history, release"]
    BE["Optional browser telemetry"]
    UI --> CAT
    UI <--> LS
    UI --> BE
  end

  subgraph AWS["2. Approved AWS infrastructure"]
    NET["VPC / subnet / IGW / route table"] --> SG["Security group"] --> EC2["Linux EC2 + EBS"]
    EC2 --> NGINX["Nginx + versioned release directory"]
    EC2 --> NE["Node Exporter"]
    EC2 --> ALLOY["Alloy: Nginx logs"]
    STATE["Private versioned state bucket"]
    RELEASE["Private versioned releases bucket"]
    EVIDENCE["Private versioned evidence bucket"]
  end

  subgraph CICD["3. GitHub CI/CD (review-gated)"]
    PR["Pull request validation"] --> MAIN["Reviewed main release"] --> PKG["Tests + ZIP + SHA-256 + manifest"]
    PKG --> S3UP["S3 release upload"] --> SSM["Approved Systems Manager deployment"]
    SSM --> EC2
    PKG --> EVIDENCE
    TF["Separately reviewed Terraform plan/apply"] --> NET
    TF --> STATE
    TF --> RELEASE
    TF --> EVIDENCE
  end

  subgraph SECURE["5. Approved restricted telemetry paths"]
    TUNNEL["VPN / SSM / authorized collector or tunnel"]
  end

  subgraph MON["4. Local monitoring environment"]
    BB["Blackbox Exporter"] --> PROM["Prometheus"]
    PROM --> GRAF["Grafana"]
    LOKI["Loki"] --> GRAF
    TEMPO["Tempo"] --> GRAF
  end

  UI -->|"HTTP page/assets"| NGINX
  BB -->|"HTTP probe"| NGINX
  NE -->|"restricted scrape"| TUNNEL --> PROM
  ALLOY -->|"restricted log forwarding"| TUNNEL --> LOKI
  BE -->|"only if compatible endpoint is authorized"| TUNNEL --> TEMPO
  MAIN --> PR
```

## 3. Complete Folder and File Inventory

`venv/`, `node_modules/`, exercise build output, rendered monitoring configs, local logs, test reports, secrets, Terraform state, and `.env` files are excluded from delivery. The table records current implementation. “Pending external” means source exists but requires approved config or verification not present in this workspace.

| Path | Owner | Purpose, inputs/outputs, dependencies and integration | Validation / status |
|---|---|---|---|
| `index.html` | Kamil | Semantic app shell, views, form, filters, controls; loads CSS, JSON via `app.js`, and JavaScript modules. | Playwright and browser accessibility checks; implemented. |
| `css/style.css` | Kamil | Desktop/base visual styles; consumed by `index.html`. | CSS validation and visual review; implemented. |
| `css/responsive.css` | Kamil | Mobile/tablet layout and overflow handling; complements base CSS. | 375×667, 768×1024, 1440×900 browser checks; implemented and verified locally. |
| `data/categories.json` | Kamil | Six static support categories consumed by `app.js` and validation. | JSON parse and catalogue count; implemented. |
| `js/app.js` | Kamil | Startup, version loading, navigation, category rendering, form handling and page rendering; integrates all modules. | JavaScript syntax, browser smoke and functional tests; implemented. |
| `js/validation.js` | Abinaya | Employee/category/subject/description/impact/urgency validation and accessible errors; input from form and category JSON. | Invalid/valid form tests; implemented. |
| `js/priority.js` | Abinaya | Deterministic impact/urgency matrix, response target mapping, and isolated exercise defect gate. | Nine matrix pairs and target tests; implemented. |
| `js/tickets.js` | Abinaya | References, priority/target, normalized duplicate prevention, filtering/sorting, confirmation/details, and transitions. | Ticket/priority/lifecycle tests; implemented. |
| `js/storage.js` | Abinaya | Canonical ticket and release localStorage keys; embeds status history in ticket records; handles malformed/unavailable storage. | Persistence and corrupt-data regression tests; implemented. |
| `js/lifecycle.js` | Abinaya | Allowed Open → In Progress → Resolved → Closed transitions and history timestamps. | Lifecycle regression tests; implemented. |
| `js/telemetry.js` | Mano | Optional no-throw OTLP/HTTP JSON browser spans; only safe event attributes and release, never ticket PII. | OTLP payload/privacy test; authorized collector ingestion pending. |
| `VERSION`, `release-config.json` | Ishwa | Normal release identity and exercise flag; must agree, with defect flag empty for normal release. | Validation and normal package guard; v2.0.1. |
| `release-config.v2.0.0-exercise.example.json` | Abinaya/Ishwa | Exercise-only v2.0.0 config; enables the priority runtime exception in isolated snapshot only. | Manual approved exercise; never use in normal release. |
| `package.json` | Abinaya/Ishwa | Playwright, HTML/CSS validators, and local validation/test scripts; no application runtime dependency. | `npm ci` and all validation scripts; implemented. |
| `package-lock.json` | Abinaya/Ishwa | Reproducible Node development/test dependency resolution. | `npm ci`; implemented. |
| `.htmlvalidate.json` | Kamil | Recommended HTML semantics/accessibility validation rules. | `npm run validate:html`; implemented. |
| `.stylelintrc.json` | Kamil | CSS syntax/property/color validation rules. | `npm run validate:css`; implemented. |
| `playwright.config.js` | Abinaya | Chromium project configurations, Node static test server, reporters and viewport matrix. | `npm test`; implemented and passed locally. |
| `tests/home.spec.js` | Kamil | Home, navigation, version and six-category checks. | Playwright; implemented. |
| `tests/ticket.spec.js` | Abinaya | Ticket creation, confirmation, persistence, filters, empty results. | Playwright; implemented. |
| `tests/validation.spec.js` | Abinaya | Invalid form messages and accessible validation behavior. | Playwright; implemented. |
| `tests/lifecycle.spec.js` | Abinaya | Forward-only lifecycle and final Closed state. | Playwright; implemented. |
| `tests/smoke.spec.js` | Abinaya/Ishwa | HTTP page/assets and absence of unexpected browser page errors. | Playwright; implemented. |
| `tests/responsive.spec.js` | Kamil/Abinaya | Runs navigation, catalogue, create/confirmation, filters, and status controls while checking horizontal overflow. | Playwright on all three viewports; implemented. |
| `tests/storage.spec.js` | Abinaya | Canonical key names, embedded history, release storage and corrupt-data recovery. | Playwright; implemented. |
| `tests/priority.spec.js` | Abinaya | Matrix, target, ticket priority, duplicate prevention, priority filter and sorting. | Playwright; implemented. |
| `tests/telemetry.spec.js` | Mano | OTLP span structure, release identity, and no employee/description values. | Playwright; implemented. |
| `tests/deployment-smoke.spec.js` | Ishwa | Browser-level valid ticket check against local or approved external base URL. | `npm run test:deployment`; implemented. |
| `tests/incident-exercise.spec.js` | Abinaya/Mano | Gated expected v2.0.0 runtime failure and telemetry assertion. | Run only with explicit isolated exercise approval. |
| `.gitignore` | Ishwa | Excludes dependencies, local venv, generated reports, secrets and Terraform artifacts. | Review ignore patterns before manual source-control use; implemented. |
| `README.md` | Ishwa | Quick start, current status, prerequisites, project map and operational caveats. | Cross-check against this guide; implemented. |
| `members/index.html`, `members/member*.html`, `members/team-workflow.html` | All | Standalone member source handovers, workflow, and code listing pages. | Open in browser; v1 history and team flow. |
| `members/<role>/README.md` | Each owner | Current duties and human-operated clone/branch/commit/push/PR steps. | Review against assigned files. |
| `docs/terraform-runbook.md` | Nisha | Exact Terraform bootstrap, S3 backend lockfile, plan approval, verification, handoff, and cleanup procedure. | Human-operated; never apply without approved plan. |
| `members/v2.0.0/` | All | Isolated exercise source snapshot, release-specific guides and recovery steps. | Refresh with `node scripts/sync-member-release-snapshots.js APPROVED REFRESH`; never use normal deployment. |
| `members/v2.0.1/` | All | Corrected release source snapshot, member guide, hotfix and rollback runbook. | Refresh from root source after approved changes; local tests. |
| `reqirumet.md` | All | Supplied case-study requirements retained as reference. | Requirements review; reference input. |
| `FLOW.md` | All | Source of truth for architecture, ownership, implementation, testing and operations. | Review at every change; this file. |
| `.github/workflows/pr-validation.yml` | Ishwa | PR validation, JS/JSON checks and Playwright. | YAML review and GitHub Actions only after manual repository setup; prepared. |
| `.github/workflows/release.yml` | Ishwa | v2.0.1 packaging, OIDC/SSM deployment, HTTP/browser smoke and evidence. | Requires protected approved role/environment, vars, EC2 and buckets; pending external. |
| `.github/workflows/infrastructure.yml` | Nisha/Ishwa | Terraform formatting and backend-disabled validation only; no AWS plan/apply credentials. | Local configuration validation; real plans remain operator-reviewed. |
| `.github/workflows/incident-exercise.yml` | Ishwa/Mano | Manual, suffix-validated isolated URL exercise; captures expected failure, no deploy. | Requires protected isolated environment and prior approved isolated deployment. |
| `infra/bootstrap/main.tf` | Nisha | Creates the private, encrypted, versioned Terraform state bucket. | Terraform 1.10+ fmt/init/validate pass locally; AWS plan pending approved account. |
| `infra/bootstrap/variables.tf` | Nisha | Region/account/bucket-suffix inputs and validation. | Terraform validate; prepared. |
| `infra/bootstrap/outputs.tf` | Nisha | Bootstrap bucket outputs for later backend setup. | Terraform validate; prepared. |
| `infra/bootstrap/terraform.tfvars.example` | Nisha | Non-secret bootstrap input template. | Copy/replace values locally; no secrets committed. |
| `infra/bootstrap/.terraform.lock.hcl` | Nisha | Provider dependency lock for bootstrap. | Terraform init; prepared. |
| `infra/workload/backend.tf` | Nisha | Remote S3 backend with native `.tflock` locking after bootstrap exists. | Backend initialization requires the approved bucket and role access. |
| `infra/workload/providers.tf` | Nisha | AWS provider and allowed account/region configuration. | Terraform init/validate; prepared. |
| `infra/workload/main.tf` | Nisha | Workload module/root composition. | Terraform validate/plan; prepared. |
| `infra/workload/variables.tf` | Nisha | Approved workload inputs including an existing EC2 instance profile, account and naming suffix. | Terraform validate; prepared. |
| `infra/workload/network.tf` | Nisha | VPC, subnet, Internet Gateway, route table and association. | Terraform validate/plan; prepared. |
| `infra/workload/security.tf` | Nisha | EC2 security group; keep exporter/collector ports private. | Security review and plan; prepared. |
| `infra/workload/ec2.tf` | Nisha | Small approved Linux EC2, EBS, user data, and administrator-provisioned SSM/S3 instance profile. | Terraform validate; plan and post-apply checks pending external. |
| `infra/workload/s3.tf` | Nisha | Versioned/encrypted/private releases and evidence buckets; state bucket is in bootstrap, total exactly three. | Terraform plan and S3 privacy verification; pending external. |
| `infra/workload/outputs.tf` | Nisha | Website, instance and bucket outputs; no secrets. | Terraform output review; pending external. |
| `infra/workload/user-data.sh` | Nisha | Installs/starts Nginx and configures static release root on Linux. | Shell review and EC2/Nginx verification; prepared. |
| `infra/workload/terraform.tfvars.example` | Nisha | Non-secret workload inputs; never put credentials here. | Terraform validate/plan; prepared. |
| `infra/workload/.terraform.lock.hcl` | Nisha | AWS provider lock for workload. | Terraform init; prepared. |
| `scripts/package.sh` | Ishwa | Creates versioned ZIP, SHA-256, and release package contents. | Run locally and inspect output; implemented, execution pending. |
| `scripts/sync-member-release-snapshots.js` | Ishwa | Copies root app into versioned member app folders and sets release configs. | Requires explicit `APPROVED`; local file generation only. |
| `scripts/build-v2.0.0-exercise.ps1` | Ishwa | Creates local defective exercise ZIP and manifest; no upload/deploy. | Exercise approval required; local build only. |
| `scripts/static-server.js` | Abinaya/Ishwa | Node development/test-only static file server bound to loopback; serves project files and does not process/store tickets. | Playwright and HTTP smoke checks; implemented. |
| `scripts/preflight.sh`, `scripts/ssm-wait.sh` | Ishwa | Verify account/EC2/SSM and poll deployment completion. | Approved CLI credentials required; no run here. |
| `scripts/deploy.sh` | Ishwa | Uploads package and requests deployment through Systems Manager. | Dry-run/review command and approved SSM test required; pending external. |
| `scripts/rollback.sh` | Ishwa | Fetches retained ZIP, verifies SHA-256, activates via SSM, verifies HTTP; refuses defective v2.0.0. | Test only in approved environment; pending external. |
| `scripts/smoke-test.sh` | Ishwa | Checks deployed website and expected HTTP response. | Run against approved URL; pending external. |
| `scripts/configure-monitoring.sh` | Mano | Prepares monitoring config from approved local values. | Shell/YAML validation; pending external. |
| `monitoring/docker-compose.yml` | Mano | Loopback-bound Grafana, Prometheus, Loki, Tempo, Blackbox, Alloy, Alertmanager; creds local `.env`. | Compose config/start only after local secret setup; pending execution. |
| `monitoring/.env.example` | Mano | Placeholder local Grafana/target/collector settings. Copy to ignored `.env`; never commit real secrets. | Review placeholders and local connectivity; template only. |
| `monitoring/prometheus/prometheus.yml.template` | Mano | Prometheus scrape and probe template for approved targets. | Render, YAML validation, target health; pending endpoint. |
| `monitoring/prometheus/alert-rules.yml` | Mano | Availability and reliability alert rule definitions. | Prometheus rule validation and firing/resolution exercise; pending metrics. |
| `monitoring/alertmanager.yml.template` | Mano | HTTPS webhook template rendered locally from secret env; generated config is ignored. | Real receiver and firing/resolved test pending. |
| `monitoring/loki/loki-config.yml` | Mano | Local Loki ingestion/storage config. | Container health and query test; prepared. |
| `monitoring/alloy/config.alloy` | Mano | Alloy log collection/forwarding configuration. | Alloy config validation and authorized connection; pending. |
| `monitoring/tempo/tempo-config.yml` | Mano | Local Tempo receiver/storage/query config. | Tempo health and trace ingestion; pending compatible browser SDK/collector. |
| `monitoring/grafana/provisioning/datasources.yml` | Mano | Grafana Prometheus/Loki/Tempo data-source provisioning. | Grafana provisioning health; prepared. |
| `monitoring/grafana/provisioning/alerting.yml` | Mano | Grafana alert/contact-point configuration template. | Add/test authorized notification receiver before claiming alerts work. |
| `monitoring/grafana/dashboards/servicedesk.json` | Mano | PromQL/Loki/Tempo dashboard queries for host/probe/log/trace signals. | JSON parsed; data requires approved live targets. |
| `monitoring/k6/load-test.js` | Mano | Bounded website load test; target must be an approved EC2 URL. | Run only with explicit approval and safe limits; pending external. |
| `docs/architecture.md` | All | Architecture and data boundaries. | Review against deployed design; documentation. |
| `docs/change-request.md` | Abinaya | CR-001 implementation matrix, acceptance tests, and exercise boundary. | Review against `js/priority.js` and tests. |
| `docs/release-exercises.md` | All | Versioned exercise, member duties, approval, failure evidence, hotfix, and rollback instructions. | Manual operational review. |
| `docs/configuration-inventory.md` | Nisha/Mano | Inventory template for EC2, buckets, network, release, and monitoring. | Fill with actual outputs after approved deployment. |
| `docs/deployment-guide.md` | Ishwa | Manual release prerequisites and deployment steps. | Review with current workflow scripts and authorized account. |
| `docs/incident-report.md` | Mano | Incident evidence template, not a completed incident report. | Fill only from measured isolated exercise evidence. |
| `docs/monitoring-guide.md` | Mano | Local Docker, OTLP, Alertmanager, secure connectivity and evidence runbook. | Live endpoints remain pending. |
| `docs/rollback-guide.md` | Ishwa | Previous-artifact recovery procedure. | Validate in approved environment before relying on it. |
| `docs/team-contributions.md` | All | Contribution/review evidence template. | Each participant records actual work; not fabricated. |

## 4. Team Responsibilities

| Member | Name | Role |
|---|---|---|
| Member 1 | Kamil | UI Developer |
| Member 2 | Abinaya | JavaScript Developer |
| Member 3 | Nisha | Cloud Engineer |
| Member 4 | Ishwa | DevOps Engineer |
| Member 5 | Mano | SRE Engineer |

- **Kamil:** home page, service catalogue, responsive layout, accessibility, and UI integration.
- **Abinaya:** ticket creation, validation, lifecycle, localStorage, priority logic, duplicate prevention, browser tests, and hotfix ownership.
- **Nisha:** Terraform, AWS networking, Linux EC2/Nginx preparation, exactly three buckets, state bootstrap, outputs, and cleanup.
- **Ishwa:** repository/branch workflow, PRs, GitHub Actions, packaging, S3 artifact upload, EC2 deployment, smoke tests, rollback.
- **Mano:** browser telemetry, Prometheus, Grafana, Loki, Tempo, Alloy, alerts, k6, incident investigation/reporting.

Every participant must make meaningful reviewed contributions and participate in recovery exercises. Do not invent commit, review, or deployment evidence.

## 5. Project Creation Sequence and Checkpoints

The required order is preserved below. Existing files are present in this workspace; “present” does not mean externally deployed or independently verified. Do not skip unverified checkpoints.

1. Inspect supplied project requirements — complete.
2. Inspect existing project files — complete; this workspace already contains a baseline project.
3. Identify missing dependencies — Playwright, html-validate, and stylelint are declared and locked; v2 source/test code is present.
4. Create `FLOW.md` — complete and maintained here.
5. Create the master folder structure — present; exclude the local `venv/` from source control.
6. Prepare repository initialization files — files are prepared; Git initialization is manual and prohibited for the assistant.
7. Implement the HTML interface — present.
8. Implement CSS styling — present.
9. Implement responsive layouts — present; viewport execution must be verified.
10. Implement service catalogue JSON — six categories present.
11. Implement ticket form UI — present.
12. Implement ticket validation — present.
13. Implement ticket creation — present.
14. Implement unique ticket references — present.
15. Implement localStorage persistence — canonical keys and corrupt-data recovery covered by tests.
16. Implement My Tickets — present.
17. Implement filtering — category, status, reference, priority, and sorting present.
18. Implement ticket lifecycle — forward transitions present.
19. Implement ticket confirmation — details/time/status/reference present.
20. Implement version display — `VERSION` plus matching release config, and stored locally.
21. Configure Playwright tests — present for desktop/tablet/mobile projects, including a no-overflow workflow test.
22. Validate the frontend — `npm test` passes 48 tests with 3 isolated-exercise tests skipped; HTML, CSS, JavaScript, and JSON checks pass.
23. Prepare Terraform state bootstrap — prepared; Terraform formatting and backend-disabled validation pass locally; approved account access is still required for a real plan.
24. Prepare AWS networking — prepared and locally validated; plan/apply requires human approval.
25. Prepare Linux EC2 configuration — Nginx/user data prepared; not deployed.
26. Prepare releases/evidence buckets — workload prepared; state bucket bootstrap is separate; total is exactly three.
27. Prepare Nginx configuration — prepared in EC2 user data.
28. Prepare GitHub Actions PR validation — prepared; no run until the owner uses GitHub.
29. Prepare release packaging — script and workflow prepared.
30. Prepare EC2 deployment scripts — Systems Manager path prepared; role/instance configuration pending.
31. Prepare rollback scripts — prepared; not exercised against live EC2.
32. Prepare local monitoring Docker configuration — prepared; local credentials/endpoints required.
33. Prepare Prometheus and exporters — templates/alerts prepared; no real targets asserted.
34. Prepare Loki and Alloy — configuration prepared; restricted log path pending.
35. Prepare Tempo and Alloy OTLP receiver — local config prepared; authorized reachable trace ingestion pending.
36. Implement browser telemetry — opt-in OTLP/HTTP JSON spans present; real collector remains unverified.
37. Prepare Grafana dashboard — Prometheus/Loki/Tempo queries present; actual data pending.
38. Prepare Prometheus/Alertmanager rules — host/probe/webhook config present; real receiver and firing/resolved evidence pending.
39. Prepare k6 load testing — script present; run only with authorization and safe limits.
40. Complete technical documentation — docs and this guide present; measured values must be filled only after execution.
41. Validate locally — Terraform fmt, backend-disabled init, and validate pass for bootstrap/workload; no AWS plan or apply was run.
42. Record deployment prerequisites — listed in README, deployment, inventory, and monitoring guides; actual account values pending.
43. Prepare release review — v2.0.1 is the corrected source; do not claim deployment/monitoring complete without authorized evidence.
44. Implement CR-001 — urgency, priority matrix, response target display, filter/sort, and active duplicate prevention.
45. Add controlled exercise-only defect gate — keep it out of normal release config/package; build only after explicit isolation approval.
46. Prepare v2.0.1 hotfix source snapshot and five-member guides under `members/v2.0.1/`.
47. Prepare v2.0.0 isolated source snapshot and five-member exercise/recovery guides under `members/v2.0.0/`.
48. Add browser test for expected isolated v2.0.0 failure and normal v2.0.1 deployment smoke.
49. Add reviewed SSM deployment completion wait, artifact checksum validation, and safe rollback procedure.
50. Add Mano's OTLP/Alloy traces, Nginx JSON log queries, Prometheus host/probe alerts, and Alertmanager webhook template.
51. Create/refresh member source snapshots locally with `node scripts/sync-member-release-snapshots.js APPROVED REFRESH`; no upload, Git action, AWS deployment, or Terraform apply is part of snapshot generation.

## 6. Application Execution and Data Flow

1. Browser loads `index.html`, CSS, JavaScript modules, and `VERSION`.
2. `app.js` fetches `VERSION`, release config, and `data/categories.json`; it applies the release exercise flag only from the release config and stores the displayed semantic version.
3. `ServiceDeskStorage.readTickets()` reads `servicedesk_tickets_v1`. Corrupt JSON or invalid records are removed gracefully; storage denial returns an empty in-memory view.
4. Employee enters fictional employee ID, category, subject, description, impact, and urgency.
5. `ServiceDeskValidation` rejects invalid required values. `ServiceDeskPriority` deterministically maps impact/urgency to priority/target. In the isolated v2.0.0 exercise only, the enabled priority defect throws before persistence.
6. `ServiceDeskTickets` blocks an active normalized duplicate, otherwise generates a reference and Open record with priority, response target, timestamps, and history.
7. Storage failure/runtime exceptions do not show a success confirmation; valid success displays reference, details, priority, target and Open status.
8. My Tickets filters category/status/reference/priority and sorts date/priority/status. Status controls call lifecycle rules (Open → In Progress → Resolved → Closed).
9. Each accepted transition adds a timestamped history item and updates the same ticket array in localStorage. History is embedded in ticket records; no duplicate history key is written.
10. Refresh reloads tickets from localStorage and migrates older records. Release display is written to `servicedesk_release_version`.

Storage keys: `servicedesk_tickets_v1`, `servicedesk_release_version`. Ticket history remains embedded in each ticket. Keep any telemetry endpoint setting separate and optional; it is not ticket data.

## 7. Git Collaboration Workflow (Manual Only)

No Git commands or remote actions are performed by the assistant. The project owner and team execute all repository operations manually. Intended order:

1. Ishwa creates `main` and `develop` in the approved repository.
2. Kamil creates `feature/service-catalogue`, implements UI, and raises a PR to `develop`.
3. Abinaya reviews; approved UI changes merge to `develop`.
4. Abinaya starts from latest integrated `develop`, creates `feature/ticket-workflow`, and implements ticket logic/tests.
5. Kamil reviews; approved changes merge to `develop`.
6. Nisha starts from latest `develop`, creates `feature/infrastructure`, and prepares Terraform.
7. Ishwa reviews; approved infrastructure changes merge to `develop`.
8. Ishwa starts from latest `develop`, creates the CI/CD feature branch, and prepares automation.
9. Nisha reviews; approved automation merges to `develop`.
10. Mano starts from latest `develop`, creates `feature/observability`, and prepares telemetry/monitoring.
11. Ishwa reviews; approved monitoring changes merge to `develop`.
12. Ishwa prepares a reviewed `develop` to `main` release PR; approved release source is merged by the team.
13. GitHub Actions may then run under the repository's configured policies; Mano verifies baseline telemetry and documents real results.

Resolve at least one deliberate merge conflict in a reviewed feature branch; record the actual resolution. Never fabricate PRs, conflict evidence, or individual contribution evidence. Branch names and sequence above are documentation, not commands for the assistant to execute.

## 8. CI/CD and Release Flow

### PR validation

The PR workflow installs locked Node dependencies, performs HTML/CSS/JavaScript/JSON validation, installs Chromium, and runs the normal Playwright suite. The v2.0.0 exercise test is skipped unless explicitly enabled. Human review remains mandatory. Syntax success is not a substitute for workflow tests.

### Reviewed release path

1. Owner configures protected environment approval, approved AWS role trust, repository variables, bucket names, region, EC2 instance ID, and website URL. Never embed AWS keys.
2. Release workflow runs only for the reviewed main release or an explicitly approved manual dispatch.
3. Tests run before packaging. The release script creates a versioned ZIP, SHA-256 checksum, and manifest with commit/release metadata.
4. The package script includes matching `VERSION` and `release-config.json`, validates that normal packages have no defect flag, and creates a SHA-256 manifest. The deployment script uploads the versioned artifact/checksum to the private releases bucket.
5. Deployment uses preconfigured AWS Systems Manager; no SSH/SCP assumption. EC2 unpacks into a versioned release folder and switches Nginx's current release only after configuration validation.
6. HTTP and browser smoke checks verify page/assets and core ticket workflow. HTTP 200 alone does not prove browser ticket creation works.
7. Sanitized reports and final verification evidence are sent to the private evidence bucket. Do not upload secrets, localStorage exports, real employee details, or raw sensitive logs.
8. Retain the prior release. Use checksum-verified approved rollback if verification fails; rerun HTTP and browser checks after recovery.

Workflow source being present does not prove external AWS operations succeeded. Protect the environment, configure role/instance access through administrators, and verify run outputs.

## 9. AWS Infrastructure Workflow

1. Follow [docs/terraform-runbook.md](docs/terraform-runbook.md) from prerequisite review through cleanup.
2. Confirm approved sandbox/account/region and pre-provisioned roles. Do not create or modify IAM policies.
3. Bootstrap the state bucket first with versioning, encryption, and public access blocked. Keep bootstrap state private.
4. Configure the workload S3 backend only after the bucket exists. Native S3 lockfiles (`use_lockfile = true`) require Terraform 1.10+ and approved lock-object permissions.
5. Attach the administrator-provisioned EC2 instance profile for SSM and private S3 access; Terraform must not create/modify IAM.
6. Review a saved workload plan and cost/security impact. The CI workflow only formats and validates configuration; it does not make an unauthenticated AWS plan.
7. Obtain explicit human approval before applying that exact saved plan. This assistant does not provision/destroy resources.
8. Workload creates the network, EC2/EBS, releases bucket, evidence bucket. Together with bootstrap, exactly three buckets exist: state, releases, evidence.
9. Verify outputs, SSM status, Nginx, bucket controls, and security-group scope. Update inventory with approved sanitized values.
10. Preserve approved evidence, remove workload resources first, and remove the state bucket last only if explicitly authorized.

## 10. Monitoring and Reliability

### Signals and interpretation

- **Infrastructure:** Node Exporter CPU, memory, disk, and network describe EC2 host health.
- **Availability:** Blackbox success and duration probe the public site; lab goal ≥95%; alert after two consecutive failures.
- **HTTP:** Nginx access/error logs sent through Alloy to Loki; request rate, 4xx/5xx, and P95 latency require request-time logging and a functioning log pipeline. Lab targets: 5xx below 1%, P95 below 500 ms.
- **Browser/business:** page load, JavaScript exceptions, and valid ticket outcome spans describe client behavior. Valid success ratio is successful valid submissions divided by all valid attempts; expected validation rejections are excluded. Lab alert threshold: >5% failures with at least 20 attempts in 5 minutes. Current event spans are not Prometheus counters by themselves.
- **Traces:** browser OTLP/HTTP JSON spans flow through Alloy to Tempo only when the endpoint is reachable, TLS/auth/CORS are approved, and receiver accepts payloads. No backend business spans exist.
- **Deployment:** annotate release ID, commit, deployment time, and verification state; upload sanitized evidence.
- **Load:** k6 is bounded and separately approved. A browser JS defect does not inherently increase EC2 CPU or HTTP 5xx. Record actual sample count, units, version, observation window, and workload; stop if risk/cost increases. A short lab is not a monthly SLA.

Grafana queries Prometheus/Loki/Tempo; it does not scrape the browser. At least one real authorized notification channel must be configured and tested in both firing and resolved states before marking alerting complete. Local ports remain loopback-bound; use only approved restricted tunnels/collectors. Browser telemetry failure must never break ticket submission.

## 11. Functional Requirement Traceability

| ID | Requirement | Implementation | Owner | Test | Expected result | Actual status |
|---|---|---|---|---|---|---|
| FR-01 | Home and navigation | `index.html`, `js/app.js` | Kamil | `tests/home.spec.js` | Portal intro and navigation work | Passed locally |
| FR-02 | Six or more catalogue categories | `data/categories.json`, `js/app.js` | Kamil | `tests/home.spec.js` | Six categories render and select | Passed locally |
| FR-03 | Capture fictional ID/category/subject/description/impact/urgency | `index.html`, `js/tickets.js` | Abinaya | `tests/ticket.spec.js`, `tests/priority.spec.js` | Valid priority record created | Pending v2 revalidation |
| FR-04 | Reject empty/invalid/unsupported values accessibly | `js/validation.js` | Abinaya | `tests/validation.spec.js` | Field-specific impact/urgency errors | Pending v2 revalidation |
| FR-05 | Unique reference, details, time, Open confirmation | `js/tickets.js` | Abinaya | `tests/ticket.spec.js` | Confirmation shows submitted details | Passed locally |
| FR-06 | List/filter/sort/empty state | `js/tickets.js`, `index.html` | Abinaya | `tests/ticket.spec.js`, `tests/priority.spec.js` | Category/status/reference/priority filtering and priority/status sort | Pending v2 revalidation |
| FR-07 | Valid lifecycle transitions only | `js/lifecycle.js`, `js/tickets.js` | Abinaya | `tests/lifecycle.spec.js` | Forward transitions persist; invalid rejected | Passed locally |
| FR-08 | Reload persistence and corrupt-data recovery | `js/storage.js` | Abinaya | `tests/storage.spec.js`, `tests/ticket.spec.js` | Data persists; invalid JSON safely cleared | Passed locally |
| FR-09 | Release version displayed | `VERSION`, `release-config.json`, `js/app.js`, `js/storage.js` | Ishwa | `tests/home.spec.js`, `tests/storage.spec.js` | Deployed version shown and stored | Pending v2 revalidation |
| FR-10 | Responsive desktop/tablet/mobile | `css/style.css`, `css/responsive.css` | Kamil | all Playwright projects | No overflow; controls usable at target sizes | Pending v2 revalidation |

CR-001 additionally has tests for the priority matrix, response target, active duplicate prevention, sorting/filtering, OTLP privacy, isolated failure, and deployed browser smoke.

## 12. Responsive and Accessibility Verification

Configured viewports: mobile 375×667, tablet 768×1024, desktop 1440×900. Automated checks exercise navigation, catalogue, ticket form, confirmation, My Tickets, filters, status controls, and horizontal overflow at each size. The complete responsive workflow passed at all three sizes. Keyboard focus, skip link, labels, accessible errors, and contrast still require a human review.

## 13. Testing Strategy

Run in the project root using Node/npm available on the host:

- `npm ci` — install exactly the locked test and validation tooling.
- `npm start` — serve static project files on loopback using the Node development server; it is not an application backend.
- `npm run validate:html` — validate page semantics/accessibility.
- `npm run validate:css` — validate stylesheet syntax and selected correctness rules.
- `npm run validate:js` — parse each application JavaScript module.
- `npm run validate:json` — parse the service catalogue.
- `npm test` — run Playwright desktop/tablet/mobile cases; retain trace/report on failure.
- `npm run test:deployment` with `BASE_URL` — run valid-ticket smoke against the approved deployment.
- `SERVICEDESK_INCIDENT_EXERCISE=APPROVED` plus approved isolated `BASE_URL` and `npm run test:incident-exercise` — exercise-only expected failure test.
- Check HTML semantics/accessibility and CSS validity with an approved validator; add to CI if the team standardizes the validator.
- Verify localStorage canonical keys, reload, transition history, corrupt data, v1 ticket migration, priority and duplicates.
- Verify HTTP 200 for page and assets, valid ticket creation, invalid input rejection, filtering, and no unexpected page exceptions.
- After approved deployment, rerun browser/HTTP smoke tests and verify release ID, manifest, and deployment time.
- Verify Prometheus targets, Grafana data sources, Loki logs, Tempo traces (only after compatible instrumentation), alerts/notifications, and a bounded authorized k6 workload.

### Current local validation evidence — 2026-12-16

- `npm ci`: passed; locked dependencies installed and npm reported zero vulnerabilities.
- `npm test`: 48 passed, 3 skipped. The three v2.0.0 exercise checks remain gated and were not enabled.
- `npm run validate:html`, `validate:css`, `validate:js`, and `validate:json`: passed.
- Terraform 1.17.0: recursive format check passed; backend-disabled initialization and validation passed for both bootstrap and workload modules.
- No AWS plan/apply, live deployment, GitHub Actions run, remote telemetry, or notification delivery was performed or verified.

Local validation does not prove AWS access or provisioning. Keep live results separate and attach sanitized evidence only after authorized execution.

## 14. Troubleshooting

| Symptom | Check and safe response |
|---|---|
| JavaScript exception | Inspect browser console and Playwright trace; identify the first failing module; add a regression test. Do not mask exceptions. |
| Categories missing | Request `data/categories.json` over HTTP; verify JSON syntax and category IDs; direct `file://` use may block fetch. |
| Ticket creation fails | Check all field errors, category JSON, browser storage availability/quota, and Playwright console; report storage errors without success confirmation. |
| Invalid localStorage | The storage module discards malformed ticket arrays and starts empty; keep fictional-only data. |
| Playwright fails | Install the locked npm dependencies and Chromium; confirm local port 4173 is available and inspect the Node static server output and Playwright trace/report. |
| Terraform initialization/backend error | Confirm bootstrap was approved/applied first, backend bucket/region/key match, Terraform is 1.10+, and the role can access the state and `.tflock` objects. Do not disable locking or bypass controls. |
| S3 access/plan error | Confirm account/suffix uniqueness, approved role and bucket region; verify public block/encryption/versioning; never make buckets public to “fix” access. |
| EC2 access or deployment problem | Verify instance status, SSM managed-node connectivity and approved role; request administrator help if access is absent. Do not switch to unapproved SSH or IAM changes. |
| Nginx website error | Check SSM command result, symlink/current release, `nginx -t`, service status, file permissions, and HTTP smoke test; retain previous release for rollback. |
| GitHub Actions failure | Inspect failing step, variables/environment approval, role trust, artifact checksum, test reports and SSM status. Never embed credentials in workflow source. |
| Prometheus target down | Check rendered scrape config, exporter health, approved tunnel, security-group scope, and Prometheus target page; do not expose exporter ports publicly. |
| Loki logs missing | Check Nginx log path/format, Alloy config and health, restricted forwarding endpoint, and Loki readiness. |
| Tempo traces missing | Confirm OTLP JSON endpoint, Alloy receiver readiness, reachable endpoint, approved CORS/auth policy, export logs, and Tempo data source. Config alone is not ingestion evidence. |
| Grafana dashboard empty | Check datasource health, time range, target labels, metric/log arrival, dashboard provisioning, and actual release data. Do not fabricate metrics. |
| Browser collector unreachable | Verify the endpoint is reachable from that browser/device, authorized, and configured for correct protocol/CORS; telemetry failure must not block tickets. |

## 15. Completion Checklist

- [ ] FR-01–FR-10 plus CR-001 verified with current passing browser tests at target viewports.
- [ ] No unexpected JavaScript errors; priority/duplicate/input/storage/lifecycle tests pass.
- [ ] `venv/`, dependencies, generated reports, secrets, state, and `.env` excluded from source-control changes.
- [ ] Team has manually completed reviewed branch/PR workflow and captured real contribution/conflict evidence.
- [ ] Terraform bootstrap/workload formatted, validated, planned, explicitly approved, and applied by authorized operators.
- [ ] Exactly three private encrypted/versioned S3 buckets and approved EC2/Nginx confirmed.
- [ ] v2.0.1 artifact checksum/manifest, deployment and post-deployment browser/HTTP checks verified.
- [ ] Grafana sources/dashboard, actual metrics/logs/traces (where configured), notifications, load-test record, and alert recovery verified.
- [ ] Documentation/inventory contain measured values, owners, release, time period, and known gaps.
- [ ] Final demonstration explains local ticket scope, infrastructure, CI/CD, observability boundaries, recovery, and each participant's actual contribution.
- [ ] Approved evidence preserved and cleanup completed; state bucket removed last only when authorized.

## 16. Version Control and User-Control Rule

Repository creation, branch management, staging, commits, pushes, pulls, PR creation/merging, and remote workflow triggers are manual actions for the project owner/team. The assistant must not run any Git command or perform a GitHub write action. Workflow YAML is ordinary source configuration and does not authorize remote execution.

## 17. Versioned Release and Recovery Roadmap

- **v2.0.0:** CR-001 enhancement with controlled priority runtime defect enabled only in the isolated exercise config/source snapshot. Capture expected verification failure and evidence; never route through normal deployment.
- **v2.0.1:** current corrected code, reviewed regression tests and hotfix deployment. If needed, restore the retained known-good artifact by checksum through SSM and verify the full business workflow.
- Keep JavaScript failure distinct from EC2 load behavior; report CPU, HTTP latency/errors, browser exceptions, and business success as separate signals. Close the incident with root cause, impact, timestamps, affected release, evidence, remediation, owners, preventive action, and approval.

## FLOW.md Maintenance Rule

Whenever architecture, files, dependencies, execution steps, tests, monitoring, deployment, ownership, or release status changes, update this guide. Never describe unimplemented features, unrun tests, unprovisioned resources, or unobserved metrics as completed.
