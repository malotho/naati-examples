# Rocky Linux / RHEL 9 Bare-Metal Load Balancer (`.rpm` + `systemd`, No Docker)

Migrates a Rocky Linux 9 / RHEL 9 bare-metal NGINX load balancer to **naati** using native `.rpm` packages (`naati` + `naati-nginx-compat`), preserving existing `/etc/nginx/conf.d/` configs with `least_conn`, passive health checks (`max_fails`/`fail_timeout`), `backup` failover, `proxy_next_upstream`, and `keepalive` pooling.

## The Drop-In `.rpm` Swap

```sh
VER="0.1.12"
ARCH="x86_64"   # or aarch64

curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati-${VER}-1.${ARCH}.rpm"
curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati-nginx-compat-${VER}-1.noarch.rpm"

# 1. Install naati and pre-flight test existing /etc/nginx/nginx.conf
sudo dnf install -y "./naati-${VER}-1.${ARCH}.rpm"
sudo naati -t -c /etc/nginx/nginx.conf

# 2. Swap nginx -> naati-nginx-compat (replaces nginx / nginx-core / nginx-filesystem)
sudo dnf install -y --allowerasing "./naati-nginx-compat-${VER}-1.noarch.rpm"
sudo systemctl daemon-reload
sudo systemctl enable --now nginx
```

## Deploy the Config & Verify

```sh
sudo cp etc/nginx/conf.d/loadbalancer.conf /etc/nginx/conf.d/loadbalancer.conf
sudo nginx -t
sudo systemctl reload nginx
curl -sS -H 'Host: api.internal.example' http://127.0.0.1/healthz
```
