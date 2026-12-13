# Ghost CMS behind naati (1-Line Migration)

Modeled on the standard [Ghost NGINX reverse-proxy deployment](https://ghost.org/docs/config/).

Runs the Node.js **Ghost 5** publishing platform (`ghost:5-alpine`) behind **naati** with upstream HTTP/1.1 keepalive pooling, `X-Forwarded-*` headers, `client_max_body_size 50m`, and `gzip`.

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

Open `http://localhost:8080/` for the live Ghost publication (and `http://localhost:8080/ghost/` for the admin panel), then verify:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -I http://localhost:8080/
```

## Cleanup

```sh
docker compose down -v
```
