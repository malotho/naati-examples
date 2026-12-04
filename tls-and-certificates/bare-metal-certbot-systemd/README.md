# Bare-Metal Production Reverse Proxy (TLS 1.3 + HTTP/2 + HTTP/3 + Certbot + `systemd`, No Docker)

A standard Linux VPS edge proxy sitting in front of a local `systemd` backend service on `127.0.0.1:3000`, terminating **TLS 1.3**, **HTTP/2**, and **HTTP/3 (QUIC v1)** with **Let's Encrypt / Certbot** auto-renewal.

## Setup on a Linux Server

1. Install `naati` + `naati-nginx-compat` (see [`../../bare-metal-and-edge/ubuntu-deb-swap/`](../../bare-metal-and-edge/ubuntu-deb-swap/)).
2. Bootstrap the initial certificate before enabling the HTTPS block (either temporarily with `--standalone` while port 80 is free, or with an HTTP-only ACME block first):

```sh
sudo mkdir -p /var/www/certbot
sudo systemctl stop nginx
sudo certbot certonly --standalone -d app.example.com
```

3. Copy [`etc/nginx/conf.d/app.conf`](etc/nginx/conf.d/app.conf) (replacing `app.example.com` with your domain), open TCP `80`/`443` and UDP `443`, validate, start `naati`, and persist `--webroot` + the zero-downtime `systemctl reload nginx` deploy hook in Certbot's renewal config:

```sh
sudo cp etc/nginx/conf.d/app.conf /etc/nginx/conf.d/app.conf
sudo rm -f /etc/nginx/conf.d/default.conf
sudo nginx -t
sudo systemctl enable --now nginx

# Persist webroot authenticator and deploy hook in /etc/letsencrypt/renewal/app.example.com.conf
sudo certbot reconfigure --cert-name app.example.com \
  --webroot -w /var/www/certbot \
  --deploy-hook "systemctl reload nginx"

# Verify future renewals work live with zero downtime
sudo certbot renew --dry-run
```

## Verify

```sh
curl -I http://app.example.com/                      # 301 -> https://
curl -I --http2 https://app.example.com/             # HTTP/2 + Alt-Svc: h3=":443"
curl -I --http3-only https://app.example.com/        # HTTP/3 over QUIC v1
```
