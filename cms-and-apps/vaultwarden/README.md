# Vaultwarden (Rust Password Manager + WebSockets) behind naati (1-Line Migration)

Modeled on the official [Vaultwarden NGINX proxy example](https://github.com/dani-garcia/vaultwarden/wiki/Proxy-examples#nginx).

Runs **Vaultwarden** (lightweight Rust Bitwarden-compatible server) behind **naati** with `client_max_body_size 128M`, upstream `keepalive`, and WebSocket proxying for live vault sync (`/notifications/hub`).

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

Open `http://localhost:8080/` for the Vaultwarden web vault, then verify:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -fsS http://localhost:8080/alive && echo
curl -I http://localhost:8080/
```

## Cleanup

```sh
docker compose down -v
```
