---
title: 'Environment Setup: Multi-Node (GitBook)'
type: source
slug: source-gitbook-operations-deployment-environment-setup-multi-node
sources:
  - gitbook/operations/deployment/environment-setup-multi-node.md
related: []
tags:
  - deployment
  - environment-setup
  - multi-node
  - nginx
  - kubernetes
  - commons
  - rancher
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 6bab1d2769922c318f1af24c32e7137e5f96e18354aa4e378816879c59496343
source_urls:
  - https://docs.openg2p.org/operations/deployment/infrastructure-setup/environment-setup-multi-node
---
## Origin

GitBook page at `gitbook/operations/deployment/environment-setup-multi-node.md`, covering Stage 4 of the OpenG2P production deployment flow: creating a namespace and installing Commons on an existing multi-node cluster.

## Summary

This guide describes how to create OpenG2P environments (namespace + services) on an existing multi-node infrastructure where Nginx, the Kubernetes cluster, and storage run on separate nodes. Stage 4 assumes Stages 1–3 are complete (VMs provisioned, DNS+TLS placed, platform installed). The stage has two parallel tracks: a production track where `openg2p-prod.sh` handles scaffolding automatically, and a standalone track using `env-cluster.sh`. In both tracks, Commons (`openg2p-commons-base` + `openg2p-commons-services`) must be installed exclusively from the Rancher UI — never via Helm CLI scripts. The guide also covers TLS certificate placement, Nginx server block creation for citizen traffic, firewall rules, uninstallation, and a known crashloop bug in eSignet/mock-identity post-install.

## Key claims

- Environment setup is Stage 4 of a 5-stage production flow (Procurement → Provisioning → Infrastructure → **Environment** → Modules).
- Multi-node architecture separates three concerns: an Nginx node (TLS termination + reverse proxy), a Kubernetes cluster node or nodes (Istio, Rancher, workloads), and a storage node (host PostgreSQL + MinIO).
- `openg2p-prod.sh --stage environment` creates the namespace, Rancher Project, Istio Gateway, Helm ClusterRepo, and the `commons-postgresql` secret via SSH tunnel; Wireguard is not required for scaffolding.
- Commons must be installed from **Rancher UI → Apps → Charts** only; `automation/environment/` scripts are scaffolding-only and do not install Commons.
- TLS certificates must be wildcard CA-issued certs from commercial or sovereign CAs; Let's Encrypt is acceptable for sandbox/PoC only and is explicitly prohibited for production government deployments.
- The citizen Nginx server block carries no source-IP allowlist; admin blocks (Rancher, Keycloak) retain a `allow`/`deny` allowlist — this implements channel separation so opening public 80/443 does not expose admin tools.
- Opening public 80/443 at the network boundary (AWS Security Group or on-prem perimeter firewall) is a deliberate, separate manual step — the "go-public" action for citizen traffic.
- Each additional environment on the same cluster gets its own namespace, Rancher project, Istio Gateway, and Commons install; the firewall step is not repeated.
- The default uninstall mode removes all Helm releases and data (PVCs, Secrets) but preserves the namespace, Istio Gateway, and Rancher Project; `--full` mode also removes those.
- Hand-created ConfigMaps are deliberately preserved during uninstall; only Helm-labelled ConfigMaps are deleted to avoid destroying seed data or migration payloads.
- eSignet and mock-identity-system can enter `CrashLoopBackOff` with `relation "key_alias" does not exist` because their keymanager schema-init ships as a `helm.sh/hook: post-install` Job that deadlocks `helm --wait`; the fix is to materialise the hook Jobs as regular Jobs by hand.
- Host PostgreSQL on the storage node is firewalled to the compute node only and must be reached from a laptop via SSH tunnel, not a direct connection.
- `env-cluster.sh` and its uninstall counterpart are idempotent.

## Terminology introduced

- **Scaffolding** — the automated creation of the Kubernetes namespace, Rancher Project, Istio Gateway, Helm ClusterRepo, and external-PG secret; distinct from Commons installation.
- **Commons** — the shared infrastructure layer composed of `openg2p-commons-base` (PostgreSQL, Kafka, MinIO, Redis) and `openg2p-commons-services` (Keycloak, eSignet, Superset, ODK).
- **Channel separation** — the pattern of keeping citizen-facing and admin-facing traffic on separate Nginx server blocks with different source-IP allowlist policies.
- **Go-public action** — the deliberate manual step of adding the citizen Nginx server block and opening public 80/443 at the firewall, separate from scaffolding.
- **env-cluster.sh** — the standalone scaffolding script under `automation/environment/`.
- **env-cluster-uninstall.sh** — the teardown script; `--full` removes namespace and Istio resources; default mode preserves them.
- **openg2p-prod.sh** — the production automation script whose `--stage environment` phase performs scaffolding.

## Cross-references

- Rancher (cluster management UI, required for Commons install)
- RKE2 (Kubernetes distribution used in the platform layer)
- Istio (service mesh; Istio Gateway is a scaffolded resource)
- Wireguard (VPN used to reach Rancher; not required for scaffolding itself)
- eSignet (authentication service in commons-services; has the keymanager crashloop bug)
- Keycloak (IAM service in commons-services)
- Farmer Registry, PBMS, SPAR, G2P Bridge (product modules installed after Commons)
- NFS (storage class used by commons chart values)
- MinIO, Kafka, Redis, Superset, ODK (components of commons-services)
- openg2p-deployment repository (hosts `automation/environment/` scripts)
- Prerequisites & Procurement page (Stage 1; covers DNS, TLS cert, firewall checklist)

## Notes for synthesis

- The eSignet/mock-identity keymanager schema deadlock is a named, reproducible bug at the chart level (`openg2p-commons-services`); it should be flagged on any entity page for eSignet or commons-services.
- The admin-vs-citizen channel separation pattern (allowlisted admin blocks + open citizen blocks, both served by the same Nginx) is a non-obvious security design worth capturing in a concept page.
- The strict prohibition on Let's Encrypt for production government deployments is an explicit policy claim — worth cross-referencing if a concept or playbook covers TLS/PKI choices.
- The document distinguishes SSH-tunnel vs Wireguard access patterns for different purposes (scaffolding vs Rancher UI); this nuance is easy to miss and relevant to operator onboarding docs.
- Commons chart versions are tracked at an external changelog URL (`openg2p.github.io/versions/commons/CHANGELOG.html`) — not in this document; synthesis passes should not assume version numbers from here.

## Links in the source

- [openg2p-deployment](https://github.com/OpenG2P/openg2p-deployment)
