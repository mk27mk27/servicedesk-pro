SERVICE DESK / ENGINEERING PROJECT
Participant case study • 1
ServiceDesk Pro
IT Support Ticket Management & Service Reliability
1. Business scenario
A mid-sized organization wants an employee self-service portal to report IT issues, request assistance and
track support tickets. The engineering team must build a responsive application, establish a repeatable 
deployment process and demonstrate operational reliability. Following the initial successful release, a 
business enhancement will expose a controlled defect. The team must investigate, correct and redeploy 
the application.
Project scope
Area Required technology
Development VS Code, approved AI assistant (vibe coding), HTML, CSS and vanilla 
JavaScript
Source control and CI/CD GitHub, pull requests and GitHub Actions
Infrastructure as Code Terraform, AWS EC2, networking and three private S3 buckets
Hosting Nginx on a small approved Linux EC2 instance
Observability Local Grafana, Prometheus, Loki, Tempo and suitable collectors
Team Five participants; shared ownership and individual contributions
Constraints
 No application backend or database. Use static JSON and browser localStorage. Web servers and 
telemetry collectors are permitted.
 Use fictional employee and ticket data only. Tickets are browser-local, not a shared enterprise 
helpdesk.
 Review and test AI-generated code. A visual reference is provided, but no complete source code or 
implementation template is supplied.
 Use an approved AWS sandbox and existing authorized access. Do not create or modify IAM policies. 
Control costs and clean up resources.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 2
Expected webpage design — visual reference
Use this reference as a design target. Layout, colours and assets may differ provided the functional 
requirements are met.
Figure 1. Illustrative screens for the ticket workflow, enhanced release, incident and recovery. The written
requirements take precedence: priority uses impact and urgency; duplicate open tickets must be 
prevented (the illustrated Continue Anyway option must not bypass this rule). Baseline release is v1.0.0. 
Status indicators are illustrative, not actual telemetry.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 3
2. Functional requirements
ID / module Acceptance requirement
FR-01 Home Introduce the support portal and provide navigation to ticket creation 
and tracking.
FR-02 Service catalogue Display at least six support categories, such as laptop, network, email, 
software, printer and access issues.
FR-03 Create ticket Capture fictional employee ID, category, subject, description and impact
level.
FR-04 Validation Reject empty fields, invalid employee IDs and unsupported category or 
impact values; provide accessible messages.
FR-05 Confirmation Generate a unique ticket reference and display submitted details, 
creation time and Open status.
FR-06 My tickets List tickets and filter by category, status or reference; display empty 
results.
FR-07 Ticket lifecycle Simulate Open, In Progress, Resolved and Closed transitions; reject 
invalid transitions.
FR-08 Persistence Retain tickets on browser reload using localStorage; handle corrupt data
gracefully.
FR-09 Version Display current release version; do not represent simulated status as 
real monitoring.
FR-10 Responsive UI Verify desktop, tablet and mobile layouts.
Baseline acceptance tests
Verify HTTP 200 for the page and assets, valid ticket creation, invalid-input rejection, filtering, status 
transitions, persistence after reload and absence of unexpected JavaScript exceptions. Participants 
choose their own webpage layout.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 4
3. Infrastructure and deployment
Use Terraform to provision EC2 and exactly three S3 buckets. The public-facing application is served by 
Nginx on EC2, not S3. Use unique bucket names with a team/account suffix.
Resource Requirement
Network VPC, subnet, route table, internet gateway and approved security group 
rules.
EC2 and EBS Small Linux instance, Nginx, monitoring agents and release directory.
servicedesk-tfstate-<suffix> Terraform remote state. Bootstrap separately using approved access; 
enable versioning and coordinate state locking.
servicedesk-releases-<suffix> Versioned application ZIP packages, checksums and release manifests; 
retain a previous release for rollback.
servicedesk-evidence-<suffix> Sanitized test reports, dashboard exports, incident report and 
deployment evidence.
Access and configuration Use pre-provisioned approved credentials/roles; keep all buckets 
private, encrypted and block public access. No IAM changes required.
Terraform acceptance
 Run terraform init, fmt, validate, plan and apply; document outputs and resource inventory.
 Bootstrap the state bucket before initializing the remote backend; keep its lifecycle separate from the
workload.
 Confirm EC2 URL and all three buckets. Store no secrets in Git or evidence artifacts.
 If deployment access is missing, escalate to the sandbox administrator rather than bypassing 
