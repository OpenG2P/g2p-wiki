---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources: []
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - concept-interoperability
  - concept-registry-gen2-architecture
  - entity-openg2p-registry-gen2-deployment
tags:
  - platform
  - overview
  - dpg
  - dpi
  - g2p
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: low
source_urls: []
---
## Definition

OpenG2P (Open Government-to-Person) is an open-source digital public infrastructure (DPI) platform for governments to implement social protection delivery at scale. It is recognised as a Digital Public Good (DPG) and is designed to be adopted by countries as a configurable, extensible platform rather than a monolithic application. The platform provides core functional modules — Registry (beneficiary and social registry), PBMS (Program and Beneficiary Management System), SPAR (Social Protection Account Registry), and G2P Bridge (payment system integration) — alongside shared platform services including an Approval Workflow Engine, Audit Manager, and an IAM layer. OpenG2P runs on Kubernetes, is packaged as Helm charts, and is designed end-to-end for interoperability with open standards including G2P Connect, DCI, and GovStack Building Blocks.

## Where it appears

- [[source-gitbook-interoperability]] — describes OpenG2P's positioning as DPG/DPI and its implementation of open interoperability standards (G2P Connect, DCI, GovStack); active participation in standards bodies
- [[source-gitbook-platform-architecture-platform-tech-architecture]] — top-level platform architecture diagram (visual only; no prose enumeration of components)
- [[source-gitbook-platform-architecture-pbms-tech-architecture]] — PBMS module architecture diagram
- [[source-gitbook-platform-architecture-registry-tech-architecture]] — Registry module architecture diagram
- [[source-gitbook-platform-architecture-async-processes-tech-architecture]] — background processing architecture diagram
- [[source-gitbook-platform-platform-services-approval-workflow-engine-readme]] — AWE as a platform-level shared service consumed by Registry and PBMS
- [[source-gitbook-platform-platform-services-audit-manager-functional-specifications]] — Audit Manager as a platform-level shared service
- [[entity-openg2p-registry-gen2-deployment]] — Registry module deployed as a Helm umbrella chart
- [[entity-farmer-registry]] and [[entity-national-social-registry]] — domain-specific Registry instantiations, illustrating the platform's extensibility

## Variants and decisions

- **Module selection**: Governments adopt subsets of the platform based on programme type — a standalone national social registry is documented (NSR); full PBMS + Registry + SPAR + Bridge deployments are the complete stack.
- **Hosting options**: Self-hosted on-premises (bare-metal or VMware) or cloud (AWS, Azure). The platform prescribes Kubernetes as the only documented runtime. See [[concept-openg2p-deployment]].
- **Extensibility via thin wrappers**: Domain-specific registries extend the base Registry platform with a Python extension package and a Helm wrapper chart, contributing only domain-specific concerns. See [[concept-registry-extension-pattern]].
- **Single-tenant per environment**: Multi-programme deployments run separate namespaces within the same Kubernetes cluster rather than a multi-tenant application layer.

## Related concepts

- [[concept-openg2p-modules]] — what each module does and how they interconnect
- [[concept-openg2p-stack]] — the technology stack underpinning the platform
- [[concept-openg2p-deployment]] — how the platform deploys to Kubernetes
- [[concept-openg2p-security]] — the platform's security posture
- [[concept-interoperability]] — the open standards the platform implements
- [[concept-registry-gen2-architecture]] — the Registry module's internal architecture

**Gap**: The primary platform README (`source-gitbook-readme`) was not present in the source summaries for this synthesis pass. Module descriptions here (PBMS, SPAR, G2P Bridge) are inferred from architecture diagram page titles and the interoperability source; authoritative prose descriptions of each module's purpose are not yet captured. This page should be revisited when `raw/gitbook/README.md` or the OpenG2P website snapshot is ingested.
