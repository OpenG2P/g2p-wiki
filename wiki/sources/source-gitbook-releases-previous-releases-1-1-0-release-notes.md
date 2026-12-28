---
title: 'Release Notes: OpenG2P 1.1.0 (August 2023)'
type: source
slug: source-gitbook-releases-previous-releases-1-1-0-release-notes
sources:
  - gitbook/releases/previous-releases/1.1.0/release-notes.md
related: []
tags:
  - release-notes
  - 1.1.0
  - odoo
  - registry
  - program-management
  - payments
  - self-service-portal
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: e01f5901511c2df9184cc5d6c48ac8b1631a717eeb76a8773b1f864d718e7901
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/previous-releases/1.1.0/release-notes
external_refs:
  - kind: jira
    key: G2P-1011
    url: 'https://openg2p.atlassian.net/browse/G2P-1011'
  - kind: jira
    key: G2P-180
    url: 'https://openg2p.atlassian.net/browse/G2P-180'
  - kind: jira
    key: G2P-206
    url: 'https://openg2p.atlassian.net/browse/G2P-206'
  - kind: jira
    key: G2P-1047
    url: 'https://openg2p.atlassian.net/browse/G2P-1047'
  - kind: jira
    key: G2P-1048
    url: 'https://openg2p.atlassian.net/browse/G2P-1048'
  - kind: jira
    key: G2P-1072
    url: 'https://openg2p.atlassian.net/browse/G2P-1072'
  - kind: jira
    key: G2P-1040
    url: 'https://openg2p.atlassian.net/browse/G2P-1040'
  - kind: jira
    key: G2P-1060
    url: 'https://openg2p.atlassian.net/browse/G2P-1060'
  - kind: jira
    key: G2P-1041
    url: 'https://openg2p.atlassian.net/browse/G2P-1041'
  - kind: jira
    key: G2P-336
    url: 'https://openg2p.atlassian.net/browse/G2P-336'
---
## Origin

GitBook documentation page at `gitbook/releases/previous-releases/1.1.0/release-notes.md`, part of the OpenG2P official documentation for the 1.1.0 release dated 7 August 2023.

## Summary

OpenG2P 1.1.0 is a public benefits delivery platform built on Odoo 15.0, released on 7 August 2023. The release covers the full benefits delivery lifecycle — from beneficiary registration through program management and payments — with notable additions including a self-service portal (login via e-Signet/MOSIP), voucher-based benefit delivery with a companion Android scanner app, and a Debezium-Kafka-Elasticsearch-Kibana monitoring pipeline. The platform is packaged as a Docker image with Kubernetes deployment support via Helm charts. Several known limitations exist around multi-configuration programs, registry REST API file uploads, and record merging.

## Key claims

- OpenG2P 1.1.0 is based on Odoo 15.0 and released on 7 August 2023.
- Registry supports tokenisation of foundational IDs, bulk import/export, deduplication via MOSIP or any ID platform, offline registration via ODK, and REST API registration.
- Program management supports rule-based eligibility, Proxy Means Test plugin, multi-stage approval workflows, and role-based access control.
- Payments integration with Mojaloop is included as a technology demonstration only; cyclical and cycle-less payments are supported.
- Voucher-based benefit delivery uses digitally signed QR codes with a template-based design and a reference Android scanner app.
- Self-service portal supports login via e-Signet and MOSIP ID, self-enrolment into programs, document uploads, multi-device UI, and real-time status updates.
- A service provider portal (reference implementation) supports reimbursements against vouchers and payment instruction generation.
- Monitoring uses a Debezium → Kafka → Elasticsearch → Kibana pipeline with customisable dashboards.
- Production deployment targets Kubernetes via Helm charts.
- Fifteen GitHub repositories are tagged at v1.1.0 (or v0.5.0 for the voucher scanner app).
- Known limitations include: no file upload via Registry REST API, issues with registry record merging, no support for multiple configurations per program, incorrect application status transition on entitlement approval, and no multilingual support for client-generated text on the self-service portal.

## Terminology introduced

