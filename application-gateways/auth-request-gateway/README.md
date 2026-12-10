# Zero-Trust Auth API Gateway (`auth_request` + `auth_request_set`) on naati

Modeled on the standard [NGINX `ngx_http_auth_request_module` gateway pattern](https://nginx.org/en/docs/http/ngx_http_auth_request_module.html) (used with oauth2-proxy, Authelia, and custom JWT/token introspectors).

Every `/api/` request triggers an internal subrequest (`auth_request /_auth;`) against the `auth` service. Invalid or missing tokens are rejected with **`401 Unauthorized`** before ever reaching `backend`; valid tokens pass `X-Auth-User` and `X-Auth-Role` upstream via `auth_request_set`.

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

Verify unauthenticated rejection (`401`) and authenticated header forwarding (`200` + JSON):

```sh
docker compose exec gateway nginx -t
docker compose exec gateway nginx -s reload

# 1. Missing token -> 401 Unauthorized
curl -i http://localhost:8080/api/profile

# 2. Valid bearer token -> 200 OK with X-Auth-User & X-Auth-Role forwarded
curl -sS -H 'Authorization: Bearer demo-token-alice' http://localhost:8080/api/profile
```

## Cleanup

```sh
docker compose down
```
