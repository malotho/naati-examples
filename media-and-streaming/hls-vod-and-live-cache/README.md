# HLS / DASH Live & VOD Edge Cache (`proxy_cache_lock` + `slice`) on naati

A production CDN edge caching pattern for **HLS (`.m3u8`/`.ts`)**, **DASH (`.mpd`/`.m4s`)**, and **large VOD files** using **naati**:

- **Live/VOD Manifests (`.m3u8`, `.mpd`)**: short `2s` cache TTL + `proxy_cache_lock on` (prevents origin thundering herds when thousands of viewers poll the manifest simultaneously) + `proxy_cache_use_stale updating` + `proxy_cache_background_update on`.
- **Immutable Media Segments (`.ts`, `.m4s`, `.aac`)**: cached for `1h` with `immutable` browser caching and `proxy_cache_lock on`.
- **Byte-Range VOD Caching (`slice 1m;`)**: breaks multi-gigabyte MP4/MKV assets into 1 MB cacheable slices (`$slice_range`) so players seeking to arbitrary offsets hit edge cache instead of re-fetching the entire file from origin.
- **CORS Headers**: pre-configured for `hls.js`, `dash.js`, Video.js, and Shaka Player.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   edge:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.12
```

## Run

```sh
docker compose up -d --build
```

Verify cache behavior (`MISS` → `HIT`) across playlists, segments, and sliced byte-ranges:

```sh
# 1. HLS manifest (MISS on first fetch, HIT on second within 2s)
curl -sSI http://localhost:8080/live/index.m3u8 | grep -iE 'HTTP/|content-type|x-cache-status|access-control'
curl -sSI http://localhost:8080/live/index.m3u8 | grep -iE 'HTTP/|x-cache-status'

# 2. HLS video segment (MISS -> HIT, immutable 1h cache)
curl -sSI http://localhost:8080/live/seg000.ts | grep -iE 'HTTP/|content-type|x-cache-status|cache-control'
curl -sSI http://localhost:8080/live/seg000.ts | grep -iE 'HTTP/|x-cache-status'

# 3. Sliced VOD byte-range request (206 Partial Content, MISS -> HIT)
curl -sSI -H 'Range: bytes=0-65535' http://localhost:8080/vod/movie.mp4 | grep -iE 'HTTP/|content-range|x-cache-status'
curl -sSI -H 'Range: bytes=0-65535' http://localhost:8080/vod/movie.mp4 | grep -iE 'HTTP/|content-range|x-cache-status'

# 4. Mid-file range request across 1 MiB slices (~14-15 MB test fixture, MISS -> HIT)
curl -sSI -H 'Range: bytes=5000000-5100000' http://localhost:8080/vod/movie.mp4 | grep -iE 'HTTP/|content-range|x-cache-status'
curl -sSI -H 'Range: bytes=5000000-5100000' http://localhost:8080/vod/movie.mp4 | grep -iE 'HTTP/|content-range|x-cache-status'

# Confirm origin only received 1 MiB slice requests (rather than full-file fetches)
docker compose logs origin | grep movie.mp4
```

## Cleanup

```sh
docker compose down
```
