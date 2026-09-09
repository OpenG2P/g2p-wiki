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
  - certify
  - registry-metadata
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 488cc7c87cd3c2814b6144142693e88f9667ea38f5b617920ff09631791e0145
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/managed-vc-definitions
---
## Origin

GitBook page at `platform/platform-services/vc-issuance/managed-vc-definitions.md` — a design proposal (explicitly unbuilt) for moving VC credential templates out of Helm values into versioned, approvable registry metadata backed by an admin UI.

## Summary

Today, adding one claim to a verifiable credential requires touching four places — the VC view SQL, `claim_columns` in Helm values, `vcTemplateJson` in Helm values, and the SVG ConfigMap — three of which require a chart release. The proposal replaces this with two new tables (`g2p_registry_vc_configurations` and `g2p_registry_vc_template_versions`) inside the registry database, backed by a Staff Portal UI and an approval workflow (AWE policy). Upon approval, the credential configuration is automatically published to Certify; a stored digest enables drift detection. The VC view SQL itself is preserved as-is; only the field allow-list and template content move. As of writing, nothing in this proposal has been implemented — the `g2p_registry_vc_configurations` table exists in the farmer extension as an empty seed file, confirming the slot was anticipated but never built out.

## Key claims

- Adding a claim today touches four artefacts across three chart releases; three separate names (view column ↔ `claim_columns` ↔ template `${var}`) must agree and nothing validates them until runtime.
- `vc_definitions` is read from an environment variable at pod startup, so even a Helm values change requires a pod restart.
- The farmer extension ships `meta_data/registry-configurations/g2p_registry_vc_configurations.sql` containing only a comment (`-- No seed data`), confirming the table was anticipated but never built.
- The VC view is intentionally kept: its role is schema decoupling between platform-level Agent Portal API and per-manifestation table shapes. Only the field allow-list role moves to the database.
- The proposed `g2p_registry_vc_template_versions` table carries `claim_columns`, `vc_template_json`, and `svg_template` together inside the approval boundary — because all three affect what a citizen receives and must be a deliberate, approved act.
- Credential lifecycle: `Draft → Pending (AWE) → Approved → Active`; superseded versions are retained forever for traceability; rollback is an ordinary re-approval of a superseded version.
- On approval, registration with Certify is automatic; a digest of what was pushed is stored to enable drift detection.
- Recommended validation at submit time: check that every `claim_column` exists in the configured view, every `${var}` in the template resolves to a claim or known built-in, and the SVG parses cleanly. This is characterised as the highest-value single item in the proposal.
- In-flight issuances finish on the version they started with; the version is resolved once at issuance start and not re-read at signing time.
- After the change, Helm would retain only environment-level configuration: issuer DID/keys, Certify base URL, and feature switches. Per-credential content leaves Helm entirely.
- Multiple credential types are already architecturally supported (`vcDefinitions` is a list); what is missing is UI management of them.

## Terminology introduced

- **Managed VC Definitions** — the proposed pattern of storing credential type configuration and versioned templates in database rows rather than Helm values.
- **`g2p_registry_vc_configurations`** — proposed table holding one row per credential type (`config_id`, credential types, scope, context URLs, view reference, active version pointer, active flag).
- **`g2p_registry_vc_template_versions`** — proposed table holding versioned, approvable credential payload: `vc_template_json`, `claim_columns`, `svg_template`, status, audit fields, and Certify push digest.
- **`config_id`** — the identifier used both in the registry and in Certify to select which credential type is being issued (e.g. `OpenG2PFarmerCredential`).
- **`claim_columns`** — the explicit allow-list of view columns that may appear as claims in the credential; moving this inside the approval boundary is the core security property the proposal preserves.
- **`certify_digest`** — stored hash of the configuration last pushed to Certify, used to detect out-of-sync state.
- **VC view** — a SQL view per manifestation that flattens registry table shapes into a single row of claims; kept unchanged by this proposal.
- **AWE** — approval workflow engine used for the proposed separate VC content approval policy.

## Cross-references

- Certify — the credential issuance service that receives and stores the `credential_config`; approval triggers automatic publish to Certify.
- Agent Portal — the platform-level portal whose API is abstract (`G2PRegister`) and consumes the VC view; already supports selecting among multiple credential types when more than one is configured.
- Staff Portal — the proposed home for the credential configuration UI (analogous to register definitions, schemas, attributes, and intake forms already managed there).
- AWE (Approval Workflow Engine) — a separate AWE policy is proposed for credential content approval, distinct from record-change policies.
- farmer extension — the concrete manifestation that ships the empty `g2p_registry_vc_configurations.sql` seed file, confirming the table slot was planned.
- OpenID4VCI / JSON-LD — the standards the credential types and context URLs reference.

## Notes for synthesis

- This document is explicitly a proposal; nothing is built. Any entity or concept page touching VC issuance must note this as a planned but unimplemented direction, not current capability.
- The empty seed file in the farmer extension (`g2p_registry_vc_configurations.sql`) is a useful corroborating signal that the gap is real and acknowledged in the codebase.
- Three open questions are left unresolved: (1) whether reprints use the original or current-active SVG template; (2) whether `config_id` types are UI-creatable or only manifestation-declared; (3) how the design applies to registries with no Agent Portal.
- The proposal's validation-at-submit recommendation (aligning view columns ↔ claim_columns ↔ template vars at authoring time) is the most tractable safety improvement to highlight in any concept page on VC configuration correctness.
- The document implicitly describes the current Helm-based VC configuration surface for `synthesise:entities` to capture as the existing (pre-proposal) state.
