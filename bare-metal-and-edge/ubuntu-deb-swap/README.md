# Debian / Ubuntu Bare-Metal Drop-In Swap (`.deb` + `systemd`, No Docker)

Migrates an existing Debian 12 / Ubuntu 24.04 bare-metal NGINX server, keeping `/etc/nginx/nginx.conf`, `/etc/nginx/sites-available/`, `/etc/nginx/sites-enabled/`, `/var/www/html`, `nginx -t`, `systemctl reload nginx`, and `logrotate` (`SIGUSR1`) completely intact.

## The Drop-In Package Swap

Install the native `naati` binary package plus the `naati-nginx-compat` drop-in shim from [GitHub Releases](https://github.com/malotho/naati/releases). `naati-nginx-compat` replaces distro `nginx` / `nginx-common` while preserving your existing `/etc/nginx/` configs (`postinstall` seeds default templates only when absent; on `.rpm` systems, `%posttrans` handles `/etc/nginx/` seeding while `/etc/naati/*` uses `%config(noreplace)`):

```sh
VER="0.1.12"
ARCH="amd64"   # or arm64

curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati_${VER}_${ARCH}.deb"
curl -fsSLO "https://github.com/malotho/naati/releases/download/v${VER}/naati-nginx-compat_${VER}_all.deb"

# 1. Validate your existing /etc/nginx/nginx.conf before cutover
sudo apt-get install -y "./naati_${VER}_${ARCH}.deb"
sudo naati -t -c /etc/nginx/nginx.conf

# 2. Swap nginx -> naati with zero config edits
sudo apt-get install -y "./naati-nginx-compat_${VER}_all.deb"
sudo systemctl daemon-reload
sudo systemctl enable --now nginx
```

> On Rocky Linux / RHEL 9, install `naati-${VER}-1.x86_64.rpm` (or `.aarch64.rpm`) and `naati-nginx-compat-${VER}-1.noarch.rpm` with `sudo dnf install -y`.

## Verify on Bare Metal

```sh
# Confirm /usr/sbin/nginx points to naati
ls -l /usr/sbin/nginx

# Standard nginx CLI & systemd reload continue to work unchanged
sudo nginx -v
sudo nginx -t
sudo systemctl reload nginx
sudo nginx -s reopen   # SIGUSR1 log rotation

curl -I http://localhost/
```

## Included Reference Configs

- [`etc/nginx/nginx.conf`](etc/nginx/nginx.conf): standard Debian/Ubuntu layout with `sites-enabled/*`
- [`etc/nginx/sites-available/default`](etc/nginx/sites-available/default): virtual host with security headers and static caching

## Rollback

To return to distro `nginx` while keeping your `/etc/nginx/` configs intact:

```sh
sudo apt-get install -y nginx
sudo systemctl daemon-reload
sudo systemctl enable --now nginx
```

On Rocky Linux / RHEL 9:

```sh
sudo dnf install -y --allowerasing nginx
sudo systemctl daemon-reload
sudo systemctl enable --now nginx
```
