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
  - postgresql
  - kubernetes
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: d11e5f773272104521cb56bc261c82179b8f66419c76e3e65bc02dbee13f1713
source_urls:
  - >-
    https://docs.openg2p.org/latest/deployment/deployment-guide/access-a-database-from-outside-the-cluster
---
## Origin

GitBook post-deployment guide at `gitbook/deployment/deployment-guide/access-a-database-from-outside-the-cluster.md`.

## Summary

This guide explains how to connect to a Kubernetes-hosted database from an external machine using `kubectl` port-forwarding. It covers the prerequisite steps of installing and configuring `kubectl` with a kubeconfig file downloaded from Rancher UI, then walks through the procedure of identifying the target PostgreSQL pod, forwarding a local port to the pod's database port, and connecting via `psql`. The guide is scoped to the PostgreSQL databases deployed within an OpenG2P environment namespace and applies as a post-deployment operational task.

## Key claims

- `kubectl` must be installed and configured with a kubeconfig file obtained from the Rancher UI before attempting database access.
- The kubeconfig file should be placed at `$HOME/.kube/config` with permissions set to `400` and the `KUBECONFIG` environment variable exported.
- Database pods are identified by running `kubectl get pods -n <namespace> | grep postgresql-0`.
- Port-forwarding is performed with `kubectl port-forward -n <namespace> pod/<pod-name> <local-port>:<pod-port>` (example uses `social-registry-postgresql-0` on port `5432`).
- The database connection is made via `psql -h localhost -p 5432 -U <dbuser> -d <database>` once port-forwarding is active.
- The `kubectl port-forward` process must remain running in the foreground for the duration of the database session.
- The local port used for forwarding must not already be in use by another local service.

## Terminology introduced

- **port-forwarding** — the `kubectl` mechanism used to tunnel a local port to a pod port inside the Kubernetes cluster, enabling external database access without exposing the service publicly.
- **kubeconfig** — the configuration file (downloaded from Rancher UI) that grants `kubectl` access to a specific Kubernetes cluster.

## Cross-references

- Rancher UI — used as the source for downloading the kubeconfig file.
- Social Registry — referenced as an example deployment whose PostgreSQL pod (`social-registry-postgresql-0`) is used to illustrate the port-forward command.
- PostgreSQL — the database engine used in OpenG2P Kubernetes deployments.

## Notes for synthesis

- The guide is generic to any PostgreSQL pod in any OpenG2P namespace; the Social Registry example is illustrative, not exhaustive.
- No mention of credential management (how to obtain `<dbuser>` or `<database>` values) — this is a gap for operators following the guide.
- Assumes Rancher is the cluster management layer; environments not using Rancher would need an alternative kubeconfig source.
