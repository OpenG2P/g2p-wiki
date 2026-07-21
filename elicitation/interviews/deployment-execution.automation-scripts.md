# Interview guide — `deployment-execution.automation-scripts`

> **Area:** Deployment execution & automation  ·  **Status:** partial  ·  **Priority:** 30  ·  **Tacit:** yes
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How do the single-node and three-node automation scripts work, and where do they need manual help?**

_Why it matters:_ This IS the automation the Advisor must eventually generate/drive.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-operations-deployment-infrastructure-setup-single-node-automation]]** (confidence: high) — This document describes an automated shell-script approach to deploying the complete OpenG2P platform on a single Ubuntu VM for sandbox use. Two scripts — `openg2p-infra.sh` and `openg2p-environment.sh` — handle the full lifecycle from a bare VM to running modules, collapsing the five-stage production rollout (procurement, provisioning, infrastructure, environment, modules) into two idempotent script runs. The sandbox is private by default, uses a local CA with self-signed certificates, dnsmasq 
- **[[source-gitbook-operations-deployment-infrastructure-setup-production-automation-readme]]** (confidence: high) — This document is the authoritative reference for the production infrastructure automation script (`openg2p-prod.sh`) that provisions the OpenG2P platform across three role-specialised Ubuntu 24.04 VMs — Reverse Proxy (Nginx + Wireguard), Compute (RKE2 Kubernetes + Istio + Rancher + monitoring/logging), and Storage (NFS + host PostgreSQL 16) — driven entirely from the operator's laptop. The automation is idempotent, resumable via per-node state markers, and requires a single flat YAML config file
- **[[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]]** (confidence: high) — The `keycloak-init` tool automates bulk creation of Keycloak realms and clients during environment setup. It is implemented as a Python script packaged as a Docker image and deployed via a Helm chart on Kubernetes. The tool is fully idempotent — re-running it leaves existing realms, clients, roles, secrets, themes, and users untouched. Client secrets are auto-generated and stored as Kubernetes secrets so that module Helm charts can consume them without receiving secrets as explicit parameters. V

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Where do the automation scripts reliably fail, and what manual steps do you always add?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] the actual automation scripts + a deployment log from a real run

## Why this surfaced (evidence)

- _(contradictions)_ awe-deployment-per-module-vs-shared-environment
- _(contradictions)_ awe-one-per-module-vs-shared-per-environment
- _(contradictions)_ g2p-bridge-helm-chart-github-pages-vs-gitlab
- _(contradictions)_ registry-celery-broker-redis-vs-rabbitmq
- _(contradictions)_ awe-shared-vs-per-module-deployment

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=deployment-execution.automation-scripts area=deployment-execution priority=30 tacit=true -->
