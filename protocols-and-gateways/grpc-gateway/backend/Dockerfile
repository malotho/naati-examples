FROM golang:1.24-alpine AS builder

WORKDIR /src
COPY go.mod main.go ./
RUN go mod tidy && CGO_ENABLED=0 go build -o /grpc-demo .

FROM alpine:3.21
COPY --from=builder /grpc-demo /usr/local/bin/grpc-demo
EXPOSE 50051
ENTRYPOINT ["/usr/local/bin/grpc-demo"]
