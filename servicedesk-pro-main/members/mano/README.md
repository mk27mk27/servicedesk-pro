# Member 5 — Mano (SRE Engineer)

## Duties and files to create/review

- `js/telemetry.js`: opt-in, no-throw browser OTLP trace export tagged with release.
- `monitoring/docker-compose.yml`, Prometheus target/alert rules, Grafana dashboard/data sources, Loki/Alloy, Tempo, Blackbox, k6.
- `docs/monitoring-guide.md`, incident report, comparison measurements and notification evidence.

## Human-operated collaboration steps

1. `git clone <repository-url>`, open VS Code, and manually start an observability feature branch from latest integrated `develop`.
2. Edit monitoring files and browser telemetry in their canonical locations. Copy `.env.example` to ignored local `.env`, change the Grafana password, render the Prometheus template from approved outputs, and validate Compose before starting.
3. Keep local ports bound to loopback. Node Exporter, collector, Grafana, Prometheus, Loki and Tempo must not be made publicly reachable. Browser telemetry needs an authorized endpoint reachable from the test device; localhost on another laptop is not reachable.
4. Verify real Prometheus target health, blackbox success/duration, Nginx logs, OTLP traces, Grafana queries, notification firing/resolved states. Do not claim a signal is live because a configuration file exists.
5. Run k6 only on a specifically approved URL with explicit bounded workload. Record actual sample count/units/release/window; stop if risk/cost increases.
6. Request Ishwa's review, run CI, manually stage/commit/push the branch and open a PR to `develop` in GitHub. Sanitize all evidence and never upload browser ticket content.

## Correct interpretation

Browser JavaScript exceptions and ticket submission success are business/client signals. Blackbox/HTTP/EC2 CPU are separate. A static website may return HTTP 200 while valid ticket submission fails, with no necessary CPU or 5xx increase. Keep those signals distinct in the dashboard and incident comparison.
