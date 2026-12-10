# Microservices API Gateway (Routing + `mirror` Shadow Traffic + Canary + CORS) on naati

A multi-service API gateway demonstrating:
- **Path-based routing** (`/api/v1/users` vs `/api/v1/orders`) with upstream `keepalive`
- **Header-driven canary routing** (`map $http_x_canary $orders_upstream` routing `X-Canary: true` to `orders-v2-canary`)
- **Live traffic shadowing (`mirror /_shadow;`)** duplicating every `/api/v1/orders` request asynchronously to `shadow-svc` without adding client latency
- **CORS preflight (`OPTIONS` → `204`)**

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   gateway:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d
```

Verify path routing, canary split, live traffic mirroring, and CORS preflight:

```sh
docker compose exec gateway nginx -t
docker compose exec gateway nginx -s reload

# 1. Path routing + CORS preflight
curl -sS http://localhost:8080/api/v1/users
curl -sSI -X OPTIONS http://localhost:8080/api/v1/users | grep -i -E '^HTTP/|access-control'

# 2. Default vs canary routing on /api/v1/orders (both mirrored to shadow-svc)
curl -sS http://localhost:8080/api/v1/orders
curl -sS -H 'X-Canary: true' http://localhost:8080/api/v1/orders

# 3. Confirm shadow-svc received the mirrored requests
curl -sS http://localhost:8080/shadow-stats
```

## Cleanup

```sh
docker compose down
```
