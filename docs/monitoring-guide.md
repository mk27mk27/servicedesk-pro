# Monitoring Guide

Start local monitoring only after reviewing the generated Prometheus configuration:

```bash
docker compose -f monitoring/docker-compose.yml up -d
```

Generate configuration from approved infrastructure outputs:

```bash
WEBSITE_URL=<approved-url> NODE_EXPORTER_TARGET=<approved-target> \
  bash scripts/configure-monitoring.sh
```

Do not expose Prometheus, Node Exporter, Loki, Tempo, or Blackbox ports publicly. Browser telemetry requires an authorized reachable collector endpoint.
