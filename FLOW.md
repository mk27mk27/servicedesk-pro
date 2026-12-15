# ServiceDesk Pro - Central Implementation and Operations Guide

**Baseline release:** v1.0.0

## 1.1 Project Overview

ServiceDesk Pro is an employee self-service IT support portal for a mid-sized organization. It allows employees to report issues, request assistance, and track browser-local support tickets.

The business problem is replacing an ad hoc support request process with a consistent ticket workflow. The application demonstrates frontend engineering, repeatable deployment, infrastructure as code, monitoring, and controlled incident recovery.

### Objectives

- Provide accessible home, catalogue, ticket creation, confirmation, and tracking screens.
- Store tickets only in browser `localStorage`.
- Provide responsive desktop, tablet, and mobile layouts.
- Establish reviewed source control and GitHub Actions automation.
- Provision AWS EC2 and exactly three private S3 buckets with Terraform.
- Serve the application through Nginx.
- Establish the design for browser and infrastructure telemetry.
- Prepare, but do not execute, future CR-001 and incident/recovery stages.

### Scope and limitations

The baseline has no backend or database. It uses static JSON, browser storage, and fictional employee/ticket data. AWS infrastructure and monitoring endpoints require approved access and manual configuration. This document is the source of truth for implementation decisions.

Intended users are fictional organization employees and the five-project team. Future releases are v2.0.0 for CR-001 and v2.0.1 for the hotfix, but neither is implemented or executed during v1.0.0.

## 1.2 Complete Architecture

The browser renders HTML/CSS and executes vanilla JavaScript. Static JSON supplies categories, while `localStorage` provides persistence. Playwright validates workflows.

GitHub stores source and pull requests. GitHub Actions validates pull requests and prepares reviewed releases. Terraform manages AWS networking and compute. EC2 runs Nginx and serves versioned release directories. Exactly three private S3 buckets hold Terraform state, release artifacts, and sanitized evidence.

Monitoring runs locally in Docker Compose. Prometheus collects infrastructure metrics and probes EC2. Node Exporter exposes EC2 host metrics through an approved restricted connection. Blackbox Exporter probes the public website. Grafana Alloy collects Nginx logs and forwards them to Loki through an authorized secure channel. Tempo receives browser OpenTelemetry traces through an authorized collector. Grafana presents Prometheus, Loki, and Tempo data. k6 performs separately approved bounded load tests.

```mermaid
flowchart LR
    subgraph Browser["1. Browser application"]
        UI["HTML/CSS/JavaScript"]
        JSON["categories.json"]
        LS["localStorage"]
        OT["OpenTelemetry browser module"]
    end

    subgraph AWS["2. AWS infrastructure"]
        VPC["VPC / Subnet / IGW / Routes"]
        SG["Security Group"]
        EC2["Linux EC2 + Nginx"]
        Nginx["Versioned Nginx releases"]
        Agent["Node Exporter + Alloy"]
        S3S["State bucket"]
        S3R["Release bucket"]
        S3E["Evidence bucket"]
    end

    subgraph CICD["3. CI/CD"]
        GH["GitHub + Pull Requests"]
        GA["GitHub Actions"]
        TF["Terraform"]
    end

    subgraph Local["4. Local monitoring"]
        Prom["Prometheus"]
        Loki["Loki"]
        Tempo["Tempo"]
        Graf["Grafana"]
        BB["Blackbox Exporter"]
    end

    subgraph Telemetry["5. Secure telemetry connection"]
        Tunnel["VPN / SSM / restricted collector"]
    end

    UI --> JSON
    UI --> LS
    GH --> GA
    GA --> TF
    TF --> VPC --> EC2
    EC2 --> Nginx
    EC2 --> S3R
    GA --> S3R
    GA --> S3E
    TF --> S3S
    OT -->|authorized browser endpoint| Tunnel
    Tunnel --> Tempo
    Agent -->|approved connection| Prom
    Agent -->|approved connection| Loki
    BB -->|probe| EC2
    BB --> Prom
    Prom --> Graf
    Loki --> Graf
    Tempo --> Graf
```

## 1.3 Folder Structure

The repository contains `index.html`, `css/`, `js/`, `data/`, `tests/`, `infra/`, `.github/workflows/`, `scripts/`, `monitoring/`, `docs/`, `FLOW.md`, `README.md`, `VERSION`, and configuration manifests. Each implementation file is owned by one team member and has a documented purpose in `README.md` and the team-contributions document.

## 1.4 Team Responsibilities

| Member | Name | Role |
|---|---|---|
| Member 1 | Kamil | UI Developer |
| Member 2 | Abinaya | JavaScript Developer |
| Member 3 | Nisha | Cloud Engineer |
| Member 4 | Ishwa | DevOps Engineer |
| Member 5 | Mano | SRE Engineer |

