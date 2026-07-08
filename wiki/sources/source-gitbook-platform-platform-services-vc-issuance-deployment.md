---
title: VC Issuance Phase-1 Deployment
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-deployment
sources:
  - gitbook/platform/platform-services/vc-issuance/deployment.md
related:
  - entity-openg2p-deployment
  - entity-pbms
  - entity-spar
tags:
  - vc-issuance
  - inji-certify
  - kubernetes
  - deployment
  - openid4vci
  - agent-portal
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: a5a4461f2d25fe2557a82036ea29fcddc71eaf36bd545a815b8a7fd41c844982
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/deployment
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/deployment.md`, describing Phase-1 deployment of the VC-issuance stack (Agent Portal API + Inji Certify + Inji Verify) on the OpenG2P Kubernetes cluster.

## Summary

Phase 1 of the VC-issuance stack consists of three core components: the **Agent Portal API** (a FastAPI issuance backend built in `openg2p-registry-gen2-apis`), **Inji Certify** (the stock `injistack/inji-certify-with-plugins` image acting as issuer/signer using its built-in `PreAuthDataProviderPlugin`), and **Inji Verify** (for offline QR validation on the verifier side). The Agent Portal API reads a dedicated registry read-only view and pushes claims to Certify via the OpenID4VCI pre-authorized-code flow, keeping Certify decoupled from the Registry. All components run on the existing OpenG2P Kubernetes cluster, reusing the cluster PostgreSQL via a dedicated `inji_certify` database/schema. A single Certify instance is shared across all modules (Registry, PBMS, SPAR, etc.) because the push model lets each module's backend supply its own claims; each VC type is one `credential_config` row, and each issuer is a distinct DID + signing key registered within that instance.

## Key claims

- The upstream `helm/inji-certify` chart alone is insufficient: it deploys only the Certify service pod with no database, keystore, init SQL, or data source; items 2–10 of the install checklist must be provisioned separately.
- Certify is configured as its own Authorization Server (pre-authorized-code flow, no eSignet/Logto/Mimoto in Phase 1); the `authn.*`/`oauth.issuer` settings point at Certify itself.
- The `mosip.certify.integration.scan-base-package` property is mandatory at startup — an unset value crashes the Spring container before any other bean with a `Could not resolve placeholder` error; this affects custom plugin jars too.
- In Certify 0.14.0, `mosip.certify.integration.data-provider-plugin` is a single global setting — only one active data-provider plugin is supported per instance; mixing push (PreAuthDataProviderPlugin) and DB-pull plugins on the same instance requires a separate instance or a later version.
- The issuer identity is a three-part bundle (`.p12` PVC + encrypted keymanager key rows in PostgreSQL + keystore password Secret) that must be backed up and restored together; losing or changing any part invalidates all previously issued credentials.
- Phase 1 paper credential (claim-169 QR) uses a COSE/CWT signature verified via a pre-distributed trust anchor and/or an `x5chain` cert embedded in the QR — no hosted `did.json` or `.well-known/jwks.json` is required in Phase 1.
- Phase 2 (wallet / JSON-LD VC) requires a resolvable `did:web` at `https://<issuer-host>/.well-known/did.json`, deferred to Phase 2.
- If the credential embeds a face photograph, the Agent Portal API must push a ~1–2 KB WEBP/AVIF/JPEG thumbnail (base64) as the `face` claim; Certify does not fetch images and a QR holds only ~2.9 KB.
- `helm uninstall` does not fully remove Certify: the PostgreSQL database/role and the `.p12` PVC and DB-password Secret carry `helm.sh/resource-policy: keep`; a dedicated teardown script is required for full removal.
- The `.p12` keystore supports two custody modes: generate-on-first-boot onto a PVC (default), or restore from an existing Secret (`p12.existingSecret`) for redeployment with an existing issuer identity.
- The Inji Certify helm chart is packaged into and enabled from `charts/openg2p-commons-services` (dep alias `injiCertify`), installed with the commons layer; the Agent Portal API image is wired into the registry chart (`openg2p-registry-gen2-deployment`, `agentPortalApi` block), installed with the registry.
- The `credential_config` rows (Velocity template, VC type, fields, QR settings, issuer DID) are registered by the consuming module (registry/NSR chart via `vcDefinitions`), not by the Certify chart itself; the Certify chart seeds only schema and key policies.
- Certify never retains citizen data; pushed claims are cached only transiently for one issuance, then discarded.
- With no citizen device, the Agent Portal API generates an ephemeral holder key (a throwaway `did:jwk`) for the OpenID4VCI proof JWT; trust comes from the issuer signature, not holder binding.
- A single Certify instance per environment is the recommended pattern; adding a new VC type means adding a `credential_config` row, with no Certify rebuild needed.

