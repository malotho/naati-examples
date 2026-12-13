FROM alpine:3.21 AS media
RUN apk add --no-cache ffmpeg && mkdir -p /out && \
    ffmpeg -hide_banner -loglevel error \
      -f lavfi -i testsrc2=duration=30:size=320x180:rate=24 \
      -f lavfi -i sine=frequency=440:duration=30 \
      -c:v libx264 -preset ultrafast -pix_fmt yuv420p -b:v 1000k -g 24 -keyint_min 24 -sc_threshold 0 \
      -c:a aac -b:a 64k \
      -movflags +faststart \
      /out/sample.mp4

FROM ghcr.io/malotho/naati:0.1.12
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY html/index.html /usr/share/nginx/html/index.html
COPY --from=media /out/sample.mp4 /usr/share/nginx/html/videos/sample.mp4
