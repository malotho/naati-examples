# Unprivileged Non-Root (`UID 101`) + `envsubst` Templates on naati (1-Line Migration)

Modeled on the official [`nginxinc/nginx-unprivileged`](https://github.com/nginx/docker-nginx-unprivileged) hardened container layout for Kubernetes and OpenShift.

Runs **`ghcr.io/malotho/naati:0.1.12-unprivileged`** as non-root **UID `101`** with `cap_drop: [ALL]` and `no-new-privileges:true`, listening on unprivileged port `8080`, rendering `/etc/nginx/templates/default.conf.template` via `envsubst` at startup, and auto-tuning `worker_processes` from cgroup limits (`NGINX_ENTRYPOINT_WORKER_PROCESSES_AUTOTUNE=1`, with `NAATI_ENTRYPOINT_WORKER_PROCESSES_AUTOTUNE` also accepted as an alias).

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   edge:
-    image: nginxinc/nginx-unprivileged:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.12-unprivileged
```

## Quickstart

```sh
docker compose up -d
```

Verify non-root execution (`UID 101`), `envsubst` template rendering, and drop-in reload:

```sh
docker compose exec edge id
docker compose exec edge nginx -t
docker compose exec edge nginx -s reload
curl -sS http://localhost:8080/healthz
curl -sS http://localhost:8080/api/greeting
```

## Cleanup

```sh
docker compose down
```
