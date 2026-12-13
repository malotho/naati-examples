# Go gRPC Gateway (`grpc_pass`) on naati (1-Line Migration)

Modeled on the standard [NGINX HTTP/2 gRPC reverse-proxy pattern](https://nginx.org/en/docs/http/ngx_http_grpc_module.html).

Proxies real HTTP/2 **gRPC** (`grpc.health.v1.Health/Check`) RPCs through **naati** (`http2 on; grpc_pass grpc://grpc_backends;`) with upstream HTTP/2 `keepalive` pooling to a compiled Go gRPC server.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d --build
```

Run a real gRPC RPC **through naati** (using the built-in `-check` client in the `backend` image):

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
docker compose exec backend grpc-demo -check proxy:50051 -service naati.demo
```

Expected output:

```text
gRPC Health/Check(naati.demo) via proxy:50051 -> SERVING
```

## Cleanup

```sh
docker compose down
```
