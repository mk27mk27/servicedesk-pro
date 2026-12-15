output "ec2_instance_id" {
  value = aws_instance.service.id
}

output "ec2_public_ip" {
  value = aws_instance.service.public_ip
}

output "ec2_public_dns" {
  value = aws_instance.service.public_dns
}

output "website_url" {
  value = "http://${aws_instance.service.public_dns}"
}

output "aws_region" {
  value = var.aws_region
}

output "vpc_id" {
  value = aws_vpc.service.id
}

output "subnet_id" {
  value = aws_subnet.public.id
}

output "security_group_id" {
  value = aws_security_group.service.id
}

output "state_bucket_name" {
  value = "servicedesk-tfstate-${var.bucket_prefix}"
}

output "releases_bucket_name" {
  value = aws_s3_bucket.releases.id
}

output "evidence_bucket_name" {
  value = aws_s3_bucket.evidence.id
}
