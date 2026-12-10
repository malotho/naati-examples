# Go API + PostgreSQL behind naati (1-Line Migration)

Adapted directly from Docker's official [docker/awesome-compose/nginx-golang-postgres](https://github.com/docker/awesome-compose/tree/master/nginx-golang-postgres) sample (CC0 1.0 Universal).

This example keeps the upstream [`proxy/nginx.conf`](proxy/nginx.conf) **completely unchanged** — reverse-proxying HTTP/1.1 requests to a compiled Go REST API backed by PostgreSQL with Docker Compose secrets and database healthchecks.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d --build
```

Then verify:

```sh
# 1. Config check & reload work with the standard `nginx` CLI
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload

# 2. Go API returns seeded PostgreSQL titles through naati
curl -sS http://localhost/
```

## Cleanup

```sh
docker compose down -v
```
