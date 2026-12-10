# Nextcloud (PHP-FPM) + MariaDB + Redis on naati (1-Line Migration)

Modeled on the standard [Nextcloud NGINX administration guide](https://docs.nextcloud.com/server/latest/admin_manual/installation/nginx.html) for `nextcloud:fpm-alpine`.

Exercises dynamic Docker DNS resolution (`resolver 127.0.0.11` + `upstream zone ... resolve`), `map` variables, additive `types { text/javascript mjs; }`, nested `/.well-known/carddav` and `caldav` redirects, `fastcgi_pass` with `fastcgi_split_path_info` and `include fastcgi_params`, `fastcgi_hide_header X-Powered-By`, `gzip`, and strict `nosniff` security headers.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   web:
-    image: nginx:alpine-slim
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d
```

> Allow ~15–20 seconds on first boot while MariaDB initializes and `nextcloud:fpm-alpine` populates `/var/www/html`.

Open `http://localhost:8080/` in your browser to see the Nextcloud setup screen, and verify:

```sh
# 1. Config check & reload
docker compose exec web nginx -t
docker compose exec web nginx -s reload

# 2. Nextcloud PHP-FPM response + CalDAV/CardDAV redirect + blocked internal path
curl -I http://localhost:8080/
curl -I http://localhost:8080/.well-known/carddav
curl -I http://localhost:8080/config/config.php
```

## Cleanup

```sh
docker compose down -v
```
