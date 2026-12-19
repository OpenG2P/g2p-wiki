---
title: Managed VC Definitions — Design Proposal
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-managed-vc-definitions
sources:
  - gitbook/platform/platform-services/vc-issuance/managed-vc-definitions.md
related: []
tags:
  - vc-issuance
  - credential-management
  - design-proposal
  - registry
  - certify
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: f9329b64566c0df6d1041eded39a3f546fce092a9d9ff2850a4e27ec7b698a2e
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/managed-vc-definitions
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/managed-vc-definitions.md`, explicitly marked **Status: proposal — nothing here is built**.

## Summary

This document proposes moving VC (Verifiable Credential) credential definitions out of Helm values and into a versioned, database-backed registry-metadata model with an approval workflow and admin UI. The core problem is that adding one claim to a credential today requires coordinated changes across four locations (a SQL view, two Helm value keys, and an SVG ConfigMap), with no compile-time check that the three symbolic names agree. The proposal introduces two new tables — a credential type record (`g2p_registry_vc_configurations`) and a versioned, approvable payload record (`g2p_registry_vc_template_versions`) — governed by a dedicated AWE approval policy. Approval is the only act that publishes to Certify; superseded versions are retained forever for audit traceability. The proposal deliberately keeps hand-authored VC views and limits Helm to environment-level configuration only (issuer DID, signing keys, Certify URL, feature switches).

## Key claims

- Today a single claim addition touches four places — a SQL view, `claim_columns` Helm value, `vcTemplateJson` Helm value, and an SVG ConfigMap — and three separate symbolic names must agree with nothing checking them until runtime.
- `vc_definitions` is read from an environment variable at startup, so even a Helm values change requires a pod restart.
- The existing `G2PRegistryVcConfiguration` model and `g2p_registry_vc_configurations` table already exist but serve VC-based **intake** (a credential accepted as input to a form), not issuance; the proposal reuses the name for a new purpose and must disambiguate.
- The proposed `g2p_registry_vc_template_versions` table carries `claim_columns`, `vc_template_json`, `svg_template`, a `status` state machine (`draft → pending → approved → superseded / rejected`), and audit fields plus `certify_pushed_at` / `certify_digest` for drift detection.
- Approval is the sole publishing trigger; after approval, registration with Certify is automatic with no separate manual step.
- Superseded versions are never deleted so any issued credential can be traced to the exact template that produced it; rollback is re-approving a superseded version.
- Validation at submit time — checking every `claim_column` exists in the view, every `${var}` resolves, and the SVG parses — is described as "the highest-value single item in the proposal."
- An in-flight issuance resolves its version once at start and carries it through; it does not re-read the version at signing time.
- Multiple credential types are already architecturally supported; `vc_type` is locked before the beneficiary lookup because each definition names the view the lookup runs against.
- What stays in Helm: issuer DID, signing keys, Certify URL/credentials, feature switches — no per-credential content.

## Terminology introduced

- **Managed VC Definitions** — the proposed pattern of storing credential type configuration as versioned, approvable database rows rather than Helm values.
- **`g2p_registry_vc_configurations`** (proposed new meaning) — the credential *type* record; distinct from the existing table of the same name that serves intake.
- **`g2p_registry_vc_template_versions`** — the versioned, approvable payload: template JSON, claim columns, SVG, and Certify-push audit fields.
- **`certify_digest`** — a digest of the payload last pushed to Certify, used to detect silent out-of-sync divergence.
- **`claim_columns`** — the explicit allow-list of view columns that may appear in the credential; must live inside the approval boundary.
- **VC view** (`<registry>_vc_view.sql`) — the SQL view that flattens a registry's schema into a flat row of credential claims; deliberately kept hand-authored in this proposal.
- **AWE (Approval Workflow Engine)** — the platform's existing approval mechanism; the proposal adds a separate AWE policy for credential content distinct from record-change policies.

## Cross-references

- Certify — the external/platform VC issuance service that holds `credential_config`; the registry pushes approved definitions to it.
- Agent Portal API — platform code that calls `get_vc_types`, `lookup_beneficiary`, `start_authentication`, `issue_vc`, and `create_wallet_offer`; all take `vc_type`.
- OpenID4VCI / JSON-LD — the credential identity standards (`credential_types`, `scope`, `context_urls`) referenced in the type record.
- Staff Portal — the existing admin UI pattern used as the model for the proposed VC Definitions configuration screen.
- AWE (Approval Workflow Engine) — platform approval infrastructure this proposal extends with a new policy type.
- Farmer extension / farmer registry — cited as a concrete manifestation that would benefit from the proposal.

## Notes for synthesis

- **Nothing is built.** Every claim in this document describes intended future behaviour. Entity pages for VC issuance or the registry must not treat this as implemented behaviour; they should note the proposal exists and link here.
- The name collision on `g2p_registry_vc_configurations` is a real ambiguity: the existing table serves intake, the proposal reuses the name for issuance type configuration. Any entity or concept page touching this model must distinguish the two.
- The document cites three open questions (reprint semantics, whether `config_id` is UI-creatable, and interaction with registries that have no agent portal) that remain unresolved — worth filing in the research queue if VC issuance entity pages are written.
- The proposal's `active_version_id` FK pattern (a type row pointing at its current approved version) implies a circular or delayed FK; synthesis of a data-model entity page should flag this as a schema implementation detail to verify once built.
