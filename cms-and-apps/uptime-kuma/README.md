# Uptime Kuma (Real-Time WebSocket Dashboard) behind naati (1-Line Migration)

Modeled on the official [Uptime Kuma NGINX Reverse Proxy guide](https://github.com/louislam/uptime-kuma/wiki/Reverse-Proxy#nginx).

Runs **Uptime Kuma** behind **naati** with long-lived WebSocket / Socket.IO proxying (`proxy_http_version 1.1`, `Upgrade`/`Connection`, and extended read/send timeouts).

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d
```

Open `http://localhost:8080/` in your browser to see Uptime Kuma's live WebSocket UI, then verify:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -I http://localhost:8080/
```

## Cleanup

```sh
docker compose down -v
```
