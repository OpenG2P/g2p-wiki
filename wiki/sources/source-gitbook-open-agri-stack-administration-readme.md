---
title: 'Source: Open Agri Stack Administration README'
type: source
slug: source-gitbook-open-agri-stack-administration-readme
sources:
  - gitbook/open-agri-stack/administration/README.md
related: []
tags:
  - open-agri-stack
  - administration
  - consent
  - partners
  - keys
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 55478ca5c2fdb6bb88856e20bb1f5aa7658e3f671bfeaa2f1a077dad2709ad29
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/administration
---
## Origin

GitBook page at `gitbook/open-agri-stack/administration/README.md` — the index page for post-install administrative tasks in the Open Agri Stack portals.

## Summary

This page is a navigation index covering the four categories of administrative work performed in the Open Agri Stack after installation. It identifies the responsible actors for each task and links to detailed sub-guides. The four areas are: partner onboarding and management, consent collection and approval, registry data release configuration, and signing key rotation. Two distinct actor types appear throughout: the Exchange's partner manager (and its Keycloak administrator) and partner staff (including a Consent Approver role at the Exchange).

## Key claims

- Partner management covers onboarding, assigning and removing use cases, disabling partners, and provisioning Partner Consent Portal accounts.
- Consent collection is a two-step process: a partner staff member records the farmer's consent, then a Consent Approver at the Exchange approves it.
- Each department controls what its registry releases to the Composite registry independently, and can change that configuration as use cases evolve.
- Key management tasks include replacement, rotation, and responding to a compromised signing key; this is scoped per-install and owned by the operator.

## Terminology introduced

- **Exchange** — the central entity that governs partner relationships and consent approval in the Open Agri Stack.
- **Partner Consent Portal** — the portal used by partner staff to record farmer consents.
- **Composite** — a combined/aggregated registry that receives data released by individual department registries.
- **Consent Approver** — a role at the Exchange responsible for approving consents recorded by partner staff.
- **Partner manager** — the actor at the Exchange (and at each department) responsible for configuring partner access and data release settings.

## Cross-references

- Managing Partners sub-guide (open-agri-stack administration)
- Collecting a Consent sub-guide (open-agri-stack administration)
- Releasing Registry Data to the Composite sub-guide (open-agri-stack administration)
- Keys sub-guide (open-agri-stack administration)
- Keycloak (identity/access management dependency)
- Open Agri Stack Composite registry
- Partner Consent Portal

## Notes for synthesis

The page is an index only; it carries no procedural detail itself. The four linked sub-guides contain the actual content. The two-tier consent approval model (partner staff records → Exchange approver approves) is a notable design pattern worth capturing in a consent lifecycle concept page. The "Composite" registry receiving releases from department registries suggests a federated data aggregation architecture specific to the Open Agri Stack deployment context.
