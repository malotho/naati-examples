# API Gateway: `proxy_cache` + `limit_req` + `stub_status` on naati (1-Line Migration)

Modeled on the standard [NGINX API Gateway caching & rate-limiting configuration](https://nginx.org/en/docs/http/ngx_http_limit_req_module.html).

Exercises **naati's** lock-free shared-memory zones (`limit_req_zone`, `limit_conn_zone`), on-disk HTTP cache (`proxy_cache_path` with `X-Cache-Status: MISS` → `HIT`), upstream `keepalive`, and live metrics via `stub_status`.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   gateway:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d
```

Verify caching (`MISS` then `HIT`), rate limiting (`200` then `429`), and `stub_status`:

```sh
docker compose exec gateway nginx -t
docker compose exec gateway nginx -s reload

# 1. Disk HTTP proxy_cache: first request MISS, second request HIT
curl -sS -D - -o /dev/null http://localhost:8080/cached/item | grep -i -E '^HTTP/|x-cache-status'
curl -sS -D - -o /dev/null http://localhost:8080/cached/item | grep -i -E '^HTTP/|x-cache-status'

# 2. Shared-memory rate limiting: burst of 6 rapid requests triggers 429 Too Many Requests
for i in 1 2 3 4 5 6; do
  curl -s -o /dev/null -w "req $i -> %{http_code}\n" http://localhost:8080/limited/ping
done

# 3. Built-in stub_status counters
curl -sS http://localhost:8080/nginx_status
```

## Cleanup

```sh
docker compose down
```
