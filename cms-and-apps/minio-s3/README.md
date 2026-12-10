# MinIO S3 Object Storage & Console behind naati (1-Line Migration)

Modeled on the official [MinIO NGINX Proxy documentation](https://min.io/docs/minio/linux/integrations/setup-nginx-proxy-with-minio.html).

Exposes both the **MinIO S3 API** (`:9000`) and the **MinIO Web Console** (`:9001`) behind **naati**, exercising dual `least_conn` upstreams with `keepalive`, `ignore_invalid_headers off`, `client_max_body_size 0`, unbuffered streaming (`proxy_buffering off`, `proxy_request_buffering off`, `chunked_transfer_encoding off`), and WebSocket upgrades for the Console.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d
```

Open `http://localhost:9001/` for the MinIO Console (`minioadmin` / `minioadmin123`), and verify the S3 API health endpoint on port `9000`:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -i http://localhost:9000/minio/health/live
curl -I http://localhost:9001/
```

## Cleanup

```sh
docker compose down -v
```
