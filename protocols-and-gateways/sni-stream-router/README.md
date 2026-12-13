# Layer-4 TLS SNI Passthrough Router (`stream {}` + `ssl_preread`) on naati

Modeled on the official [NGINX `ngx_stream_ssl_preread_module` SNI routing pattern](https://nginx.org/en/docs/stream/ngx_stream_ssl_preread_module.html).

Routes encrypted TLS traffic for **`alpha.local`** and **`beta.local`** on a single TCP port (`443`) to separate TLS backends **without terminating TLS at the router** (`ssl_preread on; map $ssl_preread_server_name $tls_backend { ... }`).

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   sni-router:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d --build
```

Verify SNI passthrough routing (each backend terminates its own certificate with its own CN):

```sh
docker compose exec sni-router nginx -t
docker compose exec sni-router nginx -s reload

curl -ksS --resolve alpha.local:8443:127.0.0.1 https://alpha.local:8443/
curl -ksS --resolve beta.local:8443:127.0.0.1 https://beta.local:8443/
```

## Cleanup

```sh
docker compose down
```
