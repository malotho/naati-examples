package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net"
	"os"
	"time"

	"google.golang.org/grpc"
	"google.golang.org/grpc/credentials/insecure"
	"google.golang.org/grpc/health"
	healthpb "google.golang.org/grpc/health/grpc_health_v1"
)

func main() {
	checkAddr := flag.String("check", "", "If set, run a gRPC Health/Check RPC against this host:port and exit")
	service := flag.String("service", "naati.demo", "gRPC service name to register/check")
	listenAddr := flag.String("listen", ":50051", "gRPC server listen address")
	flag.Parse()

	if *checkAddr != "" {
		ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		conn, err := grpc.NewClient(*checkAddr, grpc.WithTransportCredentials(insecure.NewCredentials()))
		if err != nil {
			log.Fatalf("dial %s: %v", *checkAddr, err)
		}
		defer conn.Close()
		resp, err := healthpb.NewHealthClient(conn).Check(ctx, &healthpb.HealthCheckRequest{Service: *service})
		if err != nil {
			log.Fatalf("health check %s: %v", *checkAddr, err)
		}
		fmt.Printf("gRPC Health/Check(%s) via %s -> %s\n", *service, *checkAddr, resp.GetStatus())
		os.Exit(0)
	}

	lis, err := net.Listen("tcp", *listenAddr)
	if err != nil {
		log.Fatalf("listen %s: %v", *listenAddr, err)
	}
	srv := grpc.NewServer()
	hs := health.NewServer()
	hs.SetServingStatus("", healthpb.HealthCheckResponse_SERVING)
	hs.SetServingStatus(*service, healthpb.HealthCheckResponse_SERVING)
	healthpb.RegisterHealthServer(srv, hs)

	log.Printf("gRPC health server listening on %s (service=%s)", *listenAddr, *service)
	if err := srv.Serve(lis); err != nil {
		log.Fatalf("serve: %v", err)
	}
}
