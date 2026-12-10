# Qdrant Vector Database (RAG) REST + gRPC Proxy on naati

Fronts **[Qdrant](https://qdrant.tech/)** — a popular vector search engine for **RAG (Retrieval-Augmented Generation)** and semantic search — with **naati** across both **HTTP REST (`:6333`)** and **HTTP/2 gRPC (`:6334`)**:

- **Dual protocol proxying**: HTTP/1.1 keepalive pool to Qdrant's REST API (`:6333`) and native HTTP/2 `grpc_pass` to Qdrant's high-throughput gRPC port (`:6334`).
- **Edge API-key gate**: enforces `api-key` header validation at the proxy layer (`401` JSON error without key) while leaving `/healthz` open for Kubernetes/load-balancer probes.
- **RAG indexing support**: `client_max_body_size 100m` for large batch embedding upserts and `limit_req_zone` to protect vector search latency under query spikes.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Run

```sh
QDRANT_API_KEY=my-rag-secret docker compose up -d
```

Verify probes, API-key enforcement, and live vector collection CRUD:

```sh
# 1. Public health probe -> 200 OK
curl -fsS http://localhost:6333/healthz

# 2. Missing api-key -> 401 JSON error
curl -sS -i http://localhost:6333/collections

# 3. Valid api-key -> list collections (200 OK)
curl -fsS -H 'api-key: my-rag-secret' http://localhost:6333/collections

# 4. Create a 4-dim cosine vector collection, upsert a point, and run semantic search
curl -fsS -X PUT http://localhost:6333/collections/docs \
  -H 'api-key: my-rag-secret' -H 'Content-Type: application/json' \
  -d '{"vectors":{"size":4,"distance":"Cosine"}}'

curl -fsS -X PUT 'http://localhost:6333/collections/docs/points?wait=true' \
  -H 'api-key: my-rag-secret' -H 'Content-Type: application/json' \
  -d '{"points":[{"id":1,"vector":[0.1,0.2,0.3,0.4],"payload":{"doc":"naati-rag"}}]}'

curl -fsS -X POST http://localhost:6333/collections/docs/points/search \
  -H 'api-key: my-rag-secret' -H 'Content-Type: application/json' \
  -d '{"vector":[0.1,0.2,0.3,0.4],"limit":1,"with_payload":true}'
```

## Cleanup

```sh
docker compose down -v
```
