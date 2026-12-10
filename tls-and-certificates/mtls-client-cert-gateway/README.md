# Mutual TLS (mTLS) Client-Certificate API Gateway on naati (1-Line Migration)

A zero-trust service-to-service **mTLS** gateway using `ssl_verify_client on;` and `ssl_client_certificate`. Requests without a CA-signed client certificate are rejected with `400 No required SSL certificate was sent`; authenticated clients have `$ssl_client_verify`, `$ssl_client_s_dn`, and `$ssl_client_serial` forwarded to the upstream backend.

## The 1-Line Migration

In [`Dockerfile`](Dockerfile):

```diff
-FROM nginx:1.30-alpine
+FROM ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d --build
```

Extract the build-time dev CA and client keypair from the container and test both unauthenticated and mTLS-authenticated requests (demo convenience only — in production, mount `ca.crt`/`server.crt`/`server.key` via secrets and never bake client private keys into server images):

```sh
docker compose exec gateway nginx -t
docker compose exec gateway nginx -s reload

mkdir -p /tmp/mtls-certs
docker compose cp gateway:/etc/nginx/certs/ca.crt /tmp/mtls-certs/ca.crt
docker compose cp gateway:/etc/nginx/certs/client.crt /tmp/mtls-certs/client.crt
docker compose cp gateway:/etc/nginx/certs/client.key /tmp/mtls-certs/client.key

# 1. Without a client cert -> 400 rejected by naati mTLS
curl -sS --cacert /tmp/mtls-certs/ca.crt -D - -o /dev/null https://localhost:8443/

# 2. With valid CA-signed client cert -> 200 OK with client DN forwarded
curl -sS --cacert /tmp/mtls-certs/ca.crt \
  --cert /tmp/mtls-certs/client.crt \
  --key /tmp/mtls-certs/client.key \
  https://localhost:8443/
```

## Cleanup

```sh
docker compose down
rm -rf /tmp/mtls-certs
```
