# syntax=docker/dockerfile:1
FROM alpine:3.21 AS certgen

# Generate a throwaway dev CA, server cert, and client cert for local demo only.
# Never generate or bake private keys into production container images.
RUN apk add --no-cache openssl && mkdir -p /certs && \
    openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
      -keyout /certs/ca.key -out /certs/ca.crt -days 365 -nodes -subj "/CN=naati-demo-ca" && \
    openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
      -keyout /certs/server.key -out /certs/server.csr -nodes -subj "/CN=localhost" && \
    printf 'basicConstraints=CA:FALSE\nsubjectAltName=DNS:localhost,IP:127.0.0.1\nextendedKeyUsage=serverAuth\n' > /certs/server-ext.cnf && \
    openssl x509 -req -in /certs/server.csr -CA /certs/ca.crt -CAkey /certs/ca.key \
      -CAcreateserial -out /certs/server.crt -days 365 -extfile /certs/server-ext.cnf && \
    openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 \
      -keyout /certs/client.key -out /certs/client.csr -nodes -subj "/CN=service-client-a/O=NaatiDemo" && \
    printf 'basicConstraints=CA:FALSE\nextendedKeyUsage=clientAuth\n' > /certs/client-ext.cnf && \
    openssl x509 -req -in /certs/client.csr -CA /certs/ca.crt -CAkey /certs/ca.key \
      -CAcreateserial -out /certs/client.crt -days 365 -extfile /certs/client-ext.cnf

FROM ghcr.io/malotho/naati:0.1.11

# Note: client.crt and client.key are included solely for the `docker compose cp`
# local demo workflow; in production only ca.crt, server.crt, and server.key are mounted.
COPY --from=certgen /certs/ca.crt /certs/server.crt /certs/server.key /certs/client.crt /certs/client.key /etc/nginx/certs/
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 443
