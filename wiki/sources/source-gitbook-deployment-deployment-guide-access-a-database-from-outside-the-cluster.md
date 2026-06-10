---
title: Access a Database from Outside the Cluster
type: source
slug: >-
  source-gitbook-deployment-deployment-guide-access-a-database-from-outside-the-cluster
sources:
  - >-
    gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md
related: []
tags:
  - deployment
  - database
  - kubectl
  - port-forwarding
  - operations
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: d11e5f773272104521cb56bc261c82179b8f66419c76e3e65bc02dbee13f1713
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/access-a-database-from-outside-the-cluster
---
## Origin

GitBook deployment guide page at `gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md`, categorised as a post-deployment operations guide.

## Summary

This guide describes how to connect to a PostgreSQL database running inside a Kubernetes cluster from a local machine using `kubectl port-forward`. It covers the prerequisites of installing and configuring `kubectl` with a kubeconfig file downloaded from Rancher UI, then provides the three-step procedure: identify the target database pod, establish a port-forward tunnel, and connect via `psql`. The port-forward process must remain running in the foreground for the duration of the session.

## Key claims

- `kubectl` must be installed and configured with a kubeconfig file obtained from Rancher UI before accessing cluster databases.
- The kubeconfig file should be placed at `$HOME/.kube/config` with permissions set to `400`.
- The target database pod is identified by grepping for `postgresql-0` in the relevant namespace: `kubectl get pods -n <namespace> | grep postgresql-0`.
- Port-forwarding is performed with `kubectl port-forward -n <namespace> pod/<pod-name> <local-port>:<pod-port>`; the example uses `social-registry-postgresql-0` on port `5432`.
- Once the tunnel is open, connection is made via standard `psql`: `psql -h localhost -p <local-port> -U <dbuser> -d <database>`.
- The `kubectl port-forward` command must remain running in the foreground; the local port must not be in use by another process.

## Terminology introduced

- **kubeconfig** — Kubernetes cluster access configuration file, downloaded from Rancher UI and placed at `$HOME/.kube/config`.
- **port-forwarding** — the `kubectl port-forward` mechanism for tunnelling a local port to a pod port inside the cluster without exposing a NodePort or LoadBalancer service.

## Cross-references

- Social Registry (example pod: `social-registry-postgresql-0`)
- Rancher UI (used to download the kubeconfig file)
- Kubernetes cluster namespaces (e.g., `dev`)

## Notes for synthesis

None. The guide is self-contained and unambiguous. The example namespace (`dev`) and pod name (`social-registry-postgresql-0`) are illustrative, not prescriptive — actual values depend on the deployment.
