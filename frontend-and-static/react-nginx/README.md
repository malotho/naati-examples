# Multi-Stage React SPA on naati (1-Line Migration)

Adapted directly from Docker's official [docker/awesome-compose/react-nginx](https://github.com/docker/awesome-compose/tree/master/react-nginx) sample (CC0 1.0 Universal).

This example keeps the upstream [`.nginx/nginx.conf`](.nginx/nginx.conf) and `ENTRYPOINT ["nginx", "-g", "daemon off;"]` **completely unchanged** — building a production React bundle in a multi-stage `Dockerfile` and serving it with client-side SPA routing (`try_files $uri /index.html =404`).

## The 1-Line Migration

In [`Dockerfile`](Dockerfile):

```diff
 # 2. For Nginx setup
-FROM nginx:alpine
+FROM ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d --build
```

Then verify:

```sh
# 1. Config check & reload work with the standard `nginx` CLI
docker exec frontend nginx -t
docker exec frontend nginx -s reload

# 2. Root and client-side SPA routes both return 200 OK with the React app
curl -i http://localhost/
curl -i http://localhost/dashboard/settings
```

## Cleanup

```sh
docker compose down
```
