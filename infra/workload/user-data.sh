#!/bin/bash
set -euo pipefail

dnf update -y
dnf install -y nginx awscli

mkdir -p /var/www/servicedesk/releases /var/www/servicedesk/current
systemctl enable nginx
systemctl start nginx

cat > /etc/nginx/conf.d/servicedesk.conf <<'NGINX'
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    root /var/www/servicedesk/current;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    access_log /var/log/nginx/servicedesk-access.log combined;
    error_log /var/log/nginx/servicedesk-error.log warn;
}
NGINX

nginx -t
systemctl reload nginx
