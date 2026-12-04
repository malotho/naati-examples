# `acme.sh` Wildcard DNS-01 (`*.example.com`) + OCSP Stapling on naati (No Docker)

For **wildcard certificates (`*.example.com`)** or internal/firewalled servers where port `80` cannot be exposed for HTTP-01 challenges, [`acme.sh`](https://github.com/acmesh-official/acme.sh) issues Let's Encrypt / ZeroSSL certificates via **DNS-01** API hooks (Cloudflare, Route53, DigitalOcean, etc.) and automatically reloads **naati** via `--reloadcmd "systemctl reload nginx"`.

## Setup on a Linux Server

1. Install `naati` + `naati-nginx-compat` (see [`../../bare-metal-and-edge/ubuntu-deb-swap/`](../../bare-metal-and-edge/ubuntu-deb-swap/)).
2. As `root` (so `acme.sh` can write `/etc/nginx/certs/example.com/` and execute `systemctl reload nginx` on renewal), issue and install a wildcard certificate with `acme.sh` (example using Cloudflare DNS API — see `acme.sh` docs for 150+ DNS providers):

```sh
sudo -i
mkdir -p /etc/nginx/certs/example.com

export CF_Token="your-cloudflare-dns-api-token"
acme.sh --issue --dns dns_cf -d example.com -d '*.example.com' --keylength ec-256

acme.sh --install-cert -d example.com --ecc \
  --fullchain-file /etc/nginx/certs/example.com/fullchain.pem \
  --key-file       /etc/nginx/certs/example.com/privkey.pem \
  --ca-file        /etc/nginx/certs/example.com/ca.pem \
  --reloadcmd      "systemctl reload nginx"
exit
```

3. Deploy [`etc/nginx/conf.d/wildcard.conf`](etc/nginx/conf.d/wildcard.conf) (replacing `example.com`), validate, and reload:

```sh
sudo cp etc/nginx/conf.d/wildcard.conf /etc/nginx/conf.d/wildcard.conf
sudo rm -f /etc/nginx/conf.d/default.conf
sudo nginx -t
sudo systemctl reload nginx
```

## Verify

> **OCSP stapling note:** `acme.sh` uses ZeroSSL by default (which serves OCSP responder URLs). If you pass `--server letsencrypt`, note that Let's Encrypt retired OCSP in 2025 so `ssl_stapling` will log an ignored warning and can be removed. On naati, staple fetching begins on the first handshake, so run `openssl s_client -status` a second time to observe the cached stapled response.

```sh
openssl s_client -connect app.example.com:443 -servername app.example.com -status </dev/null | grep -E 'subject=|OCSP Response Status'
curl -I --http2 https://app.example.com/
```
