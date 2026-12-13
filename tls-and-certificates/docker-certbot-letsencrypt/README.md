# Docker Compose + Certbot (Let's Encrypt Auto-Renewal) on naati

Modeled on the classic [`wmnnd/nginx-certbot`](https://github.com/wmnnd/nginx-certbot) Docker Compose pattern.

Runs **naati** alongside a **`certbot/certbot`** sidecar sharing `/var/www/certbot` (ACME HTTP-01 webroot) and `/etc/letsencrypt`, with:
- Zero chicken-and-egg bootstrap via [`init-letsencrypt.sh`](init-letsencrypt.sh) (temporary cert → start naati → ACME HTTP-01 issuance → `nginx -s reload`)
- Dynamic `${DOMAIN}` rendering via `/etc/nginx/templates/default.conf.template` (`envsubst`)
- Automatic 12-hour `certbot renew` sidecar + 6-hour zero-downtime `nginx -s reload` loop
- **TLS 1.2/1.3**, **HTTP/2**, **HTTP/3 (QUIC v1)**, and HSTS out of the box

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart (Production Domain)

Point DNS for `app.example.com` to your server (ports `80/tcp`, `443/tcp`, `443/udp` open), then run:

```sh
# Test against Let's Encrypt staging first (STAGING=1 default), then STAGING=0 for production
chmod +x init-letsencrypt.sh
DOMAIN=app.example.com EMAIL=ops@example.com STAGING=1 ./init-letsencrypt.sh

# Start the full stack including the auto-renewal sidecar
DOMAIN=app.example.com docker compose up -d
```

## Local Dry-Run (Without a Public Domain)

You can test the template, HTTP→HTTPS redirect, ACME webroot path, and TLS/HTTP2 locally using a self-signed cert:

```sh
mkdir -p data/certbot/conf/live/localhost data/certbot/www/.well-known/acme-challenge
openssl req -x509 -nodes -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -days 1 \
  -keyout data/certbot/conf/live/localhost/privkey.pem \
  -out data/certbot/conf/live/localhost/fullchain.pem \
  -subj "/CN=localhost"
printf 'acme-challenge-ok\n' > data/certbot/www/.well-known/acme-challenge/test-token

DOMAIN=localhost docker compose up -d proxy app
docker compose exec proxy nginx -t
curl -sS http://localhost/.well-known/acme-challenge/test-token
curl -kI --http2 https://localhost/
```

## Cleanup

```sh
docker compose down
rm -rf data/   # on Linux, use: sudo rm -rf data/ (certbot writes files as root)
```