- **Kamil:** home page, service catalogue, responsive layout, accessibility, and UI integration.
- **Abinaya:** ticket creation, validation, lifecycle, persistence, browser tests, future CR-001, and future hotfix.
- **Nisha:** Terraform, AWS networking, EC2/Nginx preparation, exactly three buckets, state bootstrap, outputs, and cleanup.
- **Ishwa:** repository/branches, pull requests, workflows, packaging, S3 evidence/release uploads, deployment, smoke tests, and rollback.
- **Mano:** browser telemetry, Prometheus/Grafana/Loki/Tempo/Alloy, alerts, k6, incident investigation, and reporting.

Every member must contribute meaningful commits, review another member's work, and participate in future incident recovery. Git operations remain manual.

## 1.5 Project Creation Sequence

1. Inspect supplied requirements.
2. Inspect existing project files.
3. Identify missing dependencies.
4. Create `FLOW.md`.
5. Create the master folder structure.
6. Prepare repository initialization files.
7. Implement HTML interface.
8. Implement CSS styling.
9. Implement responsive layouts.
10. Implement service catalogue JSON.
11. Implement ticket form UI.
12. Implement ticket validation.
13. Implement ticket creation.
14. Implement unique references.
15. Implement localStorage persistence.
16. Implement My Tickets.
17. Implement filtering.
18. Implement lifecycle transitions.
19. Implement browser telemetry.
20. Implement Playwright tests.
21. Prepare Terraform bootstrap.
22. Prepare Terraform workload.
23. Prepare Nginx deployment.
24. Prepare CI/CD workflows.
25. Prepare Docker monitoring.
26. Prepare Grafana dashboards and alerts.
27. Prepare k6.
28. Run local validation.
29. Document manual AWS/deployment actions.

## 1.6 File-by-File Implementation Guide

Core files are listed in `README.md`. `app.js` owns navigation and rendering, `tickets.js` owns ticket operations, `validation.js` validates input, `storage.js` owns persistence, `lifecycle.js` owns status transitions, and `telemetry.js` owns optional browser instrumentation. Infrastructure and monitoring files are preparation artifacts and are not automatically applied or started.

## 1.7 Application Execution Flow

The browser loads the page, categories, and stored tickets. The user navigates to Create Ticket, submits fictional details, receives accessible validation errors or a confirmation, and sees the ticket in My Tickets. The ticket status can advance only through supported transitions. A refresh reloads localStorage data.

## 1.8 Git Collaboration Workflow

Permanent branches are `main` and `develop`. Baseline work is developed under `feature/service-catalogue`, `feature/ticket-workflow`, `feature/infrastructure`, and `feature/observability`. Future work uses `feature/cr-001` and `hotfix/ticket-submission`. Pull requests require automated validation and a human review.

## 1.9 CI/CD Workflow

Pull requests run HTML/CSS/JavaScript/JSON validation and Playwright tests. Main-branch release activity packages, checksums, manifests, uploads, deploys, smoke-tests, and records evidence. Infrastructure plan/apply remains separately approved.

## 1.10 AWS Infrastructure Workflow

Create and maintain the bootstrap state bucket before initializing the workload backend. Terraform provisions a VPC, subnet, route table, internet gateway, security group, EC2, EBS, and exactly three private S3 buckets. No IAM policies or credentials are managed in source.

## 1.11 Monitoring and Observability

Grafana, Prometheus, Loki, Tempo, and exporters run locally. EC2 exports host metrics and logs only over approved restricted connectivity. Browser telemetry is optional to ticket operations and must not prevent submission.

## 1.12 Functional Requirement Traceability

FR-01 through FR-10 are implemented in `index.html` and the JavaScript modules. Acceptance details and test mappings appear in `tests/` and `docs/`.

## 1.13 Responsive Verification

Playwright verification targets 375x667, 768x1024, and 1440x900. Navigation, forms, cards, tables, filters, actions, overflow, and keyboard accessibility are checked.

## 1.14 Testing Strategy

The test suite covers loading, assets, navigation, catalogue data, validation, creation, confirmation, filtering, lifecycle, persistence, corrupt storage, responsiveness, accessibility checks, and unexpected browser exceptions.

## 1.15 Troubleshooting Guide

Corrupt browser storage is cleared only by the storage recovery path. Telemetry failures are logged and ticket operations continue. Missing AWS variables halt infrastructure scripts with explicit guidance. Monitoring templates require generated configuration and approved connectivity.

## 1.16 Project Completion Checklist

Baseline completion requires local tests, a complete static application, prepared infrastructure, CI/CD, monitoring configuration, documentation, and honest reporting of unverified external prerequisites.

## 1.17 Version Control Instructions

No Git commands are executed by this implementation. Users may initialize branches and commits manually after review.

## 1.18 Future Release Roadmap

CR-001 remains document-only in v1.0.0. It would add impact/urgency priority, response targets, priority filtering/sorting, and duplicate active-ticket prevention. v2.0.0 would be a manually gated exercise only; v2.0.1 would be the reviewed hotfix. No future functionality is active in baseline code.

## FLOW.md Maintenance Rule

Update this file whenever architecture, ownership, dependencies, implementation status, or future release preparation changes.