controls.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 5
4. Git collaboration and CI/CD
Repository and branch strategy
Suggested folders: index.html, css/, js/, assets/, data/, tests/, infra/, monitoring/, docs/, 
.github/workflows/ and README.md.
Branch Purpose
feature/service-catalogue Home, service categories and navigation
feature/ticket-workflow Ticket creation, validation and lifecycle
feature/infrastructure Terraform resources and configuration
feature/observability Instrumentation, dashboards and alerts
develop Integration and team testing
main Reviewed release source
hotfix/ticket-submission Incident correction and regression coverage
Pipeline requirements
 On pull requests: validate HTML/CSS/JavaScript, run browser tests, and publish results. Demonstrate 
one resolved merge conflict and meaningful commits.
 On main: package a versioned ZIP, upload it to the releases bucket, deploy to EC2 using the approved 
mechanism (prefer preconfigured Systems Manager), and run post-deployment browser and HTTP 
smoke tests.
 Publish sanitized reports to the evidence bucket. Record commit SHA, artifact version, deployment 
time and verification result.
 Preserve the previous release for rollback. Keep infrastructure plan/apply separately reviewed. Use 
preconfigured GitHub authentication; no embedded keys.
Deployment sequence
VS Code → feature branches → develop → reviewed PR to main → GitHub Actions → tests → S3 release 
artifact → EC2 → smoke tests → evidence bucket.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 6
5. Release 1 — baseline
Deploy v1.0.0 through GitHub Actions. Verify the EC2 website and ticket workflow from a browser. 
Capture the successful pipeline, release manifest and a repeatable workload before implementing the 
change request.
6. Observability requirements
Signal Collection and evidence
Infrastructure metrics Node Exporter → Prometheus: CPU, memory, disk and network.
HTTP availability Blackbox Exporter → Prometheus: probe success and duration.
HTTP traffic and errors Nginx access logs with request time → Alloy → Loki; request rate, HTTP 
status and latency.
Browser telemetry Instrument page load, JavaScript exceptions and valid ticket submission 
outcomes using an approved browser telemetry library and collector.
Traces Browser spans for validation, ticket creation, storage and confirmation 
→ Tempo. No backend business spans expected.
Deployment events Release ID and verification results in Grafana annotations or log panel.
Load testing k6 or equivalent against approved EC2 URL; capture duration, request 
volume and response times.
Local Grafana connectivity
Run Grafana, Prometheus, Loki and Tempo locally, for example using Docker. Use approved restricted 
tunnels or secured collector endpoints to scrape EC2 metrics and forward logs/traces. Browser telemetry 
must reach an authorized ingestion endpoint; localhost on a different device is not reachable. Do not 
expose raw exporter ports publicly.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 7
7. Reliability targets and alerts
Create a Grafana dashboard for infrastructure, website availability, HTTP request rate, 4xx/5xx, P95 
latency, browser page load, unexpected JavaScript errors, ticket submission success/failure, logs, traces 
and release annotations.
Indicator Lab target / alert condition
Website availability SLO ≥95%; alert after two consecutive failed probes.
Ticket creation success SLO ≥95% of valid attempts; alert above 5% failures with at least 20 
attempts in 5 minutes.
HTTP server errors SLO below 1% of requests; distinguish HTTP 5xx from browser 
exceptions.
HTTP P95 latency Target below 500 ms; alert above 500 ms for 2 minutes.
CPU Alert above 80% for 2 minutes.
Memory Alert above 85% for 2 minutes.
Disk Alert above 80%.
Deployment Notify on failed post-deployment verification.
Operational evidence
 Configure at least one working notification channel and show firing and resolved states.
 Calculate ticket success as successful valid submissions / all valid submissions × 100. Exclude expected
input rejections.
 Record sample count, units, release, observation period and workload. Short lab tests do not 
establish a monthly SLA.
 Explain why HTTP 200 can coexist with a broken ticket workflow.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 8
8. Change request CR-001
Field Details
Requested by IT Service Delivery Manager
Priority High
Release v2.0.0
Title Automated ticket prioritization and service tracking
Business objective Reduce triage effort and make response targets visible to employees.
New functional requirements
 Calculate priority automatically using impact and urgency. Document a deterministic priority matrix.
 Show a simulated response target based on priority (for example P1: 1 hour, P2: 4 hours, P3: 8 hours, 
P4: 24 hours).
 Filter and sort tickets by priority and status.
 Prevent duplicate open tickets for the same fictional employee, category and normalized subject 
