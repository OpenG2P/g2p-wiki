---
title: OpenAgriStack 1.0.0 Release Notes
type: source
slug: source-gitbook-open-agri-stack-versions-1-0-0
sources:
  - gitbook/open-agri-stack/versions/1.0.0.md
related: []
tags:
  - open-agri-stack
  - release-notes
  - versions
  - agriculture
  - registries
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: c7225a142ce27aace1bd6113d65d0ccdf4735b61c384d5af4f5158f0bfd4783a
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/versions/1.0.0
external_refs:
  - kind: jira
    key: G2P-6022
    url: 'https://openg2p.atlassian.net/browse/G2P-6022'
  - kind: jira
    key: G2P-6023
    url: 'https://openg2p.atlassian.net/browse/G2P-6023'
  - kind: jira
    key: G2P-6031
    url: 'https://openg2p.atlassian.net/browse/G2P-6031'
  - kind: jira
    key: G2P-6056
    url: 'https://openg2p.atlassian.net/browse/G2P-6056'
---
## Origin

GitBook page at `gitbook/open-agri-stack/versions/1.0.0.md`, the official release notes for OpenAgriStack (OAS) version 1.0.0, released 15 December 2026.

## Summary

OpenAgriStack 1.0.0 is the first production release of OpenG2P's agricultural data-sharing platform, bundling four domain registries (Farmer, Crop Sown, Livestock, Agents), a Composite cross-registry query layer, and a full set of platform services (IAM, Staff Portal, Consent Management, Partner Management, Audit Manager, Master Data Service, Approval Workflow Engine, ID Generator, Connector, Verifiable Credentials). The release is built on a federated architecture where each department runs its own sovereign registry, with consent-checked data sharing for external consumers such as banks, insurers, and agritechs. All modules are licensed under MPL 2.0 and implement open standards (DCI registry APIs, W3C Verifiable Credentials, OpenID Connect, DEPA-style consent). The bundle is deployed on Kubernetes via Helm charts and ships with ready-made analytics dashboards, verifiable-credential issuance, and UI extensibility without forking the base platform. Four known issues are tracked in Jira at the time of release, all non-blocking for partner queries.

## Key claims

