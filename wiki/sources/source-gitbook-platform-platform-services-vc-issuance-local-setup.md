---
title: VC Issuance Local Developer Trial (Phase-1 Push Flow)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-local-setup
sources:
  - gitbook/platform/platform-services/vc-issuance/local-setup.md
related:
  - entity-openg2p-deployment
tags:
  - vc-issuance
  - inji-certify
  - openid4vci
  - agent-portal-api
  - local-setup
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 54766646ec26bee754f10050a4b2a5bee92209d3630aba39c9a92699a57e6b21
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/local-setup
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/local-setup.md`, recording a verified local run of the Phase-1 VC issuance push flow using Inji Certify 0.14.0.

## Summary

This page documents a working end-to-end local execution of the Phase-1 VC issuance push flow, where the Agent Portal API reads a registrant from the OpenG2P Registry's `beneficiary_vc_view`, pushes claims to Inji Certify via the pre-authorized-code grant (OpenID4VCI), and receives an Ed25519-signed `OpenG2PBeneficiaryCredential` which is then rendered to a printable PDF with embedded QR. The flow requires no eSignet, no wallet app, and no custom Certify plugin — only the built-in `PreAuthDataProviderPlugin`. Certify is deliberately decoupled from the Registry; only the Agent Portal API reads beneficiary data. Several non-default Certify config overrides are required to make the local flow work (self-referential issuer URLs, `credentialOfferCache`, correct plugin selection). The same Agent Portal API code runs unchanged in the cluster deployment.

## Key claims

- The Phase-1 push flow is a 4-step OpenID4VCI sequence all against `http://localhost:8090/v1/certify`: push claims to create the offer (`POST /pre-authorized-data`), read the offer (`GET /credential-offer-data/{offer_id}`), exchange for an access token (`POST /oauth/token`), then request the signed credential (`POST /issuance/credential`).
- Inji Certify's built-in `PreAuthDataProviderPlugin` (`PreAuthDataProviderPlugin`) uses the pushed claims directly as the credential subject — Certify does not access the Registry at all.
- The `OpenG2PBeneficiaryCredential` type carries three fields: `functionalRecordId`, `fullName`, `dateOfBirth`, with an inline JSON-LD `@context` so no external context hosting is needed.
- The credential is signed with Ed25519 (`Ed25519Signature2020`); the issuer DID is `did:web:<issuer-host>`.
- The stock Certify quickstart config requires at least four overrides for the local pre-authorized-code flow: self-referential `mosip_certify_domain_url`, Certify-as-authorization-server auth settings, adding `credentialOfferCache` to the cache names list, and setting `mosip.certify.integration.data-provider-plugin=PreAuthDataProviderPlugin`.
- The local `.p12` keystore must be persisted on durable storage; regenerating it invalidates previously issued credentials.
- On Apple Silicon / Colima, the Certify image is amd64-only and must run under emulation via `DOCKER_DEFAULT_PLATFORM=linux/amd64`.
- Phase-1 production will switch from embedding the full signed VC in the QR to Certify's compact signed QR (`qr_settings` / `qr_signature_algo`).
- The runnable artifacts (modified Certify compose config, `issue_vc.py`, sample PDF, Phase-2 custom pull connector) live in an internal `vc-issuance` working repository and under `agent-portal-api` in `openg2p-registry-gen2-apis`; the GitBook pages are the canonical design documentation.

## Terminology introduced

- **Phase-1 push flow** — the issuance pattern where the Agent Portal API (not the citizen) drives the entire OpenID4VCI sequence by pushing claims to Certify; no wallet app or eSignet is involved.
- **PreAuthDataProviderPlugin** — a built-in Inji Certify plugin that uses the claims pushed via `POST /pre-authorized-data` as the credential subject, requiring no Registry access from Certify's side.
- **OpenG2PBeneficiaryCredential** — the credential type issued, carrying `functionalRecordId`, `fullName`, and `dateOfBirth` with an inline JSON-LD context.
- **beneficiary_vc_view** — a read-only PostgreSQL view on the OpenG2P Registry DB exposing `phone`, `functionalRecordId`, `fullName`, `dateOfBirth` for VC issuance.
- **CertifyIssuanceService** — the service class within the Agent Portal API that executes the 4-step OpenID4VCI push sequence.
- **pre-authorized-code grant** — the OAuth2/OpenID4VCI grant type used; the Agent Portal API holds the `tx_code` and pre-auth code, bypassing any citizen-facing authorization step.
- **compact signed QR** — a planned Phase-1 production improvement using Certify's `qr_settings`/`qr_signature_algo` to produce a smaller QR instead of embedding the full VC.

## Cross-references

- Inji Certify (version 0.14.0)
- OpenG2P Registry (via `beneficiary_vc_view`)
- Agent Portal API (`agent-portal-api`, part of `openg2p-registry-gen2-apis`)
- OpenID4VCI pre-authorized-code flow
- Ed25519 / `Ed25519Signature2020` signing
- `did:web` DID method
- Phase-2 custom pull connector (mentioned as future work in the same working repo)
- Deployment page (referenced for keystore persistence guidance)

## Notes for synthesis

- This page is explicitly a "verified run" record, not a design specification — it captures what *was* tested to work, not what is architecturally prescribed. Synthesis should treat it as strong empirical evidence for the push-flow design but not as the authoritative design doc.
- The 4-step table lists internal Certify endpoints; these may change across Certify versions. Synthesis should characterise the flow rather than enumerate the endpoint paths.
- The distinction between "GitBook pages = canonical design docs" and "working repos = runnable artifacts" is an explicit architectural decision worth surfacing in any entity page for the VC issuance subsystem.
- The `openg2p-registry-core` and `openg2p-extensions` packages being absent from PyPI (only available in the deployment stack) is a notable constraint for local development — worth flagging in any entity page for the Agent Portal API.
