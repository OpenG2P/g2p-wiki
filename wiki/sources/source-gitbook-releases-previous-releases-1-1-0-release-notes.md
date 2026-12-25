---
title: 'Release Notes: OpenG2P 1.1.0'
type: source
slug: source-gitbook-releases-previous-releases-1-1-0-release-notes
sources:
  - gitbook/releases/previous-releases/1.1.0/release-notes.md
related:
  - entity-openg2p-deployment
  - entity-openg2p-helm
tags:
  - release
  - odoo
  - registry
  - program-management
  - payments
  - voucher
  - self-service-portal
  - kubernetes
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: dd00ad7d7ba4c91e9eb0d5e4a56035dd9feceec14792384cb4e381b2a679b97e
source_urls:
  - https://docs.openg2p.org/operations/deployment/previous-releases/1.1.0/release-notes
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

GitBook page at `gitbook/releases/previous-releases/1.1.0/release-notes.md`, documenting the OpenG2P 1.1.0 public release dated 7 August 2023.

## Summary

OpenG2P 1.1.0 is a public benefits delivery platform built on Odoo 15.0, released on 7 August 2023. The release covers the full G2P delivery lifecycle: registration (including offline via ODK and REST API), program management with eligibility rules and multi-stage approval, payments (including a Mojaloop technology demonstration), voucher-based benefit delivery, a self-service portal with e-Signet/MOSIP login, and a monitoring pipeline using Debezium-Kafka-Elasticsearch-Kibana. The release packages 15 GitHub repositories under a single Docker image and Helm-based Kubernetes deployment. Known limitations include missing document upload via REST API, unsupported multiple program configurations, and a status bug where application status advances to "Completed" on entitlement approval rather than on payment dispatch.

## Key claims

- OpenG2P 1.1.0 is based on Odoo 15.0 and released 7 August 2023.
- Registry supports tokenization of foundational IDs, bulk import/export, deduplication via MOSIP or other ID platforms, offline registration (ODK), and REST API registration.
- Program management includes Proxy Means Test plugin, rule-based eligibility, multi-stage approval, and RBAC for program administrators.
- Payments include Mojaloop integration (described as a "technology demonstration"), and support both cyclical and cycle-less payment models.
- Voucher delivery uses digitally signed QR codes, template-based design, and an Android voucher scanner app (reference implementation).
- Self-service portal supports e-Signet/MOSIP login, self-enrolment, document upload, multi-device UI, and real-time status updates.
- Monitoring stack is a Debezium → Kafka → Elasticsearch → Kibana pipeline with customisable dashboards.
- Deployment is Kubernetes-based via Helm charts; 15 repositories compose the release.
- Document/file upload is not supported via the Registry REST API (issue G2P-1011).
- Multiple configurations per program are not supported (issues G2P-206, G2P-1047, G2P-1048, G2P-1072).
- Application status incorrectly transitions to "Completed" on entitlement approval rather than payment dispatch (G2P-1060).
- Program deletion requires manually removing all configuration managers first, even with no beneficiaries (G2P-1041).
- Self-service portal lacks multilingual support for client-generated text (G2P-336).
- Test methodology for this release was manual; test results are tracked in a Google Sheets tracker.

## Terminology introduced

- **Proxy Means Test (PMT)** — an eligibility scoring plugin within program management.
- **Cyclical payments** — recurring payment cycles tied to a program cycle construct.
- **Cycle-less payments** — payments not tied to a defined cycle structure.
- **e-Signet** — authentication mechanism used for self-service portal login alongside MOSIP ID.
- **ODK** — Open Data Kit; used for offline registration.
- **Debezium-Kafka-Elasticsearch-Kibana pipeline** — the monitoring/reporting stack for real-time data updates and dashboards.
- **Voucher scanner app** — Android reference implementation for scanning digitally signed QR code vouchers.
- **Service provider portal** — reference implementation for service providers to claim reimbursements against vouchers.

## Cross-references

- MOSIP ID platform (deduplication and self-service portal authentication)
- e-Signet (self-service portal login)
- Mojaloop (payments integration, technology demonstration)
- ODK / Open Data Kit (offline registration)
- openg2p-program, openg2p-registry, openg2p-self-service-portal, openg2p-auth, openg2p-notifications, openg2p-documents, openg2p-mts, openg2p-security, openg2p-reporting repositories
- openg2p-helm, openg2p-deployment (Kubernetes deployment)
- openg2p-voucher-scanner-app (Android, v0.5.0)
- Odoo 15.0 (base platform)
- Google Sheets test case tracker (linked in release notes)

## Notes for synthesis

- The Mojaloop payment integration is explicitly labelled "technology demonstration" — synthesis passes should not treat it as a production-ready integration without corroborating sources.
- The release bundles 15 repos under Odoo 15.0; any entity pages for these repos should note this as their 1.1.0 baseline.
- Known bugs (G2P-1060, G2P-1041) reveal design gaps in state lifecycle management: entitlement approval and application status are decoupled from actual payment dispatch in this version, and program deletion enforces no automated cleanup of configuration managers.
- The test report is linked to an external Google Sheets document (`source-gdrive-sheet-1ifbrcoybotczyd-yqz-kcglzrxll4qnczmidh9xqs1a` if that sheet corresponds to the same tracker URL).
- Build/deploy guide links in the source are broken (`/broken/pages/...`), so no authoritative deployment instructions are recoverable from this page alone.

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
