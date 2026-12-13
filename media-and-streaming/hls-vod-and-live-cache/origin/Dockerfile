FROM alpine:3.21 AS media
RUN apk add --no-cache ffmpeg && mkdir -p /out/live /out/vod && \
    ffmpeg -hide_banner -loglevel error \
      -f lavfi -i testsrc2=duration=6:size=320x180:rate=24 \
      -f lavfi -i sine=frequency=440:duration=6 \
      -c:v libx264 -preset ultrafast -pix_fmt yuv420p -g 48 -keyint_min 48 -sc_threshold 0 \
      -c:a aac -b:a 64k \
      -f hls -hls_time 2 -hls_playlist_type vod \
      -hls_segment_filename /out/live/seg%03d.ts \
      /out/live/index.m3u8 && \
    ffmpeg -hide_banner -loglevel error \
      -f lavfi -i testsrc2=duration=45:size=640x360:rate=30 \
      -c:v libx264 -preset ultrafast -pix_fmt yuv420p -b:v 2600k -minrate 2600k -maxrate 2600k -bufsize 1300k \
      -movflags +faststart \
      /out/vod/movie.mp4

FROM ghcr.io/malotho/naati:0.1.12
COPY origin/default.conf /etc/nginx/conf.d/default.conf
COPY --from=media /out /usr/share/nginx/html
