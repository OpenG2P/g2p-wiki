# Interview guide — `deployment-execution.automation-scripts`

> **Area:** Deployment execution & automation  ·  **Status:** partial  ·  **Priority:** 5  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How do the single-node and three-node automation scripts work, and where do they need manual help?**

_Why it matters:_ This IS the automation the Advisor must eventually generate/drive.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-operations-deployment-infrastructure-setup-three-node-automation-readme]]** (confidence: high) — This document describes the `openg2p-prod.sh` orchestrator script that provisions a complete production OpenG2P infrastructure across three Ubuntu 24.04 VMs from an admin's laptop in a single command. The three VMs are role-specialised: a Reverse Proxy node (Nginx + Wireguard VPN), a Compute node (RKE2 Kubernetes + Istio + Rancher + monitoring + logging), and a Storage node (NFS + host PostgreSQL 16). The orchestrator is idempotent and resumable via laptop-side `.state/` markers and per-node `/v
- **[[source-gitbook-operations-deployment-infrastructure-setup-single-node-automation]]** (confidence: high) — This source documents a two-script automation that collapses the full OpenG2P platform deployment onto a single VM. `openg2p-infra.sh` installs base infrastructure (RKE2/K8s, Istio, Rancher, monitoring, logging) once per machine; `openg2p-environment.sh` creates a named environment (namespace, commons charts, future modules) and can be run multiple times for multiple environments. Two domain modes are supported: `local` (dnsmasq + local CA + Wireguard, zero external dependencies) and `custom` (r
- **[[source-gitbook-deployment-deployment-guide-keycloak-keycloak-init-automation]]** (confidence: high) — The `keycloak-init` tool automates bulk creation of Keycloak realms and clients during environment setup. It is implemented as a Python script packaged as a Docker image and deployed via a Helm chart on Kubernetes. The tool is fully idempotent — re-running it leaves existing realms, clients, roles, secrets, themes, and users untouched. Client secrets are auto-generated and stored as Kubernetes secrets so that module Helm charts can consume them without receiving secrets as explicit parameters. V

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. "The three-node script uses laptop-side `.state/` markers and per-node `/var/` markers for resumability — walk me through the last time resumption actually failed: what state did the markers show, what had really happened on the node, and what did you have to do to unstick it?**

_Answer:_ 

**Q2. "At what point during a three-node run do you stop trusting the script and start watching closely? What specific log line or timing threshold tells you something is about to go wrong rather than just slow?**

_Answer:_ 

**Q3. "The single-node `openg2p-environment.sh` is designed to be run multiple times for multiple environments on the same VM. In practice, what breaks on the second or third environment run that didn't break on the first — and what do you do before re-running to prevent it?**

_Answer:_ 

**Q4. "When a site uses `custom` domain mode, what DNS and certificate preconditions must be true *before* you launch the script, and what is the symptom — and the fix — when one of those preconditions is only partially met?**

_Answer:_ 

**Q5. "Which step in the three-node automation most often requires a manual SSH intervention mid-run (not a full restart), what command do you actually run, and at what stage is it safe to let the orchestrator resume?**

_Answer:_ 

**Q6. "How do you verify that keycloak-init completed correctly after the automation finishes? What is the quickest check that distinguishes 'idempotent no-op because realm already existed' from 'silently skipped because of a permissions error'?**

_Answer:_ 

**Q7. "When the Compute node's RKE2 join to the cluster takes longer than expected, what is your threshold in minutes before you intervene, and what is the first thing you check — on the Compute node, on the Reverse Proxy node, or from the admin laptop?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] the actual automation scripts + a deployment log from a real run

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=deployment-execution.automation-scripts area=deployment-execution priority=5 tacit=true -->
