# Kubernetes Helm Chart for naati (Non-Root, HPA, PDB & `values.yaml` Override)

A complete production-ready **Helm v3 chart** (`naati-edge`) deploying **`ghcr.io/malotho/naati:0.1.12-unprivileged`** on Kubernetes / OpenShift with:

- Non-root **UID `101`**, `readOnlyRootFilesystem: true`, `seccompProfile: RuntimeDefault`, `capabilities.drop: ["ALL"]`
- Configurable `serverBlock` via `ConfigMap` (with built-in `brotli_static` and `/healthz` readiness/liveness probes)
- Graceful `SIGQUIT` draining via `lifecycle.preStop: ["/bin/sh", "-c", "sleep 5 && /usr/sbin/nginx -s quit"]` (gives `EndpointSlice` / `kube-proxy` time to drain before worker exit)
- Optional **HorizontalPodAutoscaler** (`autoscaling/v2`) and **PodDisruptionBudget** (`policy/v1`)

> **Note on `brotli_static on;`:** `values.yaml` enables `brotli_static on;` in `serverBlock` by default. **naati** supports `brotli_static` natively, whereas stock `nginxinc/nginx-unprivileged` will fail to start (`unknown directive "brotli_static"`) unless that line is removed.
>
> **Note on `kubernetes/ingress-nginx`:** The upstream `kubernetes/ingress-nginx` controller embeds OpenResty/Lua (`lua_*` directives), which is outside naati's scope. Standard NGINX Kubernetes Deployments, sidecars, API gateways, and static/proxy Helm charts drop directly into naati.

## Render & Install with Helm

```sh
# Render and lint manifests locally (no cluster required)
helm lint .
helm template my-edge .

# Install into a Kubernetes cluster
helm upgrade --install my-edge . --namespace edge --create-namespace
kubectl -n edge rollout status deployment/my-edge
```

## Migrating an Existing NGINX Helm Chart

In any custom NGINX Helm chart's `values.yaml`, swap the image coordinates to naati:

```diff
 image:
-  registry: docker.io
-  repository: nginxinc/nginx-unprivileged
-  tag: "1.27-alpine"
+  registry: ghcr.io
+  repository: malotho/naati
+  tag: "0.1.12-unprivileged"
```

See [`values-override-example.yaml`](values-override-example.yaml) for a ready-to-use `values.yaml` override snippet.
