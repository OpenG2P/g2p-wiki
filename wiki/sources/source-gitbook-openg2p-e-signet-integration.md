---
title: "OpenG2P eSignet Integration"
type: source
slug: source-gitbook-openg2p-e-signet-integration
sources: [gitbook/products/registry/registry/social-registry/features/id-integration/openg2p-e-signet-integration.md]
related: []
tags: [authentication, esignet, oidc, mosip, identity, self-service-portal]
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/id-integration/openg2p-e-signet-integration.md`, part of the Social Registry ID integration documentation.

## Summary

OpenG2P integrates with eSignet, an OpenID Connect (OIDC) implementation, to provide authentication for the Self Service portal. In this integration, OpenG2P acts as a Relying Party and MOSIP acts as the Authentication System, with eSignet sitting as an OIDC bridge over MOSIP's IDA backend services. The integration enables any MOSIP ID holder to authenticate via biometric and other MOSIP-supported mechanisms to register and log in to the OpenG2P Self Service portal. Configuration is delegated to an external user guide, and the `openg2p-auth` module is cited as the implementation reference for further details.

## Key claims

- OpenG2P uses eSignet for authentication via the OIDC protocol.
- eSignet acts as an OIDC interface that connects to MOSIP's IDA (Identity Authentication) services on the backend.
- OpenG2P is a Relying Party in this integration; MOSIP is the Authentication System.
- The integration enables MOSIP ID holders to use OpenG2P's Self Service portal through biometric and other authentication means.
- eSignet is designed to let end users identify themselves for online services and share profile information.
- Configuration is covered by the guide titled "Integrate MOSIP eSignet" in the OpenG2P user guides.
- The `openg2p-auth` module handles the implementation of this authentication integration.

## Terminology introduced

- **eSignet** — an OpenID Connect implementation used as the identity bridge between OpenG2P and MOSIP IDA.
- **Relying Party** — the OIDC role OpenG2P plays in this integration; it relies on eSignet/MOSIP to authenticate users.
- **IDA (Identity Authentication)** — MOSIP's backend authentication service that eSignet connects to.
- **openg2p-auth** — the OpenG2P module that implements the eSignet/OIDC authentication integration.

## Cross-references

- eSignet (external service, docs at docs.esignet.io)
- MOSIP (identity platform providing IDA services)
- OpenG2P Self Service portal
- openg2p-auth (OpenG2P authentication module)
- OpenID Connect (OIDC) protocol

## Notes for synthesis

The page is sparse: it names the integration pattern and roles but provides no detail on token flows, scopes requested, session management, or error handling. The configuration guide is referenced by URL only (not reproduced), so the entity page for `openg2p-auth` must be derived from the repository source rather than this document. The diagram referenced via external Gitbook CDN URL is not reproducible from text alone. It is unclear whether this integration applies only to the Social Registry Self Service portal or to other OpenG2P portals as well.
