# Bare-Metal LEMP Stack (PHP-FPM Unix Socket + `fastcgi_cache`, No Docker)

A production Linux VPS **LEMP** (Linux + NGINX/naati + MariaDB + PHP-FPM) virtual host using a **Unix domain socket** (`unix:/run/php/php8.3-fpm.sock`), **FastCGI microcaching** (`fastcgi_cache` with bypass rules for admin/POST/cookies), brute-force rate limiting on `/wp-login.php` (`limit_req_zone`), and built-in `brotli_static` (requires third-party `ngx_brotli` on stock NGINX).

## Installing on a Linux Server (Debian / Ubuntu)

1. Install `naati` + `naati-nginx-compat` (see [`../ubuntu-deb-swap/`](../ubuntu-deb-swap/)) alongside `php8.3-fpm` and `mariadb-server`:

```sh
sudo apt-get install -y php8.3-fpm php8.3-mysql mariadb-server
```

2. Align the worker user with Debian/Ubuntu's `php8.3-fpm` socket owner (`www-data`), create a test site and writable cache directory, replace `/etc/nginx/conf.d/default.conf`, validate, and reload:

```sh
sudo sed -i 's/^user[[:space:]]\+nginx;/user www-data;/' /etc/nginx/nginx.conf
sudo mkdir -p /var/www/site /var/cache/nginx/php_cache
printf '<?php echo "naati + PHP-FPM OK at " . date("c") . "\\n"; ?>\n' | sudo tee /var/www/site/index.php >/dev/null
sudo chown -R www-data:www-data /var/www/site /var/cache/nginx/php_cache

sudo cp etc/nginx/conf.d/site.conf /etc/nginx/conf.d/default.conf
sudo nginx -t
sudo systemctl reload nginx
```

> **Migrating an existing NGINX cache:** Clear `/var/cache/nginx/php_cache` before cutting over — naati uses its own crash-safe on-disk cache format (`GNXC`).

## Verify

```sh
# First PHP GET request returns MISS, second returns HIT from naati's fastcgi_cache
curl -sS -D - -o /dev/null http://localhost/ | grep -i -E '^HTTP/|x-fastcgi-cache'
curl -sS -D - -o /dev/null http://localhost/ | grep -i -E '^HTTP/|x-fastcgi-cache'

# .htaccess is denied with 403
curl -sSI http://localhost/.htaccess | head -n 4
```
