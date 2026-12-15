#!/bin/bash
set -euo pipefail

dnf update -y
dnf install -y nginx awscli unzip curl

mkdir -p /var/www/servicedesk/releases
systemctl enable nginx
systemctl start nginx

cat > /etc/nginx/conf.d/servicedesk.conf <<'NGINX'
log_format servicedesk '$remote_addr - $remote_user [$time_local] "$request" '
                       '$status $body_bytes_sent request_time=$request_time';

server {
    listen 80 default_server;
    listen [::]:80 default_server;
    root /var/www/servicedesk/current;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    access_log /var/log/nginx/servicedesk-access.log servicedesk;
    error_log /var/log/nginx/servicedesk-error.log warn;
}
NGINX

nginx -t
systemctl reload nginx

if systemctl list-unit-files amazon-ssm-agent.service --no-legend | grep -q amazon-ssm-agent; then
  systemctl enable --now amazon-ssm-agent
fi
