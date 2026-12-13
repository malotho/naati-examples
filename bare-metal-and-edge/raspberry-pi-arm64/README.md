# Raspberry Pi (ARM64) Home-Lab & Edge Appliance (Native `.deb`, No Docker)

**naati** ships native **`arm64`** `.deb` packages and multi-arch `linux/arm64` containers using a **pre-allocated fixed-slab memory model** (no dynamic per-request heap churn), making it a strong fit for **Raspberry Pi 4 / Pi 5 / Pi Zero 2 W** (64-bit Raspberry Pi OS) and ARM64 edge gateways.

Because slabs are reserved up front, idle RSS on Debian 12 ARM64 (`worker_processes 2; worker_connections 512;`) is **~6.6-8.1 MiB per worker** (**~20.5-22.0 MiB** total steady state for 1 master + 2 workers, ~143 GiB VSZ reservation, vs ~8.6 MiB for stock Debian 12 `nginx` 1.22.1), and memory usage stays flat under high concurrency (where naati uses 6x-18x less RAM than NGINX).

This config tunes naati for low-RAM, microSD-backed ARM64 boards:
- `worker_processes 2;` and `worker_connections 512;` for tiny memory footprint
- Buffered access logs (`buffer=64k flush=30s`) to minimize SD-card wear
- Built-in `brotli_static on;` and `open_file_cache`
- Virtual hosts for a local dashboard (`pi.local` / `localhost`) and **Home Assistant** (`homeassistant.local`) with WebSocket support via `map`

## Native Install on 64-bit Raspberry Pi OS (Debian Bookworm / Trixie)

```sh
VER="0.1.12"
curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati_${VER}_arm64.deb"
curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati-nginx-compat_${VER}_all.deb"

sudo apt-get install -y "./naati_${VER}_arm64.deb" "./naati-nginx-compat_${VER}_all.deb"

sudo mkdir -p /var/www/homelab
printf '<h1>Raspberry Pi ARM64 powered by naati</h1>\n' | sudo tee /var/www/homelab/index.html >/dev/null
sudo cp etc/nginx/nginx.conf /etc/nginx/nginx.conf
sudo cp etc/nginx/conf.d/homelab.conf /etc/nginx/conf.d/default.conf

sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx
```

## Verify on Raspberry Pi

```sh
curl -sS http://localhost/healthz
curl -sS http://localhost/
ps -o pid,rss,vsz,comm -C nginx,naati
```

> **Stock Debian `nginx` baseline note:** `etc/nginx/nginx.conf` uses `brotli_static on;` and `user nginx;`. **naati** ships `brotli_static` built in and defaults to `nginx`, whereas stock Debian 12 `nginx` requires `sudo apt-get install -y libnginx-mod-http-brotli-static`, `include /etc/nginx/modules-enabled/*.conf;`, and ensuring the `nginx` user exists (or switching `user www-data;`).
