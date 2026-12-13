# MP4 VOD Pseudo-Streaming (`mp4;` + Bandwidth Pacing) on naati

Serves progressive MP4 video-on-demand directly from **naati** using its built-in `http_mp4_module` (identical to NGINX's `--with-http_mp4_module`):

- **Server-side seeking (`?start=2&end=4`)**: rewrites the MP4 `moov` metadata atom on the fly, snapping cleanly to keyframes (`mp4_start_key_frame on;`) so players can seek without downloading earlier bytes.
- **HTTP Byte Ranges (`206 Partial Content`)**: native support for HTML5 `<video>` scrubbing.
- **Bandwidth pacing (`limit_rate_after 512k; limit_rate 256k;`)**: bursts the initial playback buffer at line speed, then throttles steady-state egress so idle tabs don't waste bandwidth.

A 30-second H.264/AAC test video (~3.5-4 MB) is generated cleanly at image build time via `ffmpeg` (zero committed binary blobs).

## The 1-Line Migration

In [`Dockerfile`](Dockerfile):

```diff
-FROM nginx:1.27-alpine
+FROM ghcr.io/malotho/naati:0.1.12
```

## Run

```sh
docker compose up -d --build
```

Open `http://localhost:8080/` or verify with `curl`:

```sh
# 1. Full MP4 metadata & Accept-Ranges header
curl -sSI http://localhost:8080/videos/sample.mp4

# 2. Server-side MP4 seek (?start=3 produces a smaller trimmed MP4 stream)
curl -sSI 'http://localhost:8080/videos/sample.mp4?start=3'

# 3. Byte-range request (206 Partial Content)
curl -sSI -H 'Range: bytes=0-1023' http://localhost:8080/videos/sample.mp4

# 4. Bandwidth pacing check (512 KiB burst, then 256 KiB/s; expect ~10-14 s)
curl -s -o /dev/null -w '%{time_total}s\n' http://localhost:8080/videos/sample.mp4
```

## Cleanup

```sh
docker compose down
```
