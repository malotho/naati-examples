# Hugo Static Site + Built-In `brotli_static` on naati

A multi-stage **Hugo** static site build that precompresses HTML and CSS into `.br` (Brotli level 11) and `.gz` (Gzip level 9) at image build time and serves them with **naati's built-in `brotli_static`**.

Stock NGINX requires compiling the external `ngx_brotli` C module to use `brotli_static on;`. **naati** ships `brotli_static` out of the box alongside `gzip_static` and `open_file_cache`.

## The 1-Line Migration

In [`Dockerfile`](Dockerfile):

```diff
# requires custom ngx_brotli build for brotli_static
-FROM nginx:alpine
+FROM ghcr.io/malotho/naati:0.1.12
```

> **Note:** Unlike reversible 1-line swaps, stock `nginx:alpine` fails to start with `[emerg] unknown directive "brotli_static"` unless `ngx_brotli` is compiled; **naati** ships `brotli_static` built in.

## Quickstart

```sh
docker compose up -d --build
```

Verify content negotiation (`br` vs `gzip` vs plain):

```sh
docker compose exec site nginx -t
docker compose exec site nginx -s reload

# Precompressed Brotli (zero runtime CPU)
curl -sSI -H 'Accept-Encoding: br' http://localhost:8080/ | grep -i -E 'content-encoding|vary|content-type'

# Precompressed Gzip fallback
curl -sSI -H 'Accept-Encoding: gzip' http://localhost:8080/ | grep -i -E 'content-encoding|vary|content-type'

# Immutable CSS asset with Brotli
curl -sSI -H 'Accept-Encoding: br' http://localhost:8080/assets/style.css | grep -i -E 'content-encoding|cache-control|content-type'
```

## Cleanup

```sh
docker compose down
```
