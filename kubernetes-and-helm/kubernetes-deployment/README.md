# Kubernetes Hardened Deployment (`readOnlyRootFilesystem` + UID `101`, No Docker Compose)

Native Kubernetes manifests migrating an `nginxinc/nginx-unprivileged` Deployment to **`ghcr.io/malotho/naati:0.1.12-unprivileged`** with `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `seccompProfile: RuntimeDefault`, `capabilities.drop: ["ALL"]`, `ConfigMap` mounting, `/healthz` probes, and graceful `SIGQUIT` draining (`preStop: ["/bin/sh", "-c", "sleep 5 && /usr/sbin/nginx -s quit"]` to allow `EndpointSlice` / `kube-proxy` propagation before worker shutdown).

## The 1-Line Migration

In [`deployment.yaml`](deployment.yaml):

```diff
       containers:
         - name: naati
-          image: nginxinc/nginx-unprivileged:1.27-alpine
+          image: ghcr.io/malotho/naati:0.1.12-unprivileged
```

## Deploy to Kubernetes

```sh
kubectl apply -f configmap.yaml -f deployment.yaml -f service.yaml
kubectl rollout status deployment/naati-edge
kubectl port-forward svc/naati-edge 8080:80
```

Then verify:

```sh
curl -sS http://localhost:8080/healthz
curl -I http://localhost:8080/
```

## Cleanup

```sh
kubectl delete -f service.yaml -f deployment.yaml -f configmap.yaml
```