## Terminology introduced

- **Agent Portal API** — the FastAPI issuance backend (built in `openg2p-registry-gen2-apis`) that reads the registry view, pushes claims to Certify, renders the PDF/QR, and is the only component that connects to both the registry DB and MINIO.
- **PreAuthDataProviderPlugin** — a built-in Certify plugin that takes the externally pushed claims and returns them as the VC subject; requires no custom code; the standard integration point for the push model in Phase 1.
- **Pre-authorized-code flow** — the OpenID4VCI issuance flow used in Phase 1 (agent-trusted M2M, no citizen device interaction); a 4-call sequence: push claims → get offer → exchange token → get credential.
- **`beneficiary_vc_view`** — the dedicated PostgreSQL read-only view in the registry DB that the Agent Portal API queries; created with a least-privilege `certify_ro` user.
- **`credential_config`** — a per-VC-type configuration row in Certify that carries the Velocity template, scope, signing key reference, issuer DID, format, and QR settings; owned and registered by the consuming module, not the Certify chart.
- **`inji_certify`** — the dedicated PostgreSQL database/schema provisioned for Certify on the cluster's existing PostgreSQL instance.
- **Claim-169 QR** — the MOSIP claim-169 paper QR format, signed as COSE/CWT, verified offline via a pre-distributed trust anchor or embedded `x5chain` cert.
- **`p12.existingSecret`** — helm values option to restore a Certify deployment with an existing backed-up issuer identity instead of generating a new keypair on first boot.
- **`commons-services`** — the OpenG2P commons layer helm chart (`charts/openg2p-commons-services`) that packages and installs shared infrastructure including Inji Certify.

## Cross-references

- Inji Certify (`injistack/inji-certify-with-plugins`)
- Inji Verify (`injistack/inji-verify-*`)
- Agent Portal API (built from `openg2p-registry-gen2-apis`)
- OpenG2P Registry Gen2 (registry DB, `beneficiary_vc_view`, `openg2p-registry-gen2-deployment` chart)
- Commons Services helm chart (`openg2p-commons-services`)
- Registry Data Connector (Phase 2 pull connector, referenced for the wallet flow)
- MINIO (object storage for face thumbnails, accessed read-only by the Agent Portal API)
- MOSIP eSignet (explicitly excluded from Phase 1; referenced as a Phase 2 concern)
- OpenID4VCI (the issuance protocol used end-to-end)

## Notes for synthesis

- The deployment doc emphasises the push model as an architectural choice (Certify stays generic; each module owns its claims logic) — this rationale should be captured in entity pages for both the Agent Portal API and Inji Certify.
- The constraint that `mosip.certify.integration.data-provider-plugin` is a single global setting in Certify 0.14.0 is a significant limitation worth flagging in any comparison or entity page covering multi-module VC issuance.
- The three-part issuer identity bundle (`.p12` + DB key rows + password Secret) is a non-obvious operational invariant that does not appear in the Certify API surface; it belongs in the entity page for Inji Certify under rationale or state/lifecycle.
- The distinction between Phase 1 (no hosted DID, pre-distributed trust anchor) and Phase 2 (resolvable `did:web`) is an important lifecycle boundary; cross-references to a Phase 2 source should track this when it is ingested.
- The teardown script requirement (vs. `helm uninstall` being insufficient) is a known operational pitfall worth noting in any playbook covering Certify installation.
- The document references two sibling pages (`registry-data-connector.md` and `phase-1-paper-credential.md`) not yet ingested; gaps in those areas should be tracked.