- **Proxy Means Test (PMT)** — a plugin for eligibility determination based on a proxy means test methodology.
- **Cycle / Cycle-less payments** — two payment cadence modes; cyclical ties disbursements to defined program cycles, cycle-less allows ad hoc disbursement.
- **On-demand assistance** — an immediate individual assistance workflow triggered by a beneficiary application, distinct from programme-scheduled disbursements.
- **MTS (openg2p-mts)** — a repository included in the release; likely the MOSIP Token Seeder or equivalent tokenisation service.
- **e-Signet** — an identity authentication service used for self-service portal login alongside MOSIP ID.

## Cross-references

- MOSIP — used for deduplication and self-service portal authentication.
- e-Signet — authentication layer for the self-service portal.
- Mojaloop — payments integration (technology demonstration).
- ODK — offline registration tool.
- Odoo 15.0 — the base ERP/framework on which the platform is built.
- openg2p-program, openg2p-registry, openg2p-self-service-portal, openg2p-auth, openg2p-notifications, openg2p-documents, openg2p-reporting, openg2p-voucher-scanner-app — constituent repositories.
- Debezium, Kafka, Elasticsearch, Kibana — monitoring and reporting pipeline components.

## Notes for synthesis

- The Mojaloop integration is explicitly labelled a "technology demonstration," not a production-ready feature — this distinction should be preserved in any entity page covering payments.
- The service provider portal is a "reference implementation," meaning it may not be a supported production component.
- The known issue around application status transitioning to "Completed" on entitlement approval (rather than on payment sent) is a semantic lifecycle bug worth noting in any state-machine documentation for the program/entitlement entity.
- The openg2p-mts repository is listed without explanation; synthesis should clarify whether this is the MOSIP Token Seeder.
- Testing methodology was entirely manual for this release — relevant context for confidence levels when referencing 1.1.0 behaviour.

## Links in the source

- [Reporting](https://github.com/OpenG2P/openg2p-reporting/tree/1.1.0)
- [Voucher scan Android app](https://github.com/OpenG2P/openg2p-voucher-scanner-app/releases/tag/v0.5.0)
- [Helm charts](https://github.com/OpenG2P/openg2p-helm/tree/1.1.0)
- [Scripts](https://github.com/OpenG2P/openg2p-deployment/tree/1.1.0)
- [OpenG2P/openg2p-program/tree/v1.1.0](https://github.com/OpenG2P/openg2p-program/tree/v1.1.0)
- [OpenG2P/openg2p-registry/tree/v1.1.0](https://github.com/OpenG2P/openg2p-registry/tree/v1.1.0)
- [OpenG2P/openg2p-self-service-portal/tree/v1.1.0](https://github.com/OpenG2P/openg2p-self-service-portal/tree/v1.1.0)
- [OpenG2P/openg2p-auth/tree/v1.1.0](https://github.com/OpenG2P/openg2p-auth/tree/v1.1.0)
- [OpenG2P/openg2p-theme/tree/v1.1.0](https://github.com/OpenG2P/openg2p-theme/tree/v1.1.0)
- [OpenG2P/openg2p-notifications/tree/v1.1.0](https://github.com/OpenG2P/openg2p-notifications/tree/v1.1.0)
- [OpenG2P/openg2p-documents/tree/v1.1.0](https://github.com/OpenG2P/openg2p-documents/tree/v1.1.0)
- [OpenG2P/odoo-json-field/tree/v1.1.0](https://github.com/OpenG2P/odoo-json-field/tree/v1.1.0)
- [OpenG2P/openg2p-mts/tree/v1.1.0](https://github.com/OpenG2P/openg2p-mts/tree/v1.1.0)
- [OpenG2P/openg2p-security/tree/v1.1.0](https://github.com/OpenG2P/openg2p-security/tree/v1.1.0)
- [OpenG2P/openg2p-packaging](https://github.com/OpenG2P/openg2p-packaging)
- [OpenG2P/openg2p-helm/tree/v1.1.0](https://github.com/OpenG2P/openg2p-helm/tree/v1.1.0)
- [OpenG2P/openg2p-deployment/tree/v1.1.0](https://github.com/OpenG2P/openg2p-deployment/tree/v1.1.0)
- [OpenG2P/openg2p-reporting/tree/v1.1.0](https://github.com/OpenG2P/openg2p-reporting/tree/v1.1.0)
