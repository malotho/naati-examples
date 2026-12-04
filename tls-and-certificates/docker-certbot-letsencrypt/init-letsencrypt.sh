#!/bin/sh
# Bootstrap Let's Encrypt certificates for Docker Compose + naati without
# chicken-and-egg startup failures (modeled on the classic nginx-certbot flow).
set -eu

DOMAIN="${DOMAIN:-}"
EMAIL="${EMAIL:-}"
STAGING="${STAGING:-1}" # Set STAGING=0 for production Let's Encrypt certs

if [ -z "$DOMAIN" ] || [ "$DOMAIN" = "example.com" ]; then
  echo "Usage: DOMAIN=app.yourdomain.com EMAIL=ops@yourdomain.com STAGING=1 ./init-letsencrypt.sh" >&2
  exit 1
fi

case "$DOMAIN" in
  */*|*..*|*[!A-Za-z0-9.-]*)
    echo "Error: invalid DOMAIN '$DOMAIN' (only letters, digits, dots, and hyphens are allowed)" >&2
    exit 1
    ;;
esac

mkdir -p ./data/certbot/conf ./data/certbot/www

echo "### 1. Creating temporary self-signed certificate for $DOMAIN ..."
# Run inside the certbot container so root-owned renewal directories from prior
# runs (e.g., STAGING=1 -> STAGING=0) can be replaced cleanly on Linux hosts.
DOMAIN="$DOMAIN" docker compose run --rm --entrypoint sh certbot -c \
  'rm -rf "/etc/letsencrypt/live/$1" "/etc/letsencrypt/archive/$1" "/etc/letsencrypt/renewal/$1.conf" && \
   mkdir -p "/etc/letsencrypt/live/$1" && \
   openssl req -x509 -nodes -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -days 1 \
     -keyout "/etc/letsencrypt/live/$1/privkey.pem" \
     -out "/etc/letsencrypt/live/$1/fullchain.pem" \
     -subj "/CN=$1"' -- "$DOMAIN"

echo "### 2. Starting naati proxy (with temporary certificate) ..."
DOMAIN="$DOMAIN" docker compose up -d --force-recreate proxy

# Wait until naati has finished template rendering and loaded the temporary cert
# before removing it from disk.
echo "### Waiting for naati proxy to load configuration ..."
READY=0
for _ in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  if docker compose exec -T proxy sh -c 'test -s /run/nginx.pid && kill -0 "$(cat /run/nginx.pid)"' >/dev/null 2>&1; then
    READY=1
    break
  fi
  sleep 1
done
if [ "$READY" != "1" ]; then
  echo "Error: naati proxy did not become ready within 15s" >&2
  docker compose logs --tail 30 proxy >&2
  exit 1
fi

echo "### 3. Removing temporary certificate before requesting real ACME cert ..."
DOMAIN="$DOMAIN" docker compose run --rm --entrypoint sh certbot -c \
  'rm -rf "/etc/letsencrypt/live/$1" "/etc/letsencrypt/archive/$1" "/etc/letsencrypt/renewal/$1.conf"' -- "$DOMAIN"

echo "### 4. Requesting Let's Encrypt certificate via ACME HTTP-01 webroot ..."
set -- certonly --webroot -w /var/www/certbot -d "$DOMAIN" --agree-tos --non-interactive --force-renewal
if [ "$STAGING" != "0" ]; then
  set -- "$@" --staging
fi
if [ -n "$EMAIL" ]; then
  set -- "$@" --email "$EMAIL"
else
  set -- "$@" --register-unsafely-without-email
fi

DOMAIN="$DOMAIN" docker compose run --rm --entrypoint certbot certbot "$@"

echo "### 5. Reloading naati with the newly issued certificate ..."
docker compose exec -T proxy nginx -s reload
echo "### Done! Automated 12h Certbot renewal + 6h naati reload loop are ready."
