# ServiceDesk Pro Architecture

The browser owns the application UI and browser-local ticket data. AWS EC2/Nginx serves static release directories. GitHub Actions creates and reviews release artifacts. Terraform manages infrastructure and the private S3 buckets.

Prometheus scrapes node and blackbox targets through restricted connectivity. Alloy forwards Nginx logs to Loki. Browser traces reach Tempo through an authorized collector. Grafana queries the three local backends. Grafana does not collect metrics directly from the website.
