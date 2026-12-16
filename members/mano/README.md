# Member 5 — Mano, SRE

Own the local observability stack and reliability evidence. Configuration files do not prove telemetry is live; report only metrics, logs, traces and alerts actually observed. Use approved endpoints and fictional browser data.

## 1. Clone and branch

```bash
git clone https://github.com/mk27mk27/servicedesk-pro.git
cd servicedesk-pro
git fetch origin
git switch develop
git pull --ff-only origin develop
git switch -c feature/observability
```

## 2. Configure and verify safely

Follow [the monitoring guide](../../docs/monitoring-guide.md). Copy `monitoring/.env.example` to ignored `monitoring/.env`; set only approved endpoints and a local Grafana password. Do not commit credentials, webhooks, generated config, real Nginx logs or ticket content. Keep collector/exporter ports private.

```bash
cp monitoring/.env.example monitoring/.env
set -a
source monitoring/.env
set +a
bash scripts/configure-monitoring.sh
docker compose -f monitoring/docker-compose.yml config
docker compose -f monitoring/docker-compose.yml up -d
docker compose -f monitoring/docker-compose.yml ps
```

Verify Prometheus targets, Grafana data sources, dashboards, logs/traces if actually ingested, and firing/resolved alert delivery through the approved webhook. Use k6 only for an explicitly approved URL and bounded profile. Stop the local stack with `docker compose -f monitoring/docker-compose.yml down`.

Run the relevant application tests from `testing/`:

```bash
cd testing
npm ci
npm run validate:js
npm run validate:json
npm test
cd ..
```

## 3. Review, commit, push

```bash
git status --short
git diff --check
git diff -- js/telemetry.js monitoring docs/monitoring-guide.md
git add js/telemetry.js monitoring docs/monitoring-guide.md members/mano/README.md
git diff --cached --check
git diff --cached
git commit -m "feat: configure service reliability monitoring"
git push -u origin feature/observability
```

Remove unchanged paths from the explicit stage command. Never use `git add .` or stage `.env`, generated secret-bearing files, real logs, or private reports.

## 4. Pull request and handoff

Open `feature/observability` → `develop`, list which signals were configured versus verified, include sanitized evidence and limitations, and request a teammate reviewer. Address comments, rerun relevant tests, commit and push. Do not present lab targets as an SLA or claim unavailable telemetry is zero.
