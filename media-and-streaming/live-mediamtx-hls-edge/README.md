# Live Video Streaming (MediaMTX RTMP/RTSP Ingest + naati HLS Edge)

A modern live-streaming architecture combining **[MediaMTX](https://github.com/bluenviron/mediamtx)** for live ingest with **naati** as the high-concurrency HTTP/HLS edge cache.

## Why MediaMTX + naati Instead of `nginx-rtmp-module`?

Classic NGINX never included RTMP in core — live RTMP ingest required compiling the third-party `nginx-rtmp-module` C plugin. Because **naati** intentionally omits dynamic third-party C modules (`load_module`), the clean modern architecture separates concerns:

1. **Ingest & packaging ([MediaMTX](https://github.com/bluenviron/mediamtx))**: accepts RTMP (OBS Studio / FFmpeg on `:1935`), RTSP (`:8554`), SRT, or WebRTC/WHIP and transmuxes to fMP4 HLS segments.
2. **Edge delivery & fan-out (naati on `:8080`)**: terminates HTTP/2/HTTP/3/TLS, collapses thousands of simultaneous viewer polls into a single origin request via `proxy_cache_lock on`, caches immutable `.m4s`/`.mp4` segments, and bypasses cache automatically on LL-HLS blocking playlist queries (`_HLS_msn`).

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   edge:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Run & Publish a Live Test Stream

```sh
docker compose up -d
```

Point **OBS Studio** at Server `rtmp://localhost:1935/live` with Stream Key `demo`, or publish a synthetic live feed with FFmpeg:

```sh
docker run --rm --network live-mediamtx-hls-edge_default alpine:3.21 sh -c \
  'apk add --no-cache ffmpeg >/dev/null && ffmpeg -re -f lavfi -i testsrc2=size=640x360:rate=24 -f lavfi -i sine=frequency=440 -c:v libx264 -preset ultrafast -tune zerolatency -g 48 -c:a aac -f flv rtmp://mediamtx:1935/live/demo'
```

Then watch in your browser at `http://localhost:8080/live/demo/` or inspect the cached HLS manifest:

```sh
curl -sSiL http://localhost:8080/live/demo/index.m3u8
```

## Cleanup

```sh
docker compose down
```
