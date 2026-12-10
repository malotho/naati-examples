FROM hugomods/hugo:std-0.145.0 AS builder

WORKDIR /src
COPY site/ .
RUN hugo --minify

# Precompress static assets into both .br (Brotli) and .gz (Gzip) at build time
RUN apk add --no-cache brotli gzip && \
    find /src/public -type f \( \
      -name '*.html' -o -name '*.css' -o -name '*.js' -o -name '*.svg' -o -name '*.xml' -o -name '*.json' \
    \) -exec sh -c 'brotli -f -k -q 11 "$1" && gzip -f -k -9 "$1"' _ {} \;

# Drop-in swap from nginx (which requires compiling third-party ngx_brotli for brotli_static)
FROM ghcr.io/malotho/naati:0.1.11

COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /src/public /usr/share/nginx/html