within the same browser.
Controlled incident simulation
Introduce a JavaScript runtime defect in the priority calculation or ticket submission path that passes 
basic syntax checks but causes valid ticket creation to fail. Deploy only in an isolated approved incident 
environment using a dedicated exercise workflow if necessary; do not weaken normal release gates. 
Capture failed post-deployment verification even if HTTP returns 200.
Separately run a bounded load test to observe EC2 CPU and latency. A browser JavaScript defect does not
inherently increase EC2 CPU or HTTP 5xx. Record actual measurements; stop traffic if unsafe or costly.
Expected evidence
 Failed ticket submission, exception log, trace of failed step and degraded business success rate.
 Failed smoke-test job, incident start time, release ID, impact, and alert evidence where thresholds are
met.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 9
9. Corrective release and incident closure
Create hotfix/ticket-submission. Diagnose the defect using telemetry, correct it, add regression tests and 
obtain a reviewed PR. Deploy v2.0.1 through GitHub Actions. Do not manually edit live EC2 files. 
Demonstrate rollback using the previous S3 artifact if immediate recovery is needed.
Recovery acceptance criteria
 Baseline and CR-001 functionality works, including priority calculation and duplicate-ticket 
prevention.
 Post-deployment tests pass; unexpected errors stop during the corrected workflow retest.
 Repeat the baseline workload and confirm recovery of applicable alerts. Record any separate 
performance remediation; lowering load is not proof of a code fix.
Comparison record — fill with measured results
Indicator v1.0.0 v2.0.0 v2.0.1
HTTP probe Record Record Record
Ticket success % Record Record Record
CPU % Record Record Record
HTTP P95 Record Record Record
JS exceptions Record Record Record
Verification Pass expected Fail expected Pass expected
Alerts Record Record Record
Incident report
Include incident ID, severity, start/recovery times, affected release, impact, root cause, telemetry, 
separate load-test findings, remediation, regression tests, preventive actions, owners and closure 
approval. Maintain a configuration inventory covering EC2, three S3 buckets, network, application version
and monitoring components.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 10
10. Team responsibilities and milestones
Role Responsibilities
Member 1 – UI developer Home, catalogue, responsive layout and accessibility.
Member 2 – JS developer Ticket workflow, validation, persistence, CR and tests.
Member 3 – Cloud engineer Terraform, networking, EC2, three S3 buckets and cleanup.
Member 4 – DevOps engineer Branches, PRs, CI/CD, artifacts and rollback.
Member 5 – SRE engineer Telemetry, Grafana, alerts, load testing and incident report.
Every member must contribute meaningful commits, review another member’s work and participate in 
incident recovery.
Implementation milestones
Stage Completion evidence
1. Design and development Working local application, agreed requirements, branches and tests.
2. Provision and deploy Terraform outputs, three buckets, EC2 URL, successful v1.0.0 pipeline.
3. Establish monitoring Local Grafana data sources, healthy baseline, traces and alerts.
4. Implement CR-001 Reviewed change, controlled defective v2.0.0, failed verification and 
telemetry.
5. Investigate and recover Incident report, hotfix PR, successful v2.0.1 and measured recovery.
6. Demonstrate and close Evidence pack, configuration inventory and cleanup confirmation.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 11
11. Submission and evaluation
Required deliverables
 GitHub repository, README, source, tests, Terraform files, workflows and individual contribution 
evidence.
 Working EC2 URL, three S3 buckets and versioned release artifacts; Terraform plan/apply evidence.
 Reviewed PRs, conflict resolution and three pipeline records: success, failed verification, success.
 Grafana export, actual metrics, logs, traces, notifications and baseline/incident/recovery 
comparisons.
 CR record, incident report, root cause analysis, regression tests and rollback evidence.
 Final demonstration and cleanup evidence. Preserve approved evidence before deleting workload 
resources; remove state bucket last if authorized.
Assessment rubric
Assessment area Marks
Front-end functionality and 
design
15
Vibe coding and generated code
validation
5
Git collaboration 10
Terraform and AWS 
infrastructure
15
GitHub Actions CI/CD 15
Grafana dashboards, logs, 
metrics and traces
15
Change request and incident 
simulation
10
Root cause analysis and service 
recovery
10
Documentation and operational
handover
5
Total 100
Final demonstration
Present the application, infrastructure, initial pipeline and baseline dashboard. Demonstrate the 
controlled incident, failed verification, telemetry and load test. Explain the root cause and reviewed 
hotfix, show automated redeployment and verify recovery. Each participant explains their contribution.