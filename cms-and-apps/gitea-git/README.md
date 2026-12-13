# Gitea Self-Hosted Git Server behind naati (1-Line Migration)

Modeled on the official [Gitea NGINX reverse-proxy guide](https://docs.gitea.com/administration/reverse-proxies#nginx).

Runs **Gitea** (self-hosted Go Git forge) behind **naati** with large Git HTTP push support (`client_max_body_size 512M`), WebSocket upgrade headers via `map`, and forwarded client headers.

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

Open `http://localhost:8080/` to see the Gitea web UI, then verify:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -sS -D - -o /dev/null http://localhost:8080/ | head -n 8
```

## Cleanup

```sh
docker compose down -v
```
