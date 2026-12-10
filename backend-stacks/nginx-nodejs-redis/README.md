# NGINX Reverse Proxy + Node.js + Redis on naati (1-Line Migration)

Adapted directly from Docker's official [docker/awesome-compose/nginx-nodejs-redis](https://github.com/docker/awesome-compose/tree/master/nginx-nodejs-redis) sample (CC0 1.0 Universal).

This example keeps the upstream [`nginx/nginx.conf`](nginx/nginx.conf) **completely unchanged** — load-balancing HTTP traffic round-robin across two Node.js (`web1`, `web2`) containers backed by Redis.

## The 1-Line Migration

In [`nginx/Dockerfile`](nginx/Dockerfile):

```diff
-FROM nginx:1.30-alpine
+FROM ghcr.io/malotho/naati:0.1.11
 RUN rm /etc/nginx/conf.d/default.conf
 COPY nginx.conf /etc/nginx/conf.d/default.conf
```

## Quickstart

```sh
docker compose up -d --build
```

Then verify round-robin load balancing and drop-in CLI compatibility:

```sh
# 1. Config check & reload work with the standard `nginx` CLI
docker compose exec nginx nginx -t
docker compose exec nginx nginx -s reload

# 2. Requests alternate between web1 and web2 while incrementing the Redis counter
curl -s http://localhost/ && echo
curl -s http://localhost/ && echo
curl -s http://localhost/ && echo
```

## Cleanup

```sh
docker compose down
```
