---
title: 'Release Notes: OpenG2P 1.1.0'
type: source
slug: source-gitbook-releases-previous-releases-1-1-0-release-notes
sources:
  - gitbook/releases/previous-releases/1.1.0/release-notes.md
related:
  - concept-monitoring-reporting
tags:
  - release-notes
  - v1.1.0
  - odoo
  - registry
  - program-management
  - payments
  - self-service-portal
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: dd00ad7d7ba4c91e9eb0d5e4a56035dd9feceec14792384cb4e381b2a679b97e
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/previous-releases/1.1.0/release-notes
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

OpenG2P 1.1.0 is a public benefits delivery platform built on Odoo 15.0, released on 7 August 2023. The release covers the full G2P delivery lifecycle: beneficiary registration, program management, eligibility determination, payment disbursement, and self-service enrolment. It incorporates feedback from pilot and test runs across multiple countries. The release ships as a Docker package alongside separate non-Odoo components for reporting, a voucher scanner Android app, Helm charts, and deployment scripts. Fifteen GitHub repositories are versioned at v1.1.0, with the exception of the packaging repo (pinned to main) and the voucher scanner app (v0.5.0).

## Key claims

- OpenG2P 1.1.0 is based on Odoo 15.0.
- Registry supports tokenization of foundational identifiers, bulk import/export, deduplication via MOSIP ID or other ID platforms, offline registration using ODK, and REST API registration.
- Program management includes Proxy Means Test plugin, rule-based eligibility, multi-stage approval workflows, and role-based access control.
- Payments integration with Mojaloop is included as a technology demonstration; both cyclical and cycle-less payments are supported.
- Voucher-based benefit delivery uses digitally signed QR codes with a template-based design and a reference Android scanner app.
- A self-service portal supports login via e-Signet and MOSIP ID, self-enrolment, multi-device UI, document upload, interactive dashboard, and real-time status updates.
- A service provider portal (reference implementation) supports reimbursements against vouchers and generation of payment instructions.
- Monitoring uses a Debezium–Kafka–Elasticsearch–Kibana pipeline with customisable dashboards and real-time data updates.
- Production deployment is Kubernetes-based using Helm charts.
- Testing methodology was manual; a test case tracker is maintained in Google Sheets.
- Known limitations include: no document upload via Registry REST API (G2P-1011), registry record merge issues (G2P-180), single configuration per program constraint (G2P-206, G2P-1047, G2P-1048, G2P-1072), program duplication deep-copy bug (G2P-1040), premature status change to 'Completed' on entitlement approval rather than payment sent (G2P-1060), program deletion requires manual removal of all configuration managers first (G2P-1041), and no multilingual support for client-generated text on the Self Service Portal (G2P-336).

## Terminology introduced

- **Proxy Means Test (PMT)** — a plugin for eligibility determination within a program.
- **Cycle-less payments** — payment disbursements not tied to a defined payment cycle.
- **Cyclical payments** — payment disbursements structured around defined payment cycles.
- **Tokenization of identifiers** — replacement of raw foundational IDs with tokens for privacy/security in the registry.
- **Debezium–Kafka–Elasticsearch–Kibana pipeline** — the monitoring and reporting stack used for real-time data streaming and dashboards.
- **e-Signet** — an identity authentication mechanism used for self-service portal login.

## Cross-references

- MOSIP ID platform (used for deduplication and self-service portal login)
- ODK (used for offline registration)
- Mojaloop (payments integration, technology demonstration)
- e-Signet (self-service portal authentication)
- Odoo 15.0 (base platform for all core modules)
- openg2p-program repository (v1.1.0)
- openg2p-registry repository (v1.1.0)
- openg2p-self-service-portal repository (v1.1.0)
- openg2p-reporting repository (v1.1.0)
- openg2p-helm repository (v1.1.0)
- openg2p-deployment repository (v1.1.0)
- openg2p-voucher-scanner-app (v0.5.0)

## Notes for synthesis

- The Mojaloop integration is explicitly labelled a "technology demonstration," not a production-ready integration — entity pages for the payments module should reflect this caveat.
- The service provider portal is marked as a "reference implementation," indicating it is not a canonical production component.
- Several known issues reference Jira tickets (G2P-*) that are not resolvable from this source alone; their resolution status is unknown.
- The build and deploy guide links are broken (`/broken/pages/...`), so no further detail on the build process can be derived from this source.
- Testing was entirely manual at this release; no automated test coverage is claimed.
- The Google Sheets test case tracker URL is embedded but not directly accessible as a raw source.
