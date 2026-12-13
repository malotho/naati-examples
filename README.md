# naati Drop-In Migration Examples

**39 real-world NGINX → [naati](https://github.com/malotho/naati) examples** grouped across **10 categories**, covering self-hosted applications, multi-language backends, static SPAs & Brotli, zero-trust & streaming application gateways, **video / live HLS / audio streaming**, **AI / LLM & RAG gateways**, **Certbot / Let's Encrypt / ACME / mTLS / HTTP/3**, Layer-4/gRPC protocol routers, **Kubernetes & Helm charts**, and **non-Docker bare-metal Linux (`.deb` / `.rpm` / `systemd`) & Raspberry Pi ARM64** deployments.

All container examples are pinned to **`ghcr.io/malotho/naati:0.1.12`** (and `:0.1.12-unprivileged`) with **zero changes to upstream `nginx.conf` files** and a **single-line image or package swap**.

> [!WARNING]
> **Experimental software:** `naati` is experimental (`v0.1.x`) and is **not ready for production use yet**. Use these examples for local testing, staging, and evaluation rather than live production traffic.

[naati Repository](https://github.com/malotho/naati) · [Documentation](https://malotho.github.io/naati/) · [Migrating from NGINX](https://malotho.github.io/naati/docs/getting-started/migrating-from-nginx/) · [Releases](https://github.com/malotho/naati/releases)

## Categories

1. [CMS & Self-Hosted Applications (`cms-and-apps/`)](#1-cms--self-hosted-applications-cms-and-apps) (8 examples)
2. [Multi-Language Backend Stacks (`backend-stacks/`)](#2-multi-language-backend-stacks-backend-stacks) (3 examples)
3. [Frontend SPAs & Precompressed Static (`frontend-and-static/`)](#3-frontend-spas--precompressed-static-frontend-and-static) (2 examples)
4. [Application Gateways (`application-gateways/`)](#4-application-gateways-application-gateways) (4 examples)
5. [Media, Video, Live & Audio Streaming (`media-and-streaming/`)](#5-media-video-live--audio-streaming-media-and-streaming) (4 examples)
6. [AI, LLM & RAG Infrastructure (`ai-and-llm/`)](#6-ai-llm--rag-infrastructure-ai-and-llm) (3 examples)
7. [TLS, Certbot, Let's Encrypt & mTLS (`tls-and-certificates/`)](#7-tls-certbot-lets-encrypt--mtls-tls-and-certificates) (5 examples)
8. [Protocols & Layer-4/Layer-7 Routers (`protocols-and-gateways/`)](#8-protocols--layer-4layer-7-routers-protocols-and-gateways) (3 examples)
9. [Kubernetes & Helm (`kubernetes-and-helm/`)](#9-kubernetes--helm-kubernetes-and-helm) (3 examples)
10. [Bare Metal, `systemd` & Raspberry Pi ARM64: Non-Docker (`bare-metal-and-edge/`)](#10-bare-metal-systemd--raspberry-pi-arm64-non-docker-bare-metal-and-edge) (4 examples)

> **Port note:** Several Docker Compose examples default to host port `80`, `8080`, or `8443` (matching upstream defaults). Run `docker compose down` before switching between examples.

---

## 1. CMS & Self-Hosted Applications (`cms-and-apps/`)

| Example | Application & Stack | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`cms-and-apps/wordpress-nginx/`](cms-and-apps/wordpress-nginx/) | **WordPress** (PHP-FPM + MariaDB) | `fastcgi_pass`, `include fastcgi_params`, `try_files`, `expires max`, `.htaccess` deny | `nginx:1.21-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/nextcloud-fpm/`](cms-and-apps/nextcloud-fpm/) | **Nextcloud** (PHP-FPM + MariaDB + Redis) | Dynamic DNS `resolver` + `upstream zone ... resolve`, `map`, additive `types {}`, `/.well-known/carddav`, `fastcgi_hide_header`, `gzip` | `nginx:alpine-slim` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/ghost-blog/`](cms-and-apps/ghost-blog/) | **Ghost 5 CMS** (Node.js) | `upstream` `keepalive`, `proxy_buffering off`, `X-Forwarded-*`, `client_max_body_size 50m`, `gzip` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/gitea-git/`](cms-and-apps/gitea-git/) | **Gitea** (Go self-hosted Git forge) | Large Git HTTP pushes (`client_max_body_size 512M`), WebSocket `Upgrade` via `map` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/minio-s3/`](cms-and-apps/minio-s3/) | **MinIO S3** (API `:9000` + Console `:9001`) | Dual `least_conn` upstreams, `ignore_invalid_headers off`, unbuffered S3 streaming, Console WebSockets | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/grafana-prometheus/`](cms-and-apps/grafana-prometheus/) | **Grafana + Prometheus** (Observability) | Grafana Live WebSockets (`/api/live/`), subpath routing (`/prometheus/`), `keepalive` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/uptime-kuma/`](cms-and-apps/uptime-kuma/) | **Uptime Kuma** (Status monitor) | Long-lived Socket.IO / WebSocket proxying (`proxy_read_timeout 3600s`) | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`cms-and-apps/vaultwarden/`](cms-and-apps/vaultwarden/) | **Vaultwarden** (Rust password manager) | `client_max_body_size 128M`, `keepalive`, WebSockets (`/notifications/hub`) | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |

---

## 2. Multi-Language Backend Stacks (`backend-stacks/`)

Adapted directly from Docker's official [`docker/awesome-compose`](https://github.com/docker/awesome-compose) samples with untouched upstream NGINX configs:

| Example | Application & Stack | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`backend-stacks/nginx-nodejs-redis/`](backend-stacks/nginx-nodejs-redis/) | **Node.js (Express × 2) + Redis** | `upstream` round-robin load balancing across multiple replicas | `FROM nginx:1.30-alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |
| [`backend-stacks/nginx-golang-postgres/`](backend-stacks/nginx-golang-postgres/) | **Go REST API + PostgreSQL** | `proxy_http_version 1.1`, Compose secrets & DB healthcheck | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`backend-stacks/nginx-aspnet-mysql/`](backend-stacks/nginx-aspnet-mysql/) | **ASP.NET Core (.NET 10) + MariaDB** | Compiled Kestrel backend behind naati reverse proxy | `FROM nginx:1.30-alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |

---

## 3. Frontend SPAs & Precompressed Static (`frontend-and-static/`)

| Example | Application & Stack | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`frontend-and-static/react-nginx/`](frontend-and-static/react-nginx/) | **React SPA** (Multi-stage Docker) | `/usr/share/nginx/html`, SPA `try_files` fallback, CSS/JS/SVG MIME types, `ENTRYPOINT ["nginx", "-g", "daemon off;"]` | `FROM nginx:alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |
| [`frontend-and-static/hugo-brotli-static/`](frontend-and-static/hugo-brotli-static/) | **Hugo Static Site** (`.br` + `.gz`) | **Built-in `brotli_static on;`** (no `ngx_brotli` compile), `gzip_static`, `open_file_cache`, immutable caching | `FROM nginx:alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |

---

## 4. Application Gateways (`application-gateways/`)

| Example | Pattern | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`application-gateways/auth-request-gateway/`](application-gateways/auth-request-gateway/) | **Zero-Trust Auth Gateway** | `auth_request /_auth;`, `auth_request_set`, `401` rejection, identity header forwarding | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`application-gateways/api-gateway-routing-mirror/`](application-gateways/api-gateway-routing-mirror/) | **Microservices API Gateway** | Path routing, canary split via `map`, async shadow traffic (`mirror`), CORS preflight | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`application-gateways/proxy-cache-rate-limit/`](application-gateways/proxy-cache-rate-limit/) | **Caching & Rate-Limiting Gateway** | Disk `proxy_cache` (`MISS`→`HIT`), lock-free `limit_req_zone` (`429`) & `limit_conn_zone`, `stub_status` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`application-gateways/sse-streaming-gateway/`](application-gateways/sse-streaming-gateway/) | **Server-Sent Events (SSE) Gateway** | `proxy_buffering off`, `proxy_cache off`, `X-Accel-Buffering: no`, `proxy_read_timeout 3600s` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |

---

## 5. Media, Video, Live & Audio Streaming (`media-and-streaming/`)

NGINX / **naati** shines at high-throughput media delivery: built-in `mp4;` pseudo-streaming, `slice` byte-range VOD caching, `proxy_cache_lock` thundering-herd protection for live HLS/DASH manifests & segments, and unbuffered streaming for live/transcoded audio. For live **RTMP/RTSP/SRT/WebRTC** ingest (which stock NGINX relied on the third-party `nginx-rtmp-module` C plugin for), pair **MediaMTX** for ingest with **naati** as the HLS edge cache.

| Example | Media Workload | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`media-and-streaming/mp4-vod-pseudo-streaming/`](media-and-streaming/mp4-vod-pseudo-streaming/) | **MP4 VOD Pseudo-Streaming** | Native `mp4;`, `mp4_start_key_frame on`, `?start=N` server-side seeking, `206` byte ranges, `limit_rate_after`/`limit_rate` | `FROM nginx:1.27-alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |
| [`media-and-streaming/hls-vod-and-live-cache/`](media-and-streaming/hls-vod-and-live-cache/) | **HLS / DASH CDN Edge Cache** | `proxy_cache_lock on`, `proxy_cache_use_stale updating`, `proxy_cache_background_update`, `slice 1m` VOD range caching, CORS | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`media-and-streaming/live-mediamtx-hls-edge/`](media-and-streaming/live-mediamtx-hls-edge/) | **Live Video (MediaMTX RTMP/RTSP → naati HLS Edge)** | Live RTMP/RTSP ingest via MediaMTX + naati HLS edge cache (`proxy_cache_lock`, LL-HLS `_HLS_msn` bypass) | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`media-and-streaming/audio-streaming-navidrome/`](media-and-streaming/audio-streaming-navidrome/) | **Audio Streaming (Navidrome / Icecast pattern)** | `proxy_buffering off` on `/rest/stream`, `proxy_read_timeout 3600s`, `Accept-Ranges` pass-through, `X-Accel-Buffering: no` | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |

---

## 6. AI, LLM & RAG Infrastructure (`ai-and-llm/`)

In production AI stacks, NGINX / **naati** sits in front of **vLLM, SGLang, TGI, Ollama, llama.cpp, LiteLLM**, and vector databases like **Qdrant**: load-balancing variable-duration generations with `least_conn`, flushing SSE/NDJSON tokens without buffering (`proxy_buffering off`), enforcing per-API-key rate limits and Bearer auth, failing over across GPU replicas (`proxy_next_upstream`), and handling large multimodal/embedding payloads. See also [`application-gateways/sse-streaming-gateway/`](application-gateways/sse-streaming-gateway/).

| Example | AI / LLM Stack | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`ai-and-llm/openai-llm-gateway/`](ai-and-llm/openai-llm-gateway/) | **OpenAI / vLLM Inference Gateway** | `least_conn` GPU pool, unbuffered SSE token streaming, `auth_request` Bearer auth, per-API-key `limit_req_zone` (`429`), `proxy_next_upstream` failover | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`ai-and-llm/ollama-reverse-proxy/`](ai-and-llm/ollama-reverse-proxy/) | **Ollama Local LLM Proxy** | Exact case-sensitive Bearer auth gate (`envsubst`), `proxy_buffering off` NDJSON/SSE streaming, `proxy_read_timeout 600s`, `client_max_body_size 100m` | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`ai-and-llm/qdrant-rag-proxy/`](ai-and-llm/qdrant-rag-proxy/) | **Qdrant Vector DB (RAG) REST + gRPC Proxy** | Dual HTTP REST (`:6333`) + HTTP/2 `grpc_pass` (`:6334`), `api-key` edge gate, public `/healthz`, `limit_req`, `100m` batch upserts | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |

---

## 7. TLS, Certbot, Let's Encrypt & mTLS (`tls-and-certificates/`)

| Example | Certificate / TLS Pattern | Key NGINX / naati Features Exercised | Migration Path |
|---|---|---|---|
| [`tls-and-certificates/docker-certbot-letsencrypt/`](tls-and-certificates/docker-certbot-letsencrypt/) | **Docker Compose + Certbot Auto-Renewal** | ACME HTTP-01 webroot, zero chicken-and-egg `init-letsencrypt.sh`, `envsubst` `${DOMAIN}`, 12h Certbot + 6h `nginx -s reload`, HTTP/2 + HTTP/3 QUIC | `nginx:1.27-alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`tls-and-certificates/bare-metal-certbot-systemd/`](tls-and-certificates/bare-metal-certbot-systemd/) | **Bare-Metal Linux + Certbot + `systemd`** | Non-Docker ACME webroot, HTTP→HTTPS `301`, TLS 1.2/1.3, HTTP/2 + HTTP/3 QUIC, HSTS, `certbot` `--deploy-hook "systemctl reload nginx"` | Native `.deb`/`.rpm` + `certbot` |
| [`tls-and-certificates/acme-sh-wildcard-dns/`](tls-and-certificates/acme-sh-wildcard-dns/) | **`acme.sh` DNS-01 Wildcard (`*.example.com`)** | Zero port-80 wildcard certs for private/intranet servers, `ssl_stapling on`, `ssl_trusted_certificate`, `--reloadcmd` | Native `.deb`/`.rpm` + `acme.sh` |
| [`tls-and-certificates/http3-quic-tls/`](tls-and-certificates/http3-quic-tls/) | **HTTP/3 (QUIC v1) + HTTP/2 + TLS 1.3 Edge** | `listen 443 quic reuseport`, TLS 1.3, `Alt-Svc`, `$server_protocol`/`$http3`, `brotli_static` | `FROM nginx:1.30-alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |
| [`tls-and-certificates/mtls-client-cert-gateway/`](tls-and-certificates/mtls-client-cert-gateway/) | **Mutual TLS (mTLS) Client-Cert Gateway** | `ssl_verify_client on`, `ssl_client_certificate`, `$ssl_client_s_dn` / `$ssl_client_verify` forwarding | `FROM nginx:1.30-alpine` → `FROM ghcr.io/malotho/naati:0.1.12` |

---

## 8. Protocols & Layer-4/Layer-7 Routers (`protocols-and-gateways/`)

| Example | Protocol / Workload | Key NGINX / naati Features Exercised | 1-Line Swap |
|---|---|---|---|
| [`protocols-and-gateways/grpc-gateway/`](protocols-and-gateways/grpc-gateway/) | **Go gRPC Health Service** | `http2 on;`, `grpc_pass`, `grpc_set_header`, upstream HTTP/2 `keepalive` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`protocols-and-gateways/tcp-stream-redis/`](protocols-and-gateways/tcp-stream-redis/) | **Redis Layer-4 TCP Proxy** | `--with-stream`, `stream {}` TCP `upstream` & `proxy_pass`, `max_fails`/`fail_timeout` | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |
| [`protocols-and-gateways/sni-stream-router/`](protocols-and-gateways/sni-stream-router/) | **TLS SNI Passthrough Router** | `stream {}` + `ssl_preread on`, `map $ssl_preread_server_name` end-to-end encrypted routing | `nginx:alpine` → `ghcr.io/malotho/naati:0.1.12` |

---

## 9. Kubernetes & Helm (`kubernetes-and-helm/`)

| Example | Platform | Key Features Exercised | Migration Path |
|---|---|---|---|
| [`kubernetes-and-helm/helm-chart/`](kubernetes-and-helm/helm-chart/) | **Helm v3 Chart** (`naati-edge`) | `Chart.yaml`, `values.yaml`, `ConfigMap` checksum rollout, `Deployment`, `Service`, `HPA`, `PDB`, override example | `values.yaml` image swap → `ghcr.io/malotho/naati:0.1.12-unprivileged` |
| [`kubernetes-and-helm/kubernetes-deployment/`](kubernetes-and-helm/kubernetes-deployment/) | **Kubernetes / OpenShift Manifests** | `runAsNonRoot` UID `101`, `readOnlyRootFilesystem: true`, `seccompProfile`, `/healthz`, `preStop: nginx -s quit` | `nginx-unprivileged` → `ghcr.io/malotho/naati:0.1.12-unprivileged` |
| [`kubernetes-and-helm/unprivileged-k8s-templates/`](kubernetes-and-helm/unprivileged-k8s-templates/) | **Unprivileged Non-Root Container** | UID `101`, port `8080`, `cap_drop: ALL`, `envsubst` templates, `NGINX_ENTRYPOINT_WORKER_PROCESSES_AUTOTUNE` | `nginxinc/nginx-unprivileged` → `ghcr.io/malotho/naati:0.1.12-unprivileged` |

---

## 10. Bare Metal, `systemd` & Raspberry Pi ARM64: Non-Docker (`bare-metal-and-edge/`)

Native Linux VM, bare-metal (`.deb` / `.rpm`), and ARM64 edge examples, with **no Docker or Docker Compose required** (see also [`tls-and-certificates/bare-metal-certbot-systemd/`](tls-and-certificates/bare-metal-certbot-systemd/) and [`tls-and-certificates/acme-sh-wildcard-dns/`](tls-and-certificates/acme-sh-wildcard-dns/)):

| Example | Target Environment | Key NGINX / naati Features Exercised | Migration Path |
|---|---|---|---|
| [`bare-metal-and-edge/raspberry-pi-arm64/`](bare-metal-and-edge/raspberry-pi-arm64/) | **Raspberry Pi 4 / 5 / Zero 2 W (ARM64)** | Native `arm64` `.deb` (flat-slab RSS, ~6.6-8.1 MiB/worker idle), SD-card-friendly buffered logs (`buffer=64k flush=30s`), Home Assistant WebSockets, `brotli_static` | `apt install naati_*_arm64.deb naati-nginx-compat_*_all.deb` |
| [`bare-metal-and-edge/ubuntu-deb-swap/`](bare-metal-and-edge/ubuntu-deb-swap/) | **Debian 12 / Ubuntu 24.04** | `/etc/nginx/sites-enabled/*`, `nginx -t`, `systemctl reload nginx`, `SIGUSR1` logrotate | `apt install naati naati-nginx-compat` |
| [`bare-metal-and-edge/rocky-rpm-load-balancer/`](bare-metal-and-edge/rocky-rpm-load-balancer/) | **Rocky Linux / RHEL 9** | `least_conn`, `max_fails`, `backup` failover, `proxy_next_upstream`, `keepalive` | `dnf install naati naati-nginx-compat` |
| [`bare-metal-and-edge/lemp-unix-socket/`](bare-metal-and-edge/lemp-unix-socket/) | **Linux VPS LEMP Stack** | `fastcgi_pass unix:/run/php/php8.3-fpm.sock`, `fastcgi_cache` bypass rules, `/wp-login.php` `limit_req`, `brotli_static` | Native `.deb`/`.rpm` + `php-fpm` |

---

## License & Attribution

- Repository documentation and original configs/examples: [Apache License 2.0](LICENSE)
- `backend-stacks/*` and `frontend-and-static/react-nginx/`: adapted from [`docker/awesome-compose`](https://github.com/docker/awesome-compose) (CC0 1.0 Universal)
- `cms-and-apps/wordpress-nginx/`: adapted from [`Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker`](https://github.com/Theofilos-Chamalis/wordpress-nginx-fpm-mysql-docker) ([MIT License](cms-and-apps/wordpress-nginx/LICENSE))
