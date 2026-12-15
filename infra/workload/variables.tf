variable "aws_region" {
  type        = string
  description = "Approved AWS region."
  default     = "ap-south-1"
}

variable "account_id" {
  type        = string
  description = "Expected 12-digit AWS account ID."
  validation {
    condition     = can(regex("^[0-9]{12}$", var.account_id))
    error_message = "account_id must contain exactly 12 digits."
  }
}

variable "bucket_prefix" {
  type        = string
  description = "Globally unique lowercase suffix used in bucket names."
  validation {
    condition     = can(regex("^[a-z0-9-]{3,30}$", var.bucket_prefix))
    error_message = "bucket_prefix must be 3-30 lowercase letters, numbers, or hyphens."
  }
}

variable "github_repo" {
  type        = string
  description = "GitHub owner/repository identifier; no IAM OIDC resources are created."
  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repo))
    error_message = "github_repo must be in owner/repository format."
  }
}

variable "instance_type" {
  type        = string
  description = "Approved small EC2 instance type."
  default     = "t3.micro"
}

variable "instance_profile_name" {
  type        = string
  description = "Name of an administrator-provisioned EC2 instance profile. Terraform does not create IAM resources."
  default     = ""
}

variable "client_cidr" {
  type        = string
  description = "Approved CIDR allowed to access the website."
  validation {
    condition     = can(cidrnetmask(var.client_cidr))
    error_message = "client_cidr must be a valid CIDR, for example 203.0.113.10/32."
  }
}
