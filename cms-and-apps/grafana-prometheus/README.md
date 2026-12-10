# Grafana + Prometheus Observability Stack behind naati (1-Line Migration)

Modeled on the official [Grafana Behind a Reverse Proxy guide](https://grafana.com/tutorials/run-grafana-behind-a-proxy/).

Serves **Grafana** at `/` (with Grafana Live WebSockets at `/api/live/` via `map`) and **Prometheus** at `/prometheus/` behind a single **naati** edge proxy, with Prometheus auto-provisioned as the default Grafana datasource.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Quickstart

```sh
docker compose up -d
```

Open `http://localhost:8080/` for Grafana (`admin` / `admin123`) and `http://localhost:8080/prometheus/` for Prometheus, then verify:

```sh
docker compose exec proxy nginx -t
docker compose exec proxy nginx -s reload
curl -fsS http://localhost:8080/api/health
curl -fsS http://localhost:8080/prometheus/-/ready
```

## Cleanup

```sh
docker compose down -v
```
