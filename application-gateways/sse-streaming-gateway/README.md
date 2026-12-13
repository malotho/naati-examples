# Real-Time SSE / AI Token Streaming Gateway on naati (1-Line Migration)

A streaming API gateway for **Server-Sent Events (`text/event-stream`)** and **AI / LLM token streaming**, configured with `proxy_buffering off`, `proxy_cache off`, `X-Accel-Buffering: no`, `proxy_http_version 1.1` keepalive pooling, and extended `proxy_read_timeout 3600s` so chunks flush immediately with sub-millisecond latency.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   gateway:
-    image: nginx:alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Quickstart

```sh
docker compose up -d
```

Verify unbuffered SSE token streaming through naati:

```sh
docker compose exec gateway nginx -t
docker compose exec gateway nginx -s reload
curl -NsS http://localhost:8080/events
```

Expected streamed events:

```text
id: 1
data: {"token":"naati"}
...
event: done
data: [DONE]
```

## Cleanup

```sh
docker compose down
```
