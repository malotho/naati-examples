# WordPress + PHP-FPM + MariaDB on naati (1-Line Migration)

Adapted from the official [DigitalOcean WordPress + Docker Compose](https://www.digitalocean.com/community/tutorials/how-to-install-wordpress-with-docker-compose) / [Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker](https://github.com/Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker) HTTP setup (MIT License).

This example keeps the upstream [`nginx-conf/nginx.conf`](nginx-conf/nginx.conf) **completely unchanged** — including IPv4/IPv6 `listen 80`, `try_files $uri $uri/ /index.php$is_args$args`, `fastcgi_pass wordpress:9000`, `include fastcgi_params` (provided directly by `naati`), `client_max_body_size 200M`, static asset caching (`expires max`), and `location ~ /\.ht { deny all; }`.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   webserver:
     depends_on:
       - wordpress
-    image: nginx:1.21-alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d
```

> Allow ~10–15 seconds on first boot while MariaDB initializes and WordPress populates its shared volume.

Open `http://localhost:8080/` in your browser to run the WordPress installer and use the live site.

Verify drop-in CLI and behavior:

```sh
# 1. Config check & zero-downtime reload work with the standard `nginx` CLI
docker exec wp-webserver nginx -t
docker exec wp-webserver nginx -s reload

# 2. WordPress PHP-FPM response + proper MIME types for CSS/JS/SVG
curl -i http://localhost:8080/
curl -I http://localhost:8080/wp-admin/css/install.min.css

# 3. .htaccess is blocked with 403
curl -I http://localhost:8080/.htaccess
```

## Cleanup

```sh
docker compose down -v
```
