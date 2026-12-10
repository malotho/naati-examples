# ASP.NET Core (.NET) + MariaDB behind naati (1-Line Migration)

Adapted directly from Docker's official [docker/awesome-compose/nginx-aspnet-mysql](https://github.com/docker/awesome-compose/tree/master/nginx-aspnet-mysql) sample (CC0 1.0 Universal).

This example keeps the upstream [`proxy/conf`](proxy/conf) **completely unchanged** — reverse-proxying HTTP traffic to a compiled ASP.NET Core 10 Kestrel backend connected to MariaDB.

## The 1-Line Migration

In [`proxy/Dockerfile`](proxy/Dockerfile):

```diff
-FROM nginx:1.30-alpine
+FROM ghcr.io/malotho/naati:0.1.11
 COPY conf /etc/nginx/conf.d/default.conf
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

# 2. ASP.NET Core returns seeded database titles through naati
curl -sS http://localhost/
```

## Cleanup

```sh
docker compose down -v
```
