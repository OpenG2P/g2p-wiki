---
title: OpenG2P Platform Overview
type: concept
slug: concept-openg2p-platform
sources:
  - raw/repos/g2p-bridge/README.md
  - raw/repos/audit-manager/README.md
  - raw/repos/awe/README.md
  - raw/repos/consent-manager/README.md
  - raw/repos/national-social-registry/README.md
  - raw/repos/farmer-registry/README.md
related:
  - concept-openg2p-modules
  - concept-openg2p-stack
  - concept-openg2p-deployment
  - concept-openg2p-security
  - entity-g2p-bridge
  - entity-national-social-registry
tags:
  - platform
  - overview
  - dpi
  - dpg
  - g2p
created: 2026-07-20T00:00:00.000Z
updated: 2026-07-20T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/g2p-bridge/blob/4bcae93fcd9b7c82f280f189c8f52441ff07e36b/README.md
  - >-
    https://github.com/OpenG2P/audit-manager/blob/b63bc7753efed44a199939a6033c99539d628295/README.md
  - >-
    https://github.com/OpenG2P/awe/blob/201996b6919f3e74def2b6bac25cf5306c5f2e3c/README.md
  - >-
    https://github.com/OpenG2P/consent-manager/blob/954ee5f21b87245c3c5dfc2583552881f23d4f77/README.md
  - >-
    https://github.com/OpenG2P/national-social-registry/blob/3e44be794f1759d453862f632845e5fd378c5c0a/README.md
  - >-
    https://github.com/OpenG2P/farmer-registry/blob/03eb3cad247750a8f7881beefb88105ebde0c9bd/README.md
---
## Definition

OpenG2P is an open-source Digital Public Infrastructure (DPI) platform designed to help governments and humanitarian agencies deliver cash transfers and social benefits directly to individuals at scale. It provides the full technical stack for a government-to-person delivery chain: identifying and registering beneficiaries, determining eligibility, authorising payments, disbursing funds or in-kind benefits through financial institutions, and auditing every action. Modules are independently deployable but designed to interoperate, enabling adopters to deploy the full stack or slot individual components into existing national systems. The platform is licensed under MPL 2.0 (OpenG2P-originated components) and LGPLv3 (Odoo-derived components), qualifying it as a Digital Public Good (DPG). It has been used in live deployments across multiple countries and tested against OWASP security standards by third-party auditors as of mid-2025.

## Where it appears

- **Registry module** — beneficiary data management; domain-specific variants include [[entity-farmer-registry]] and [[entity-national-social-registry]], both built on a shared OpenG2P Registry Platform.
- **PBMS** — Programme and Benefits Management System; manages programme definitions, eligibility computation, and disbursement cycles; hands off payment orders to G2P Bridge.
- **SPAR** — Social Payments Account Registry; maps beneficiary IDs to financial account addresses (bank accounts, mobile wallets); consumed by G2P Bridge for ID resolution.
- **G2P Bridge** — [[entity-g2p-bridge]]; middleware between PBMS and financial institutions; manages disbursement envelopes, async bank processing, and MT940 reconciliation.
- **Supporting services**: [[entity-audit-manager]] (centralised audit sink), [[entity-awe]] (approval workflow engine), [[entity-consent-manager]] (data-sharing PDP), [[entity-iam-service]] (auth backbone), [[entity-id-generator]] (unique ID pools), [[entity-master-data-service]] (geo and partner reference data), [[entity-keycloak-init]] (IAM bootstrap).

## Variants and decisions

**Full-stack vs. modular adoption**: Adopters can deploy the entire OpenG2P stack (Registry → PBMS → G2P Bridge → bank) or integrate individual components with existing national systems. G2P Bridge is explicitly designed as a standalone DPI component that requires only a PBMS on one side and a bank or DSP on the other.

**Domain-specific registries vs. generic platform**: The Registry Platform provides the generic capability; domain-specific charts (Farmer Registry, NSR) layer on top with domain-specific data models, ID configurations, and IAM registration. New domains can be added as new deployment charts without forking the core.

**DPI positioning**: OpenG2P avoids proprietary integration methods in favour of open standards (DCI for registry interoperability, G2P Connect for account mapping, OIDC for authentication, CloudEvents for audit), making it composable with other national DPI components such as MOSIP (identity) and IUDX (urban data exchange). See [[source-gitbook-interoperability]] and [[source-gitbook-blogs-dynamic-registry-a-foundation-for-effective-g2p-delivery]].

## Related concepts

- [[concept-openg2p-modules]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-deployment]]
- [[concept-openg2p-security]]
- [[concept-consent-enforcement]]
- [[concept-partner-signing]]
