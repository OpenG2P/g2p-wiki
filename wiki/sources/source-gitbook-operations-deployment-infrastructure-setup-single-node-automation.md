---
title: Single-Node Deployment Automation
type: source
slug: >-
  source-gitbook-operations-deployment-infrastructure-setup-single-node-automation
sources:
  - gitbook/operations/deployment/infrastructure-setup/single-node-automation.md
related:
  - concept-openg2p-deployment
  - entity-g2p-bridge
  - entity-openg2p-deployment
  - entity-openg2p-helm
  - entity-pbms
  - entity-spar
tags:
  - deployment
  - infrastructure
  - single-node
  - sandbox
  - automation
  - kubernetes
  - rancher
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: c0993881e38da118dc47664c5c0fa74cc681fbfde21b5229dc55b7f604aa74e4
source_urls:
  - >-
    https://docs.openg2p.org/latest/operations/deployment/infrastructure-setup/single-node-automation
---
## Origin

GitBook page at `gitbook/operations/deployment/infrastructure-setup/single-node-automation.md`, part of the OpenG2P Operations → Deployment → Infrastructure Setup section.

## Summary

This document describes an automated shell-script approach to deploying the complete OpenG2P platform on a single Ubuntu VM for sandbox use. Two scripts — `openg2p-infra.sh` and `openg2p-environment.sh` — handle the full lifecycle from a bare VM to running modules, collapsing the five-stage production rollout (procurement, provisioning, infrastructure, environment, modules) into two idempotent script runs. The sandbox is private by default, uses a local CA with self-signed certificates, dnsmasq for `*.openg2p.test` resolution, and Wireguard VPN for client access. Rancher uses local authentication only; per-environment Keycloak is provisioned by the `openg2p-commons-base` Helm chart, not by the infrastructure script.

## Key claims

- Two scripts cover the entire lifecycle: `openg2p-infra.sh` (run once per machine) installs RKE2, Istio, Rancher, Nginx, monitoring/logging; `openg2p-environment.sh` (run once per environment) installs namespace, commons, Registry, PBMS, etc.
- Source code lives in the `openg2p-deployment` GitHub repository under `automation/single-node/`.
- Minimum VM spec: Ubuntu 24.04 LTS, 16 vCPU, 64 GB RAM, 128 GB SSD; recommended AWS instance is `m5a.4xlarge`.
- Cluster logging uses OpenTelemetry + Grafana Loki (not Fluentd/OpenSearch), installed automatically by `openg2p-infra.sh`, with a pre-built "OpenG2P — Logs & Health" Grafana dashboard.
- There is no Keycloak at the infrastructure layer; Rancher uses local (non-SSO) authentication and users are created directly in the Rancher UI.
- Per-environment Keycloak is deployed by the `openg2p-commons-base` Helm chart into the environment namespace; credentials are auto-generated and stored in the `commons-keycloak` Kubernetes secret.
- The sandbox is private by default — web ports 80/443 are reachable only via Wireguard VPN or from inside the VPC, even when the VM has a public IP.
- `public_access: true` in `infra-config.yaml` opens the web ports via ufw/security group; this is explicitly warned as unsafe for production or real data.
- Domain resolution uses dnsmasq on the VM (`*.openg2p.test` → VM IP); clients configure a per-domain DNS rule to use the VM as resolver after connecting over Wireguard.
- The scripts are idempotent — completed steps are skipped; re-running on failure is the intended recovery path.
- Environment setup has two phases: Phase 1 creates TLS cert, Nginx block, namespace, Rancher project, and Istio gateway; Phase 2 installs `openg2p-commons-base` (PostgreSQL, Kafka, MinIO, Redis, SoftHSM, Keycloak) then `openg2p-commons-services` (eSignet, KeyManager, Superset, ODK, master-data, reporting).
- The automation creates two custom Rancher project roles that exclude secrets access: "Project Member (No Secrets)" and "Project Read-Only (No Secrets)".
- Infra Phase 3 pre-registers the OpenG2P Helm repository (`https://openg2p.github.io/openg2p-helm/rancher`) as a Rancher catalog ClusterRepo named `openg2p`.
- Multiple environments can coexist on one VM by running `openg2p-environment.sh` multiple times with different configs; each gets its own namespace and subdomain (e.g., `dev.openg2p.test`, `qa.openg2p.test`).

## Terminology introduced

- **openg2p-infra.sh** — script that installs base infrastructure on the VM (K8s, Istio, Rancher, monitoring, logging); run once per machine.
- **openg2p-environment.sh** — script that creates one OpenG2P environment (namespace + Helm charts); run once per environment.
- **local_domain** — the wildcard base domain for the sandbox (default: `openg2p.test`); all service hostnames are auto-derived from it.
- **openg2p-commons-base** — Helm chart that installs shared infrastructure services per environment, including the per-environment Keycloak instance.
- **openg2p-commons-services** — Helm chart installed after `openg2p-commons-base`; provides application-layer services (eSignet, KeyManager, Superset, ODK, etc.).
- **commons-keycloak** — Kubernetes secret that holds auto-generated Keycloak admin credentials for a given environment.
- **split tunnel** — Wireguard mode where only cluster/VPC traffic is routed through the VPN; internet traffic remains direct.
- **public_access** — config flag that controls whether the VM's web ports (80/443) are opened to the public internet via ufw/security group.

## Cross-references

- OpenG2P Deployment Architecture (openg2p-deployment-model) — referenced for the five-stage production model that single-node collapses.
- openg2p-deployment GitHub repository — hosts the automation scripts under `automation/single-node/`.
- System Monitoring / OpenTelemetry + Grafana Loki — referenced for logging architecture detail.
- Environment Setup for Multi-Node — cross-linked for adding environments to an existing multi-node setup.
- Rancher — cluster management UI installed by the infra script; uses local (non-SSO) authentication.
- RKE2 — the Kubernetes distribution used in the single-node setup.
- Istio — service mesh installed by the infra script; Istio gateways handle hostname routing per environment.
- Keycloak — per-environment identity provider, not a shared infra component.
- eSignet, KeyManager, Superset, ODK — installed by `openg2p-commons-services`; all authenticate via the per-environment Keycloak.

## Notes for synthesis

- The document is explicit that this automation is sandbox-only and is not a substitute for the staged production deployment process; entity pages covering the production deployment model should not conflate the two.
- The infra script's three phases (host setup / Helmfile sync / Rancher config) and the environment script's two phases are distinct — synthesis passes should avoid flattening them into a single "run the scripts" description.
- Registry, PBMS, SPAR, and G2P Bridge module installs are listed as "future" additions to `openg2p-environment.sh` Phase 2 at the time this document was written; entity pages for those modules should not assume they are installed by this automation without verifying the current script.
- The AWS-specific guidance (`m5a.4xlarge`, security group script) is practical operator knowledge not derivable from Helm charts or code — worth surfacing in any deployment entity or playbook page.
