# Layer-4 TCP Stream Proxy (`stream {}`) for Redis on naati (1-Line Migration)

Modeled on the standard [NGINX TCP/UDP `stream` proxy configuration](https://nginx.org/en/docs/stream/ngx_stream_proxy_module.html).

Demonstrates **naati's** built-in `--with-stream` Layer-4 TCP proxy forwarding raw RESP protocol traffic on port `6380` to a Redis backend on `6379`.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   stream-proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d
```

Verify raw TCP Redis traffic flowing **through naati** on port `6380`:

```sh
docker compose exec stream-proxy nginx -t
docker compose exec stream-proxy nginx -s reload
docker compose exec redis redis-cli -h stream-proxy -p 6380 PING
docker compose exec redis redis-cli -h stream-proxy -p 6380 SET greeting "hello-from-naati-stream"
docker compose exec redis redis-cli -h stream-proxy -p 6380 GET greeting
```

## Cleanup

```sh
docker compose down
```
