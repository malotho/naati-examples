# Ollama Local LLM Server Behind naati (Auth Gate + Token Streaming)

**[Ollama](https://ollama.com/)** exposes its HTTP API on `:11434` with **no built-in authentication**. Putting **naati** in front of Ollama adds production access control and streaming hygiene without touching Ollama itself:

- **Exact case-sensitive Bearer API-key gate (`envsubst` template)**: rejects unauthenticated requests with `401 {"error":"unauthorized"}` before they reach Ollama and strips `Authorization` upstream (no extra auth container required).
- **Unbuffered NDJSON & OpenAI-compatible SSE streaming**: `proxy_buffering off`, `proxy_cache off`, and `X-Accel-Buffering: no` so `/api/generate`, `/api/chat`, and `/v1/chat/completions` flush tokens immediately.
- **Cold-load timeouts & multimodal uploads**: `proxy_read_timeout 600s` for model loading/long generations and `client_max_body_size 100m` for vision inputs and blob uploads.
- **Host header normalization**: rewrites `Host` to `localhost:11434` to satisfy Ollama's origin checks.

## The 1-Line Migration

In [`compose.yaml`](compose.yaml):

```diff
   proxy:
-    image: nginx:1.27-alpine
+    image: ghcr.io/malotho/naati:0.1.11
```

## Run

```sh
OLLAMA_API_KEY=my-secret-token docker compose up -d
```

Verify authentication and API proxying:

```sh
# 1. Without token -> 401 unauthorized
curl -sS -i http://localhost:11434/api/version

# 2. With Bearer token -> 200 OK Ollama version & model list
curl -fsS -H 'Authorization: Bearer my-secret-token' http://localhost:11434/api/version
curl -fsS -H 'Authorization: Bearer my-secret-token' http://localhost:11434/api/tags
```

Once running, pull any small model (`docker compose exec ollama ollama pull qwen2.5:0.5b`) and point OpenAI SDKs at `http://localhost:11434/v1` with `api_key="my-secret-token"`.

## Cleanup

```sh
docker compose down -v
```
