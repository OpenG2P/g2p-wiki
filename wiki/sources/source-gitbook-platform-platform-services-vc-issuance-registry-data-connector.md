---
title: Registry Data Connector (VC Issuance)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-registry-data-connector
sources:
  - gitbook/platform/platform-services/vc-issuance/registry-data-connector.md
related: []
tags:
  - vc-issuance
  - inji-certify
  - registry
  - dataprovider
  - openid4vci
  - wallet
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 838bc9e6b3c3b283704232b328011ef9234e4883d923f9d9b8f290c84a7f0de3
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/registry-data-connector
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/registry-data-connector.md`, part of the OpenG2P platform documentation for VC issuance.

## Summary

The Registry Data Connector page documents the two paths by which Inji Certify obtains citizen claim data at credential issuance time: a **push path** (Phase 1, agent-driven paper credentials) where the Agent Portal API reads the registry and pushes claims to Certify, and a **pull path** (Phase 2, wallet/OpenID4VCI) where Certify queries the registry directly via a custom `RegistryDataProviderPlugin`. In Phase 1, Certify uses its built-in `PreAuthDataProviderPlugin` and never touches the registry; the custom plugin is only active in Phase 2. VC definitions (source views, credential configs, claim mappings, SVG templates) are owned by the consuming module's Helm chart and registry extension — not by the Certify chart — so adding a new credential type requires only config and a view, not Certify code changes. The custom plugin removes two limitations of the stock Postgres plugin: it connects to a dedicated external registry datasource and supports configurable `param → claim` bindings rather than hardcoding `sub`. The source also documents lookup edge cases (0, 1, or multiple rows), the multiple-phone-per-person requirement for the view in wallet flows, and a future REST variant of the plugin.

## Key claims

- Exactly one data-provider plugin is active per deployment; Phase 1 uses push (`PreAuthDataProviderPlugin`, built-in), Phase 2 uses pull (`RegistryDataProviderPlugin`, custom).
- In Phase 1, the Agent Portal API resolves `national ID → foundational_id → internal_record_id` and pushes the claims; Certify never connects to the registry.
- The stock Certify `PostgresDataProviderPlugin` is unsuitable because it queries Certify's own database and hardcodes `:id = sub`; the custom plugin targets an external datasource with configurable claim binding.
- The pull plugin selects the SQL to run based on the token `scope` claim (`scope-query-mapping`), then binds named parameters from token claims (`param-claim-mapping`).
- The registry exposes a **read-only view** keyed on `internal_record_id` (Phase 1 push path) or phone number (Phase 2 pull path); active-only filtering is handled in the view/SQL, not in the plugin code.
- In the wallet flow, if a person has multiple phone numbers the view must emit one row per phone number so any registered number resolves to the record.
- VC definitions live in the registry extension (`meta_data/vc-views/*.sql` view) and the module's Helm chart (`vcDefinitions[]`), not in the Certify chart; `dbSchemaInit.seedDemoCredential` flag is off by default.
- The issuer DID and signing key are set at environment level during Certify install; each module references this issuer, it does not define one.
- Photo/face claim is deferred to Phase 2 and sourced from the eSignet KYC response, downscaled to ~1–2 KB before inclusion.
- Multiple-row result (>1 rows) uses first row with a warning; the recommended guard is `LIMIT 1` or a unique view constraint.
- The plugin JAR is built via a Docker-based Maven build (`build.sh`) with all dependencies marked `provided`, producing a plugin-only JAR with no version clashes.
- A REST-based variant of the plugin is identified as a future option that would call the Registry API instead of the DB directly.

## Terminology introduced

- **Push path** — issuance flow where the Agent Portal API reads the registry and supplies claims to Certify (Phase 1).
- **Pull path** / **pull connector** — issuance flow where Certify itself fetches claims from the registry via the custom plugin (Phase 2).
- **`RegistryDataProviderPlugin`** — OpenG2P custom Certify DataProvider plugin for the wallet/pull path; source at `vc-issuance/registry-dataprovider-plugin/`.
- **`PreAuthDataProviderPlugin`** — Certify's built-in data-provider plugin used in the push/Phase 1 path; returns pre-pushed claims as the subject.
- **`scope-query-mapping`** — configuration property mapping an OAuth scope string to the SQL query the plugin will execute.
- **`param-claim-mapping`** — configuration property mapping SQL named parameters (e.g., `:id`) to token claims (e.g., `phone_number`).
- **`vcDefinitions[]`** — Helm chart structure in the registry/NSR chart that carries `certifyConfig`, SVG templates, and claim mappings for each VC type.
- **`beneficiary_vc_view`** — example name for the read-only registry view the pull plugin queries (actual name is config-driven inside the SQL).
- **`internal_record_id`** — the registry's stable primary key; the Phase 1 view is keyed on this, not on phone or national ID.
- **`dbSchemaInit.seedDemoCredential`** — Certify Helm flag (off by default) that seeds a demo `credential_config`; production deployments register configs via the module's Job.
- **`global.vcIssuerDid`** — Certify Helm value for the environment-level issuer DID, referenced by module credential-config registration Jobs.

## Cross-references

- Inji Certify (generic VC signing service)
- Agent Portal API (reads registry, pushes claims in Phase 1)
- OpenG2P Registry / National Social Registry (source of citizen data)
- eSignet (identity/KYC system; supplies photo in Phase 2)
- OpenID4VCI (wallet credential download protocol, Phase 2)
- Phase 1 — Paper Credential (referenced for push path detail)
- Phase 2 — Device Wallet (referenced for wallet/pull path detail)
- MOSIP KeyManager (key management for signing)

## Notes for synthesis

- The page is explicit that the custom plugin is **only** for Phase 2; entity pages for Inji Certify and the Agent Portal API should reflect this clean phase boundary.
- The ownership model (VC definitions live in the module's Helm, not Certify's) is a significant architectural decision worth surfacing in any Certify entity page.
- The multiple-phone-number requirement for the wallet-flow view is a non-obvious constraint that entity or playbook pages covering registry data modelling should capture.
- The future REST variant is mentioned as low-risk but entirely unimplemented; treat as a design note, not a current capability.
- No version numbers are stated for the plugin or Certify; confidence on version-specific claims would be low.
