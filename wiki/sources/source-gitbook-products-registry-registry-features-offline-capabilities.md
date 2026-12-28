---
title: Offline Capabilities – OpenG2P Registry
type: source
slug: source-gitbook-products-registry-registry-features-offline-capabilities
sources:
  - gitbook/products/registry/registry/features/offline-capabilities.md
related: []
tags:
  - registry
  - offline
  - odk
  - verifiable-credentials
  - field-collection
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: cc30676e1d428a54570717f0a45389633511366a5749ab75141b203f670c1fba
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/features/offline-capabilities
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/features/offline-capabilities.md`, part of the OpenG2P Registry product documentation under the Features section.

## Summary

OpenG2P Registry supports offline operations in two directions: field staff can collect data on mobile devices without connectivity and sync when a connection becomes available, and the registry can issue verifiable credentials that people carry with them to locations the registry cannot reach. All offline-collected data flows through the same validation, duplicate-check, and approval controls as online data once it is submitted. The current implementation uses ODK for field data collection and a QR-code-based verifiable credential system for offline credential presentation. Full offline credential verification (without any network connection) requires a verifier app holding the issuer's public key, which is not yet available in the current web-based verifier.

## Key claims

- The registry is the single source of truth; offline-collected data goes through the same checks and approval workflow as any other data.
- Three offline capabilities are documented: **collect data** (ODK forms on phone/tablet, stored locally, synced when online), **carry credentials** (verifiable credentials issued as printed cards with signed QR codes or into mobile wallets), and **verify credentials** (signature check against issuer's public key, no live registry lookup required).
- ODK is the current field data collection tool; the architecture is open to other field apps via the Connector and partner APIs.
- Collected forms, once sent, can register new persons or households, update existing records, or record field activities (e.g., visits, sowings); new registrations and updates go through the change-management and approval workflow.
- Activities from ODK are validated and added to an activity register.
- The QR code on printed credentials is designed to be verified offline, but the verifier available today is a web page and requires a connection; fully offline verification needs a dedicated verifier app that holds the issuer's public key.
- Operations that always require a connection: sending collected data, duplicate checking and approvals, issuing a credential, using the Staff Portal and Agent Portal, and using the current web-based credential verifier.

## Terminology introduced

- **Verifiable Credentials** — registry-issued credentials containing a person's details and a cryptographic signature from the issuer, presentable offline as a printed card with a QR code or in a mobile wallet.
- **Signed QR code** — a QR code embedded in a printed credential that encodes the person's details along with the issuer's cryptographic signature, enabling offline verification by checking the signature against the issuer's public key.
- **Activity register** — a register that records field activities (e.g., visits, sowing events) pulled from ODK Central submissions.
- **Connector** — a platform service through which field apps and other partners bring data into the registry.
- **Partner APIs** — the registry's APIs through which external tools (including field apps) submit data.

## Cross-references

- ODK Collection App — the field data collection tool used for offline form capture
- Verifiable Credentials (VC Issuance) — the platform service that issues and supports verification of credentials
- Change Management and Approval Workflow — the process that offline-collected new registrations and updates pass through
- Activity Register — where field activities collected via ODK are stored
- Connector — platform service that mediates data ingest from field apps
- Staff Portal — web-based tool, requires connection
- Agent Portal — web-based tool, requires connection
- Phase 1 Paper Credential — referenced for details on fully offline QR verification requirements

## Notes for synthesis

- There is a noted gap between intent and current implementation for offline credential verification: the QR code is designed for offline use but the only available verifier is a web page. This gap should be surfaced in any entity page covering VC Issuance or offline capabilities.
- The source says "other field apps, such as an agent app, can bring data in through the same Connector and partner APIs" — this implies the agent app does not yet exist as a separate offline tool but is anticipated.
- The offline capability is described at a product/feature level; there is no technical depth on how ODK forms are stored locally, conflict resolution, or how the Connector handles deduplication on ingest.
