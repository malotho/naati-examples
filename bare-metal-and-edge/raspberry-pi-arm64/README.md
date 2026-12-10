# Raspberry Pi (ARM64) Home-Lab & Edge Appliance (Native `.deb`, No Docker)

**naati** ships native **`arm64`** `.deb` packages and multi-arch `linux/arm64` containers with **~2 MB RSS per worker** (>50% less RAM than NGINX), making it a great fit for **Raspberry Pi 4 / Pi 5 / Pi Zero 2 W** (64-bit Raspberry Pi OS) and ARM64 edge gateways.

This config tunes naati for low-RAM, microSD-backed ARM64 boards:
- `worker_processes 2;` and `worker_connections 512;` for tiny memory footprint
- Buffered access logs (`buffer=64k flush=30s`) to minimize SD-card wear
- Built-in `brotli_static on;` and `open_file_cache`
- Virtual hosts for a local dashboard (`pi.local` / `localhost`) and **Home Assistant** (`homeassistant.local`) with WebSocket support via `map`

## Native Install on 64-bit Raspberry Pi OS (Debian Bookworm / Trixie)

```sh
VER="0.1.11"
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
