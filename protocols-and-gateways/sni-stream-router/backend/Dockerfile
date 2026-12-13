FROM alpine:3.21 AS certgen
ARG SITE_NAME=alpha.local
ARG SITE_BODY="hello from backend"

RUN apk add --no-cache openssl && mkdir -p /certs /conf && \
    openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
      -keyout /certs/site.key -out /certs/site.crt -days 365 -nodes \
      -subj "/CN=${SITE_NAME}" -addext "subjectAltName=DNS:${SITE_NAME}" && \
    printf 'server {\n    listen 443 ssl;\n    http2 on;\n    server_name %s;\n    ssl_certificate /etc/nginx/certs/site.crt;\n    ssl_certificate_key /etc/nginx/certs/site.key;\n    location / { default_type text/plain; return 200 "%s\\n"; }\n}\n' \
      "${SITE_NAME}" "${SITE_BODY}" > /conf/default.conf

FROM ghcr.io/malotho/naati:0.1.12
COPY --from=certgen /certs /etc/nginx/certs
COPY --from=certgen /conf/default.conf /etc/nginx/conf.d/default.conf
EXPOSE 443
