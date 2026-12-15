# Configuration Inventory

All unavailable values are pending configuration.

| Item | Status |
|---|---|
| AWS region | ap-south-1 |
| AWS account ID | Configured as an account guard; confirm access at runtime |
| GitHub repository | mk27mk27/servicedesk-pro |
| Bucket prefix | servicedeskpro-team4-2026 |
| Approved client CIDR | Pending administrator confirmation; required before planning |
| GitHub OIDC role | Missing from the last Actions run; administrator must supply an existing approved role |
| EC2 instance profile | Not confirmed; administrator-provisioned profile required for SSM and private S3 access |
| VPC | Last reported absent; Terraform state is inconsistent |
| Subnet | Unknown; reconcile AWS and Terraform state |
| Route table | Unknown; reconcile AWS and Terraform state |
| Internet gateway | Unknown; reconcile AWS and Terraform state |
| Security group | Unknown; reconcile AWS and Terraform state |
| EC2 instance ID | Previously reported terminated; current target must be verified |
| EC2 instance type | Unknown; t3.micro default in configuration |
| Operating system | Amazon Linux 2023 |
| EBS | Unknown; reconcile AWS and Terraform state |
| Nginx | Not verified on a running instance |
| State bucket | Deletion failed because versioned objects remain; restore/verify security controls before further action |
| Releases bucket | Current existence/status not verified |
| Evidence bucket | Current existence/status not verified |
| Application version | 1.0.0 |
| Node Exporter | Pending |
| Alloy | Pending |
| Prometheus | Prepared locally |
| Loki | Prepared locally |
| Tempo | Prepared locally |
| Grafana | Prepared locally |
| Blackbox Exporter | Prepared locally |
| Telemetry collector | Pending |
| Monitoring connectivity | Pending approved tunnel/VPN/SSM |
