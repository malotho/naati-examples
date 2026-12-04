# naati Drop-In Migration Examples

Real-world NGINX deployments adapted from upstream open-source repositories, migrated to [**naati**](https://github.com/malotho/naati) (`ghcr.io/malotho/naati:0.1.9`) with **zero changes to `nginx.conf`** and a **single-line web-server image swap**.

[naati Repository](https://github.com/malotho/naati) · [Documentation](https://malotho.github.io/naati/) · [Migrating from NGINX](https://malotho.github.io/naati/docs/getting-started/migrating-from-nginx/) · [Releases](https://github.com/malotho/naati/releases)

> **Note:** `nginx-nodejs-redis` and `react-nginx` both bind host port `80` (matching upstream `docker/awesome-compose`). Run `docker compose down` before switching between them.

| Example | Upstream Source | Workload Exercised | The 1-Line Change |
|---|---|---|---|
| [`wordpress-nginx/`](wordpress-nginx/) | [DigitalOcean Guide](https://www.digitalocean.com/community/tutorials/how-to-install-wordpress-with-docker-compose) / [wordpress-nginx-fpm-mysql-docker](https://github.com/Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker) | WordPress + PHP-FPM (`fastcgi_pass`, `include fastcgi_params`), `try_files` permalinks, static asset caching + MIME types, `.htaccess` deny | `image: nginx:1.21-alpine` → `image: ghcr.io/malotho/naati:0.1.9` |
| [`nginx-nodejs-redis/`](nginx-nodejs-redis/) | [docker/awesome-compose/nginx-nodejs-redis](https://github.com/docker/awesome-compose/tree/master/nginx-nodejs-redis) | Reverse proxy & round-robin `upstream` load balancing across Node.js containers + Redis | `FROM nginx:1.30-alpine` → `FROM ghcr.io/malotho/naati:0.1.9` |
| [`react-nginx/`](react-nginx/) | [docker/awesome-compose/react-nginx](https://github.com/docker/awesome-compose/tree/master/react-nginx) | Multi-stage Docker build, static SPA (`try_files`), `/usr/share/nginx/html`, CSS/JS/SVG MIME types, `ENTRYPOINT ["nginx", "-g", "daemon off;"]` | `FROM nginx:alpine` → `FROM ghcr.io/malotho/naati:0.1.9` |

## What Each Example Verifies

All three examples keep their upstream NGINX configs untouched and verify:

- Container startup with the official `nginx` layout (`/etc/nginx/conf.d/`, `/etc/nginx/mime.types`, `/etc/nginx/fastcgi_params`, `/usr/share/nginx/html`, `/usr/sbin/nginx -> /usr/sbin/naati`)
- `nginx -t` config validation and `nginx -s reload` zero-downtime reloads inside the running container
- Real browser rendering and interactive usage across FastCGI (WordPress), reverse proxy load balancing (Node.js + Redis), and static SPA routing (React)

## License & Attribution

- Repository documentation and integration files: [Apache License 2.0](LICENSE)
- `nginx-nodejs-redis/` and `react-nginx/`: adapted from [`docker/awesome-compose`](https://github.com/docker/awesome-compose) (CC0 1.0 Universal)
- `wordpress-nginx/`: adapted from [`Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker`](https://github.com/Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker) ([MIT License](wordpress-nginx/LICENSE))