- OAS 1.0.0 was released on 15 December 2026.
- The bundle contains four reference registries: Farmer Registry 1.4.2, Crop Sown Registry 1.0.2, Livestock Registry 1.0.2, and Agents Registry 1.0.2.
- A Composite module (1.0.1) provides a single query surface across multiple registries; the Exchange-level integration pattern allows one onboarding, one consent, and one call to reach data from many departments.
- All registries are sovereign — each department holds its own data; OAS federates without centralising.
- Consent is checked on every data request; external partners (banks, insurers, agritechs) cannot access farmer data without the farmer's explicit consent.
- Registries issue tamper-proof verifiable credentials (W3C VC standard) with QR codes that verify offline; this uses MOSIP's Inji Certify 0.14.0 and Inji Verify 0.18.2.
- The Master Data Service (Catalogue, 1.2.0) provides a single national vocabulary for crops, seeds, inputs, livestock, land, and locations, shared by every registry.
- UI extensibility is achieved without forking: each registry adds screens over a pinned Registry Platform, and deployments restyle the catalogue admin UI from their own repositories.
- The commons stack ships as two Helm charts: `openg2p-commons-base` and `openg2p-commons-services`, both at 2.4.1.
- Third-party dependencies include PostgreSQL 16.4, Keycloak 24.0.5, Redis 7.2.5, Kafka 3.7.1, Novu 3.19.0, MongoDB 6.0.10, Superset 4.0.1, ODK Central v2025.2.1, eSignet 1.4.1, WebSub 1.3.2, Artifactory 1.4.1-ES, MOSIP Mock Identity System 0.9.3, and Keymanager 1.2.1.0.
- End-to-end testing uses [`scripts/test_install.py`](https://github.com/OpenG2P/open-agri-stack/blob/1.0.1/scripts/test_install.py) in the `open-agri-stack` repo, which sends a signed partner query for one farmer through every registry in a use case and verifies the signed response.
- All modules are open source under Mozilla Public License 2.0.
- Known issues at release: navigation to Crop Seasons from Registry Section broken (G2P-6022), Livestock Registry document upload broken (G2P-6023), activity register screens from widget-driven configuration incomplete (G2P-6031), and Composite console staff session token refresh rejected by Keycloak on the Exchange (G2P-6056; partner queries unaffected).
- Postgres Init (1.2.0) publishes via its own workflow rather than the shared release pipeline.

## Terminology introduced

- **OpenAgriStack (OAS)** — OpenG2P's agricultural data-sharing stack; the bundle of registries, platform services, libraries, and third-party dependencies described in this release.
- **Composite** — a module in OAS that provides a unified cross-registry query layer, allowing a single call to aggregate data from multiple domain registries.
- **Exchange** — the OAS integration layer where consent is enforced and partner queries are routed; runs as a separate namespace in the reference topology.
- **Country Packs (OpenG2P Data)** — the `openg2p-data` package (1.0.0) providing national vocabulary data (crops, seeds, inputs, livestock, land, locations) loaded into the Master Data Service at deploy time.
- **Sovereign registry** — each department's registry, which holds its own data independently and is not centralised even when federated via OAS.
- **Garage** — an S3-compatible object-storage service (Deuxfleurs Garage 2.2.0) bundled as the blob store for OAS.

## Cross-references

- Farmer Registry (product module, v1.4.2)
- Crop Sown Registry (product module, v1.0.2)
- Livestock Registry (product module, v1.0.2)
- Agents Registry (product module, v1.0.2)
- Registry Platform (service, v1.3.2)
- Identity and Access Management / IAM service (v1.5.0)
- Staff Portal (v1.3.0)
- Consent Management (v1.1.0)
- Partner Management (v1.1.0)
- Audit Manager (v1.3.1)
- Master Data Service / Catalogue (v1.2.0)
- Approval Workflow Engine (AWE, v1.3.0)
- ID Generator (v1.1.2)
- Connector / Registry Connector (v1.1.0)
- Verifiable Credentials / VC Issuance (wrapping Inji Certify 0.14.0 and Inji Verify 0.18.2)
- Commons deployment (Commons Base and Commons Services Helm charts, v2.4.1)
- FastAPI Common library (v1.4.0)
- IAM Core library (v1.5.0, Python package `iam-core`)
- Notifications (Notification Connector + Notification Client, v1.0.0)
- Registry Widgets (`@openg2p/registry-widgets`, v1.2.0)
- G2P Connect Common (`openg2p-g2pconnect-common-lib`, v2.0.0)
- Reporting and Analytics (powered by Superset 4.0.1)
- ODK Central (v2025.2.1, used for field data collection)
- eSignet (MOSIP, v1.4.1, used for OpenID Connect authentication)
- WebSub (MOSIP, v1.3.2, used for event pub/sub)
- MOSIP ecosystem (eSignet, Inji Certify, Inji Verify, Keymanager, Mock Identity System)
- DCI registry API standard
- W3C Verifiable Credentials standard
- DEPA-style consent framework

## Notes for synthesis

- This page is a version manifest and release notes document; it is the authoritative bill of materials for OAS 1.0.0 but does not describe architecture or rationale in depth — those live in linked pages (`architecture/`, `registries/`, `deployment/`).
- The Composite module's source code lives in the `open-agri-stack` repository itself (not a separate repo), which is worth noting when building an entity page for the Composite.
- Registry Widgets v1.2.0 ships from `registry-platform @ 1.3.1` (note: the bundle pins Registry Platform at 1.3.2, but the widgets library version note cites 1.3.1 as its source tag — a minor inconsistency to flag if entity pages for Registry Platform are written).
- Known issue G2P-6056 (Composite console staff token refresh) affects the Staff Portal experience on the Exchange but does not affect partner (machine-to-machine) queries; this is a behavioural nuance relevant to any entity page on the Composite or Staff Portal.
- The QA testing report is noted as "to be added" in the Testing section — this is a gap in the release documentation.
- Postgres Init and the notifications packages publish via their own pipelines rather than the shared OAS release pipeline, which may affect version tracking in automated tooling.

## Links in the source

- [farmer-registry @ 1.4.2](https://github.com/OpenG2P/farmer-registry/tree/1.4.2)
- [crop-sown-registry @ 1.0.2](https://github.com/OpenG2P/crop-sown-registry/tree/1.0.2)
- [live-stock-registry @ 1.0.2](https://github.com/OpenG2P/live-stock-registry/tree/1.0.2)
- [agents-registry @ 1.0.2](https://github.com/OpenG2P/agents-registry/tree/1.0.2)
- [open-agri-stack @ 1.0.1](https://github.com/OpenG2P/open-agri-stack/tree/1.0.1)
- [commons @ 2.4.1](https://github.com/OpenG2P/commons/tree/2.4.1)
- [registry-platform @ 1.3.2](https://github.com/OpenG2P/registry-platform/tree/1.3.2)
- [iam @ 1.5.0](https://github.com/OpenG2P/iam/tree/1.5.0)
- [staff-portal @ 1.3.0](https://github.com/OpenG2P/staff-portal/tree/1.3.0)
- [consent-manager @ 1.1.0](https://github.com/OpenG2P/consent-manager/tree/1.1.0)
- [partner-management @ 1.1.0](https://github.com/OpenG2P/partner-management/tree/1.1.0)
- [audit-manager @ 1.3.1](https://github.com/OpenG2P/audit-manager/tree/1.3.1)
- [master-data-service @ 1.2.0](https://github.com/OpenG2P/master-data-service/tree/1.2.0)
- [awe @ 1.3.0](https://github.com/OpenG2P/awe/tree/1.3.0)
- [id-generator @ 1.1.2](https://github.com/OpenG2P/id-generator/tree/1.1.2)
- [registry-connector @ 1.1.0](https://github.com/OpenG2P/registry-connector/tree/1.1.0)
- [verifiable-credentials @ 1.0.1](https://github.com/OpenG2P/verifiable-credentials/tree/1.0.1)
- [keycloak-themes @ 4d49e41](https://github.com/OpenG2P/keycloak-themes/tree/4d49e41d6687af6e36b2589be900e10cec48d60a)
- [1.2.0](https://github.com/OpenG2P/postgres-init/releases/tag/v1.2.0)
- [postgres-init @ v1.2.0](https://github.com/OpenG2P/postgres-init/tree/v1.2.0)
- [keycloak-init @ 1.3.0](https://github.com/OpenG2P/keycloak-init/tree/1.3.0)
- [openg2p-fastapi-common @ 1.4.0](https://github.com/OpenG2P/openg2p-fastapi-common/tree/1.4.0)
- [iam @ 1.5.0, iam-core](https://github.com/OpenG2P/iam/tree/1.5.0/iam-core)
- [1.0.0](https://github.com/OpenG2P/notifications/releases/tag/1.0.0)
- [notifications @ 1.0.0, connector](https://github.com/OpenG2P/notifications/tree/1.0.0/connector)
- [notifications @ 1.0.0, client](https://github.com/OpenG2P/notifications/tree/1.0.0/client)
- [registry-platform @ 1.3.1, ui/ui-widgets](https://github.com/OpenG2P/registry-platform/tree/1.3.1/ui/ui-widgets)
- [openg2p-g2pconnect-common @ v2.0.0](https://github.com/OpenG2P/openg2p-g2pconnect-common/tree/v2.0.0)
- [openg2p-data @ 1.0.0](https://github.com/OpenG2P/openg2p-data/tree/1.0.0)
- [mock-id-system @ 1.0.0](https://github.com/OpenG2P/mock-id-system/tree/1.0.0)
- [github.com/OpenG2P/open-agri-stack/issues](https://github.com/OpenG2P/open-agri-stack/issues)
