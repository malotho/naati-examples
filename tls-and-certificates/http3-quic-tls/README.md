# TLS 1.3 + HTTP/2 + HTTP/3 (QUIC v1) Edge on naati (1-Line Migration)

Modeled on the official [NGINX HTTP/3 & QUIC guide](https://nginx.org/en/docs/http/ngx_http_v3_module.html).

Serves **TLS 1.3 + HTTP/2** on TCP `443` and **HTTP/3 (QUIC v1)** with Linux UDP GSO on UDP `443`, advertising `Alt-Svc: h3=":8443"; ma=86400`, exposing `$server_protocol` and `$http3` response headers, and serving precompressed Brotli via `brotli_static on;`.

## The 1-Line Migration

In [`Dockerfile`](Dockerfile):

```diff
-FROM nginx:1.30-alpine   # omit brotli_static (or build ngx_brotli) on stock NGINX
+FROM ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d --build
```

Verify TLS 1.3, HTTP/2, HTTP/3 (if your `curl` has HTTP/3 support), and Brotli:

```sh
docker compose exec edge nginx -t
docker compose exec edge nginx -s reload

# HTTP/2 over TLS 1.3 + Alt-Svc advertisement + Brotli
curl -kI --http2 -H 'Accept-Encoding: br' https://localhost:8443/

# HTTP/3 over QUIC v1 (requires curl built with HTTP/3)
curl -kI --http3-only https://localhost:8443/
```

## Cleanup

```sh
docker compose down
```
