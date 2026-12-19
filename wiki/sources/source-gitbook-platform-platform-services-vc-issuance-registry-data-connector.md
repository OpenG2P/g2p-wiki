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
  - data-provider
  - verifiable-credentials
  - wallet
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3fa1791ba492775cab4824b31f6cf1d7345a3771207ab1ee96357a786be1723e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/registry-data-connector
---
## Origin

GitBook page at `platform/platform-services/vc-issuance/registry-data-connector.md` in the OpenG2P documentation repo, describing how Inji Certify obtains citizen claim data for VC issuance.

## Summary

Inji Certify can obtain citizen claim data via two paths: a **push** path (Phase 1, agent/paper) where the Agent Portal API reads the Registry and pushes claims to Certify using the built-in `PreAuthDataProviderPlugin`, and a **pull** path (Phase 2, wallet/OpenID4VCI) where Certify queries the Registry directly via a custom `RegistryDataProviderPlugin`. VC definitions are owned by the consuming module (Registry/NSR), not by Certify — each module contributes a SQL view, a `credential_config` in its Helm chart, and a claim mapping; Certify itself stays generic. The custom plugin is necessary because the stock Postgres plugin can only query Certify's own database and binds the lookup key hardcoded to the token `sub`, whereas the custom plugin uses a dedicated external datasource and configurable `param → claim` mapping. The plugin is schema-agnostic: the table/view, joins, and filters all live in the configured SQL, so adding a VC type requires only config and a view, not code changes. A REST-based variant of the same interface is noted as a low-risk future option.

## Key claims

- Phase 1 (paper/agent issuance) uses a **push** model: the Agent Portal API resolves `national ID → foundational_id → internal_record_id` and pushes claims to Certify; Certify never touches the Registry and no custom plugin is needed.
- Phase 2 (wallet/OpenID4VCI) uses a **pull** model requiring the custom `RegistryDataProviderPlugin`; the two paths are mutually exclusive — exactly one data-provider plugin is active per deployment.
- VC definitions (source SQL view, `credential_config`, claim mapping) are owned and deployed by the consuming module's Helm chart, not by the Certify chart; Certify ships with no `credential_config` seeded.
- The VC source view lives in `meta_data/vc-views/*.sql` inside the registry extension and is keyed on `internal_record_id`; it is auto-applied by the db-seed job after migration.
- The issuer DID and signing key are environment-level (one per environment), set at Certify install via `global.vcIssuerDid`; modules reference but do not define the issuer.
- The stock `PostgresDataProviderPlugin` is unsuitable because it queries Certify's own database and binds the lookup key hardcoded to `sub`; the custom plugin adds a dedicated external Registry datasource and configurable `param → claim` binding.
- The `registry-dataprovider-plugin` is built from source in the `verifiable-credentials` repo using a Maven Docker image (`build.sh`) and deployed by mounting the JAR into Certify's plugin loader path alongside properties configuration.
- Multiple phone numbers per person in the wallet flow require the view to expose one row per phone number (by expanding the list); this is a view design concern, not a plugin change.
- Presence and active/inactive eligibility are enforced entirely in the SQL view — the plugin contains no eligibility logic.
- A REST-based `DataProviderPlugin` variant (calling the Registry API instead of the DB) is architecturally possible and noted as a low-risk future option.
- The photo/face claim is deferred to Phase 2 and sourced from the eSignet KYC response; it is downscaled to ~1–2 KB before being pushed as the `face` claim.

## Terminology introduced

- **RegistryDataProviderPlugin** — custom Certify DataProvider plugin that queries an external Registry database with configurable scope-based SQL and configurable claim→parameter binding; used for the wallet/pull path.
- **PreAuthDataProviderPlugin** — Certify's built-in plugin used in Phase 1 push flow; returns claims pushed by the Agent Portal API without querying any external store.
- **push path** — Phase 1 issuance model where the Agent Portal API reads the Registry and pushes claims to Certify before the credential is issued.
- **pull path** — Phase 2 issuance model where Certify itself fetches claims from the Registry at issuance time, triggered by the citizen authenticating via wallet.
- **scope-query-mapping** — Certify plugin configuration property mapping an OAuth scope string to a SQL query that fetches VC claims from the Registry view.
- **param-claim-mapping** — Certify plugin configuration property mapping SQL named parameters to token claims (e.g., `:id` → `phone_number`), decoupling the lookup key from the token `sub`.
- **vc-views** (`meta_data/vc-views/*.sql`) — per-extension SQL views in the Registry that expose only the columns needed for VC issuance, keyed on `internal_record_id`, auto-applied at db-seed time.
- **vcDefinitions** — Helm chart list structure in the registry/NSR chart that carries `certifyConfig` (registered into Certify) and `REGISTRY_AGENT_PORTAL_API_VC_DEFINITIONS` (agent portal claim mapping).
- **DataProviderExchangeException** — exception the plugin throws when the query returns zero rows, causing Certify to surface a "no eligible record" error to the portal.

## Cross-references

- Inji Certify (generic VC signing service)
- Agent Portal API (reads Registry and pushes claims in Phase 1)
- Social Registry / NSR (owns the VC source views and Helm-based VC definitions)
- eSignet (IdP whose KYC response supplies the photo/face claim in Phase 2)
- verifiable-credentials repo (`registry-dataprovider-plugin/` subdirectory)
- Phase 1 — Paper Credential (the agent-driven issuance path using push)
- Phase 2 — Device Wallet (the wallet OpenID4VCI path using pull)

## Notes for synthesis

- The document clearly distinguishes two deployment phases with different data-fetch architectures; entity pages for Inji Certify and the Social Registry should reflect that the coupling direction reverses between phases.
- The VC definition ownership model (module owns view + config; Certify owns issuer + keys) is a significant architectural decision worth capturing in entity pages for both Certify and the registry module.
- The multiple-phone-number edge case in the wallet flow is a non-obvious data modelling constraint on the VC source view that the Registry entity page should note.
- The REST-based DataProvider variant is mentioned only briefly as a future option; no source code or timeline is cited — flag as low confidence if surfaced in an entity page.
- The photo deferral to Phase 2 and its sourcing from eSignet KYC is stated as a design decision; relevant to both the Certify and eSignet entity pages.
