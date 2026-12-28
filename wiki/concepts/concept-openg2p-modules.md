---
title: OpenG2P Modules and Their Relationships
type: concept
slug: concept-openg2p-modules
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/bene-360-api/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/commons/README.md
  - raw/repos/farmer-registry/README.md
  - raw/repos/g2p-bridge-connectors/README.md
  - raw/repos/disability-registry/README.md
  - raw/repos/crop-sown-registry/README.md
related:
  - concept-openg2p-platform
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-approval-workflow
  - concept-consent-management
  - concept-registry-thin-overlay-pattern
  - entity-commons
  - entity-awe
  - entity-audit-manager
  - entity-consent-manager
tags:
  - modules
  - architecture
  - registry
  - pbms
  - spar
  - g2p-bridge
  - delivery-chain
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/21106840eb0f60ed7e9abb6c2eac30bcf8965172/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/dc4d45a260d19270d34aaa4b285d3d8dfb5c1229/README.md
  - >-
    https://github.com/OpenG2P/bene-360-api/blob/08e7e34d2e0139ba148f450f70b9d677ba58a9d8/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/727bbbc29f6a561da26576fb45db5dd6db24a6cb/README.md
  - >-
    https://github.com/OpenG2P/commons/blob/13238efb5c91b52b7152af62109b440c5f2f773d/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/e5cb02d149b674c073fe4181af9c7ef0a3efcbaa/README.md
  - >-
    https://github.com/OpenG2P/g2p-bridge-connectors/blob/2ff7e8ba2f3d1f7e15ca37c482383ba2e256d64b/README.md
  - >-
    https://github.com/OpenG2P/disability-registry/blob/1208a6fed5d2e69fed09636406b76c92339afec5/README.md
  - >-
    https://github.com/OpenG2P/crop-sown-registry/blob/f7059e5512125b09922bb69085e14b6fe6a8f741/README.md
cross_input_hash: bd19de396765923143f249919d25a770aaf0917da7bd76f5984934951e58cb39
---
## Definition

OpenG2P is composed of distinct product modules forming a delivery chain from beneficiary identification and registration through to benefit disbursement. The four core pillars are **Registry** (who the beneficiaries are), **PBMS** (what they receive and when), **SPAR** (how to reach them financially), and **G2P Bridge** (disbursing the payment). These are supported by shared platform services: **Commons** (infrastructure), **AWE** (approval workflows), **Audit Manager** (compliance logging), **Consent Manager** (data-sharing consent enforcement), and **IAM/Keycloak** (authentication). **OpenAgriStack** is a vertical stack built on these modules for agricultural programmes.

## Where it appears

**Registry pillar** — the base Registry Platform (no entity page yet for the core platform; it appears as a pinned subchart in all domain registry entities) provides staff API, partner API, DCI search, Registry Connector (ODK Central bridge, webhooks), Celery workers, db-seed, IAM wiring, optional agent portal and beneficiary portal APIs. Domain-specific registries built on it:
- [[entity-farmer-registry]] — agricultural population (individual/household)
- [[entity-disability-registry]] — persons with disability; nine SPDCI registers
- [[entity-agents-registry]] — field agents; institutional records
- [[entity-crop-sown-registry]] — agricultural activity (Cluster + crop-season events; not a beneficiary registry)
- Other registries referenced in sources but lacking entity pages: Social Registry, Livestock Registry, Household Registry, Civil Registry

**PBMS** — no entity page. Referenced as the upstream caller by [[entity-g2p-bridge-connectors]] and [[entity-awe]]. Creates disbursement envelopes from programme eligibility determinations. Included in the June 2025 penetration test (see [[source-gdrive-pdf-1gdijqbeusw9p7h9wlr0qwxiyfk5kepwy]]).

**SPAR** — no entity page. [[entity-g2p-bridge-connectors]] includes `SPARMapper`, which resolves beneficiary IDs to payment accounts via SPAR. Included in June 2025 penetration test (see [[source-gdrive-pdf-1pxdivhyihevk07s6teyswvwlqhsmon7u]]). Provides G2P Connect-compatible Account Mapper API; supports synchronous and asynchronous resolution. Performance benchmarks: [[source-gdrive-sheet-1obbcjhrd7clkqm5uptc-5lqfzabgin0o3w-tmijmzig]].

**G2P Bridge** — [[entity-g2p-bridge-connectors]] is the connector layer; the core bridge is a monorepo not yet ingested as an entity page. Standalone DPI component between Social Protection Systems and Disbursement Service Providers (DSPs). Supports digital cash, physical cash, goods, services, and combinations. See [[source-gitbook-g2p-bridge-readme]] and [[concept-g2p-bridge]].

**Beneficiary Portal** — citizen-facing self-service portal; mentioned across sources as a separate deployment. No entity page in the current wiki.

**AWE (Approval Workflow Engine)** — [[entity-awe]]; generic multi-stage approval service; shared instance per environment in `commons-services`; serves Registry, PBMS, and others. See [[concept-approval-workflow]].

**Audit Manager** — [[entity-audit-manager]]; centralised audit event ingestion; CloudEvents over HTTP → Kafka → time-partitioned PostgreSQL; 7-year default retention.

**Consent Manager** — [[entity-consent-manager]]; PDP for data-sharing consent; registries call it before releasing data to partners. See [[concept-consent-management]].

**IAM / Keycloak** — [[entity-commons]]; provisioned at infrastructure time; four caller groups (staff, agents, beneficiaries, partners). See [[source-gitbook-identity-and-access-management-readme]].

**OpenAgriStack** — a vertical stack: Farmer Registry + Crop Sown Registry + Livestock Registry + Exchange/Composite + Consent Manager + Partner Management + Catalogue (MDS). See [[source-gitbook-open-agri-stack-architecture-readme]] and [[comparison-openagristack]].

**Beneficiary 360 API** — [[entity-bene-360-api]]; schema-only package defining a cross-pillar aggregation contract spanning Registry, PBMS, and G2P Bridge. No implementation yet.

## Variants and decisions

**The delivery chain:**

```
Registries (who) ──▶ PBMS (what/when) ──▶ G2P Bridge ──▶ SPAR (account lookup) ──▶ DSP
     ↑                      │                    ↑
  AWE (approvals)       creates              SPARMapper
  Consent Manager      envelopes             resolves IDs
  Audit Manager                              to accounts
  (cross-cutting, used by multiple pillars)
```

**Standalone vs. integrated deployment**: Each pillar can be deployed independently. G2P Bridge is explicitly positioned as standalone DPI. Registries function without PBMS. SPAR can be queried directly by Bridge without other OpenG2P modules.

**Entity-page gaps**: PBMS, SPAR, Beneficiary Portal, and Registry Platform core (the base chart) do not yet have entity pages in this wiki. These are significant gaps given their central role in the delivery chain. The current 40-entity wiki set covers shared services and domain registries well but is thin on PBMS and SPAR internals.

## Related concepts

- [[concept-openg2p-platform]]
- [[concept-openg2p-deployment]]
- [[concept-registry-thin-overlay-pattern]]
- [[concept-approval-workflow]]
- [[concept-consent-management]]
- [[concept-g2p-bridge]]
- [[comparison-openagristack]]
