FROM alpine:3.21 AS certgen

RUN apk add --no-cache openssl brotli && \
    mkdir -p /out/certs /out/html && \
    openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
      -keyout /out/certs/localhost.key -out /out/certs/localhost.crt \
      -days 365 -nodes -subj "/CN=localhost" \
      -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

COPY html/index.html /out/html/index.html
RUN brotli -f -k -q 11 /out/html/index.html

FROM ghcr.io/malotho/naati:0.1.12

COPY --from=certgen /out/certs /etc/nginx/certs
COPY --from=certgen /out/html /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 443/tcp 443/udp
