# Configuration Inventory

All unavailable values are pending configuration.

| Item | Status |
|---|---|
| AWS region | Pending administrator-approved configuration |
| AWS account ID | Pending; do not record in public documentation |
| GitHub repository | mk27mk27/servicedesk-pro |
| Bucket prefix | Pending globally unique approved suffix |
| Approved client CIDR | Pending; required before planning |
| EC2 instance profile | Pending administrator-provisioned SSM/private-S3 profile |
| Terraform version | 1.17.0 verified locally; CI pins 1.17.3 |
| Terraform state locking | Native S3 lockfile configured; backend initialization pending approved bucket/role |
| EC2 root volume | gp3, 20 GiB, encrypted, delete-on-termination |
| Website ingress | TCP 80 only; approved client CIDR pending |
| GitHub OIDC role | Not configured; use only an existing approved role |
| VPC | Pending |
| Subnet | Pending |
| Route table | Pending |
| Internet gateway | Pending |
| Security group | Pending |
| EC2 instance ID | Pending |
| EC2 instance type | Pending/t3.micro default |
| Operating system | Amazon Linux 2023 |
| EBS | Pending |
| Nginx | Pending |
| State bucket | Pending |
| Releases bucket | Pending |
| Evidence bucket | Pending |
| Application version | 2.0.1 (source); deployment not verified |
| Node Exporter | Pending |
| Alloy | Pending |
| Prometheus | Prepared locally |
| Loki | Prepared locally |
| Tempo | Prepared locally |
| Grafana | Prepared locally |
| Blackbox Exporter | Prepared locally |
| Telemetry collector | Pending |
| Monitoring connectivity | Pending approved tunnel/VPN/SSM |
