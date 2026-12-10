# OpenAI-Compatible / vLLM LLM Inference Gateway on naati

A production-ready **AI / LLM API Gateway** pattern in front of multiple OpenAI-compatible inference backends (**vLLM**, **SGLang**, **TGI**, **llama.cpp**, or **LiteLLM**) using **naati**:

- **`least_conn` GPU pool load balancing**: routes each prompt to the least-busy inference replica instead of round-robin, avoiding head-of-line queueing behind long generations.
- **Unbuffered SSE token streaming**: `proxy_buffering off`, `proxy_cache off`, `X-Accel-Buffering: no`, and `proxy_read_timeout 600s` so tokens stream immediately as they are generated (while retaining request buffering so `proxy_next_upstream` can safely fail over JSON prompts).
- **API-key authentication (`auth_request`)**: validates `Authorization: Bearer ...` keys and forwards `X-Tenant-Id` and `X-Model-Tier` to backends, returning OpenAI-formatted JSON `401` errors on failure.
- **Per-API-key rate limiting (`limit_req_zone $llm_api_key`)**: keys each bucket by the Bearer token (extracted via `map`) rather than client IP, returning JSON `429` with `Retry-After` without penalizing other tenants behind the same NAT.
- **Failover & multimodal limits**: `proxy_next_upstream error timeout http_502 http_503 non_idempotent` for GPU replica failover on `POST` completions (omit `non_idempotent` if retries are undesired for billable/side-effectful routes) and `client_max_body_size 50m` for vision/audio/RAG payloads.

Demo API keys included in [`auth/auth.js`](auth/auth.js): `sk-demo-alice` and `sk-demo-bob`. Replace `llm-a`/`llm-b` in [`nginx/default.conf`](nginx/default.conf) with your real `vllm` / `sglang` / `llama-server` hosts in production.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   gateway:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Run

```sh
docker compose up -d
```

Test authentication, live SSE token streaming, and per-API-key rate limiting:

```sh
# 1. Missing or bad API key -> 401 JSON error
curl -sS -i http://localhost:8080/v1/models

# 2. Stream OpenAI-format SSE tokens (flushes incrementally without buffering)
curl -N -sS -X POST http://localhost:8080/v1/chat/completions \
  -H 'Authorization: Bearer sk-demo-alice' \
  -H 'Content-Type: application/json' \
  -d '{"model":"naati-demo-7b","stream":true,"messages":[{"role":"user","content":"Hello"}]}'

# 3. Non-streaming completion across least_conn GPU pool
curl -sS -X POST http://localhost:8080/v1/chat/completions \
  -H 'Authorization: Bearer sk-demo-bob' \
  -H 'Content-Type: application/json' \
  -d '{"model":"naati-demo-7b","stream":false,"messages":[{"role":"user","content":"Ping"}]}'

# 4. Burst 6 rapid requests for sk-demo-alice -> 200s then 429 JSON error
for i in 1 2 3 4 5 6; do
  curl -sS -o /dev/null -w "req $i: %{http_code}\n" \
    -H 'Authorization: Bearer sk-demo-alice' \
    http://localhost:8080/v1/models
done
```

## Cleanup

```sh
docker compose down
```
