# Audio Streaming Server (Navidrome) on naati

Self-hosted music & podcast streaming with **[Navidrome](https://www.navidrome.org/)** (OpenSubsonic API + web/mobile audio player) behind **naati**.

Demonstrates the exact NGINX reverse-proxy pattern required for **on-demand and live audio streaming** (Navidrome, Jellyfin audio, Icecast2, Shoutcast, AzuraCast):

- **`proxy_buffering off;`** on `/rest/stream` and `/share/` so audio frames reach players immediately with minimal time-to-first-byte and zero memory bloat during on-the-fly transcoding.
- **`proxy_read_timeout 3600s;`** so continuous listening sessions and live radio streams stay open for hours.
- **Byte-range scrubbing pass-through (`Accept-Ranges` / `206 Partial Content`)** over HTTP/1.1 keepalive upstreams.

> **Using Icecast2 or Shoutcast for live internet radio?** Point `proxy_pass` at your Icecast mount (`http://icecast:8000/stream.mp3`) with the exact same `proxy_buffering off;`, `proxy_read_timeout 3600s;`, and `X-Accel-Buffering: no` block.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Run

```sh
docker compose up -d
```

To mount a local folder of MP3/FLAC/OGG files, replace `navidrome_music:/music:ro` in `compose.yaml` with `./music:/music:ro`.

Verify health and UI:

```sh
curl -fsS http://localhost:8080/ping
curl -sSiL http://localhost:8080/ | head -n 15
```

Open `http://localhost:8080/` to create your initial Navidrome admin account.

## Cleanup

```sh
docker compose down -v
```
