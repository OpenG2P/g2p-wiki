---
title: Registry Data Connector (VC Issuance)
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-registry-data-connector
sources:
  - gitbook/platform/platform-services/vc-issuance/registry-data-connector.md
related:
  - entity-openg2p-deployment
tags:
  - vc-issuance
  - inji-certify
  - registry
  - data-provider
  - wallet
  - openid4vci
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: decb688fdea75254b77b796144702fff851da1b026094a60eef8795bbb98918b
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/registry-data-connector
---
## Origin

GitBook page at `platform/platform-services/vc-issuance/registry-data-connector.md` describing how Inji Certify obtains citizen claim data during VC issuance, covering both the push path (Phase 1, paper) and the pull path (Phase 2, wallet) with a custom DataProvider plugin.

## Summary

Inji Certify retrieves citizen claims via two distinct paths depending on issuance phase. In Phase 1 (agent-driven, paper), the Agent Portal API reads the Registry and pushes claims to Certify using the built-in `PreAuthDataProviderPlugin` — Certify never touches the Registry directly. In Phase 2 (wallet/OpenID4VCI), Certify pulls claims itself via a custom `RegistryDataProviderPlugin` that connects to a dedicated external Registry database with scope-keyed SQL queries and configurable claim-to-parameter bindings. VC definitions (source SQL views, credential configs, claim mappings) are owned by the consuming module's Helm chart, not by the Certify chart, making Certify a generic signing service. The custom plugin was built because the stock Postgres plugin is limited to Certify's own database and hardcodes `sub` as the lookup key, whereas the Registry plugin supports an external datasource and any token claim as the lookup identifier. Security is enforced by a read-only DB user scoped to a purpose-built view; a future REST-based variant of the plugin is noted as a low-risk migration path.

## Key claims

- There are exactly two data-connector paths: **push** (Phase 1, agent-driven) and **pull** (Phase 2, wallet). Exactly one data-provider plugin is active per deployment.
- Phase 1 uses the **built-in** `PreAuthDataProviderPlugin`; no custom code is required for push issuance. The Agent Portal API owns the Registry connection.
- Phase 2 uses the custom **`RegistryDataProviderPlugin`**, source code in `vc-issuance/registry-dataprovider-plugin/`.
- VC definitions (source view SQL, `credential_config`, claim mapping, SVG card template) live in the **consuming module's Helm chart** (e.g. NSR/registry chart), not in the Certify chart.
- The source SQL view (`meta_data/vc-views/*.sql`) auto-deploys with the model via the db-seed job in the `nsr-extension`.
- The plugin is **schema-agnostic**: the table/view name, joins, and filters are entirely inside the configured SQL string; the plugin has no hardcoded schema knowledge.
- The lookup identifier is **configurable** via `param-claim-mapping` (e.g., `'id': 'phone_number'`); no forced `sub`-equals-phone constraint.
- A Registry individual may have multiple phone numbers; the view exposes **one row per phone number** so any registered number resolves to the person. Phone → person must be one-to-one from the view's perspective.
- Lookup behaviour: 0 rows → `DataProviderExchangeException`; 1 row → VC issued; >1 rows → first row used and warning logged. Active/inactive filtering is handled entirely in the SQL view.
- The plugin JAR is built with Maven via Docker (`build.sh`) with all dependencies marked `provided` to avoid version clashes in the Certify classloader.
- The Certify chart has a `dbSchemaInit.seedDemoCredential` flag (off by default) for standalone-demo credential seeding; production modules register their `credential_config` via a Helm Job (`POST /credential-configurations`).
- The issuer DID and signing key are **environment-level** (`global.vcIssuerDid`), set at Certify install; modules reference the env issuer, they do not define it.
- Photo embedding: the view exposes a MINIO object key; the Agent Portal API fetches, thumbnails, and pushes it as the `face` claim; Certify embeds it in the signed claim-169 QR and card.
- A REST-based `DataProviderPlugin` variant is identified as a future migration path, interchangeable via the same interface.

## Terminology introduced

- **Push path** — issuance mode where the Agent Portal API reads the Registry and pushes claims to Certify; used in Phase 1 paper issuance.
- **Pull path** — issuance mode where Certify itself queries the Registry; used in Phase 2 wallet/OpenID4VCI issuance.
- **`PreAuthDataProviderPlugin`** — Certify's built-in plugin that returns pre-pushed claims as the VC subject; requires no custom code.
- **`RegistryDataProviderPlugin`** — custom OpenG2P DataProvider plugin connecting Certify to an external Registry database via scope-keyed SQL.
- **`scope-query-mapping`** — Certify plugin configuration property mapping an OAuth scope string to the SQL query used to fetch VC claims.
- **`param-claim-mapping`** — Certify plugin configuration property mapping SQL named parameters to token claim names (e.g., `:id` ← `phone_number`).
- **`certify_ro`** — read-only Postgres user granted access only to the VC view in the Registry DB.
- **`beneficiary_vc_view`** — example name for the Registry-side read-only SQL view exposing VC columns, phone-keyed and active-only.
- **`vcDefinitions[]`** — Helm values list in the module chart defining VC types: certifyConfig, claim mapping, photo key column, SVG template.
- **`DataProviderExchangeException`** — exception thrown by the plugin when the query returns no rows; surfaces as "no eligible record" in the portal.
- **claim-169 QR** — the signed QR code format Certify embeds the photo into (specific QR profile referenced by name).
- **`dbSchemaInit.seedDemoCredential`** — Certify Helm flag (off by default) that seeds a demo `credential_config` for standalone testing.

## Cross-references

- Inji Certify — the generic VC signing service this connector integrates with
- Agent Portal API — owns the Registry connection in Phase 1; reads the registry view and pushes claims
- NSR (National Social Registry) / registry extension — owns the VC source view (`nsr-extension`) and Helm VC definitions
- MINIO — object storage holding citizen photos referenced by the view's photo key column
- OpenID4VCI — the wallet download protocol driving Phase 2 issuance
- Phase 1 — Paper Credential (referenced sibling page)
- Phase 2 — Device/Wallet Credential (referenced sibling page)
- MOSIP / Inji Wallet — implied consumer of the Phase 2 pull flow
- KeyManager — manages the signing key referenced by `global.vcIssuerDid`

## Notes for synthesis

- The document states "exactly one data-provider plugin is active per deployment" — this is an important constraint for entity pages covering multi-VC deployments; the push/pull choice is per-deployment, not per-credential-type.
- The claim-169 QR format is named but not explained; synthesis passes covering QR/VC standards should track this term.
- The REST variant of the DataProvider plugin is mentioned as a future option but has no implementation reference; this is a gap worth tracking.
- The document uses "Phase 1" and "Phase 2" as named issuance phases; synthesis should confirm these phase names are consistent with the sibling pages (`phase-1-paper-credential.md`, `phase-2-device-wallet.md`).
- Photo thumbnail pipeline (MINIO key → Agent Portal API fetch → thumbnail → `face` claim → Certify QR embed) spans multiple components; a flow page would best capture this cross-layer behaviour.
- The `db-seed` job that auto-applies the VC view after migration is mentioned briefly; its relationship to the standard Odoo migration job (if any) is not clarified.
