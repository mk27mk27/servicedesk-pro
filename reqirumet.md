SERVICE DESK / ENGINEERING PROJECT
Participant case study • 1
ServiceDesk Pro
IT Support Ticket Management & Service Reliability
1. Business scenario
A mid-sized organization wants an employee self-service portal to report IT issues, request assistance and
track support tickets. The engineering team must build a responsive application, establish a repeatable 
deployment process and demonstrate operational reliability for the v1.0.0 baseline.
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
 Use an approved AWS sandbox and authorized access. Terraform may create or reuse the explicitly 
reviewed GitHub OIDC provider and deployment role; use the exact repository trust and least-privilege 
policy. Terraform creates a dedicated EC2 role and instance profile for Systems Manager and release 
downloads. Do not create IAM users. Control costs and clean up resources only with approval.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 2
Expected webpage design — visual reference
Use this reference as a design target. Layout, colours and assets may differ provided the functional 
requirements are met.
Figure 1. Illustrative screens for the baseline ticket workflow. The written requirements take 
precedence. Baseline release is v1.0.0. Status indicators are illustrative, not actual telemetry.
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
servicedesk-evidence-<suffix> Sanitized test reports, dashboard exports and deployment evidence.
Access and configuration Use approved credentials/roles; keep all buckets private, encrypted and 
block public access. Terraform may create the reviewed GitHub OIDC provider/deployment role and 
creates the EC2 role/instance profile with least-privilege access; do not create IAM users.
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
Suggested folders: index.html, css/, js/, data/, testing/ (test tooling and browser tests), infra/, 
monitoring/, docs/, .github/workflows/ and README.md.
Branch Purpose
feature/service-catalogue Home, service categories and navigation
feature/ticket-workflow Ticket creation, validation and lifecycle
feature/nisha-terraform-deployment Terraform resources, approved OIDC trust and configuration
feature/observability Instrumentation, dashboards and alerts
develop Integration and team testing
main Reviewed release source
Pipeline requirements
 On pull requests: validate HTML/CSS/JavaScript/JSON, run the three consolidated browser-test files 
from testing/, and publish results. Demonstrate one resolved merge conflict and meaningful commits.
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
Capture the successful pipeline, release manifest and a repeatable baseline workload.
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
8. Team responsibilities and milestones
Role Responsibilities
Member 1 – UI developer Home, catalogue, responsive layout and accessibility.
Member 2 – JS developer Ticket workflow, validation, persistence, lifecycle and tests.
Member 3 – Cloud engineer Terraform, networking, EC2, three S3 buckets and cleanup.
Member 4 – DevOps engineer Branches, PRs, CI/CD, artifacts and rollback.
Member 5 – SRE engineer Telemetry, Grafana, alerts and reliability evidence.
Every member must contribute meaningful commits and review another member’s work.
Implementation milestones
Stage Completion evidence
1. Design and development Working local application, agreed requirements, branches and tests.
2. Provision and deploy Terraform outputs, three buckets, EC2 URL, successful v1.0.0 pipeline.
3. Establish monitoring Local Grafana data sources, healthy baseline, traces and alerts.
4. Demonstrate and close Evidence pack, configuration inventory, v1.0.0 verification and 
administrator-approved cleanup confirmation.
SERVICE DESK / ENGINEERING PROJECT
Participant case study • 9
9. Submission and evaluation
Required deliverables
 GitHub repository, README, source, tests, Terraform files, workflows and individual contribution 
evidence.
 Working EC2 URL, three S3 buckets and versioned release artifacts; Terraform plan/apply evidence.
 Reviewed PRs, conflict resolution and successful v1.0.0 pipeline evidence.
 Grafana export, actual metrics, logs, traces and notification evidence where configured and verified.
 Final demonstration, configuration inventory and cleanup evidence. Preserve approved evidence 
before deleting workload resources; remove state bucket last only if authorized.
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
Baseline functional testing and 
reliability
20
Documentation and operational
handover
5
Total 100
Final demonstration
Present the v1.0.0 application, infrastructure plan/resources, reviewed pipeline, baseline dashboard, 
tests and verified reliability evidence. Each participant explains their contribution and any 
administrator-approved cleanup.