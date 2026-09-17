---
title: Managed VC Definitions — Design Proposal
type: source
slug: source-gitbook-platform-platform-services-vc-issuance-managed-vc-definitions
sources:
  - gitbook/platform/platform-services/vc-issuance/managed-vc-definitions.md
related: []
tags:
  - vc-issuance
  - credential
  - proposal
  - registry
  - certify
  - approval-workflow
created: 2026-09-13T00:00:00.000Z
updated: 2026-09-13T00:00:00.000Z
confidence: high
source_hash: 4a759ec09d731e1e6ebd4fe8e5292ac3170646b5492a7974083289859bc6bae8
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/vc-issuance/managed-vc-definitions
---
## Origin

GitBook page at `gitbook/platform/platform-services/vc-issuance/managed-vc-definitions.md` — a design proposal (explicitly not built) for moving VC credential configuration out of Helm values into versioned, approvable registry metadata.

## Summary

Today, adding a single claim to a credential requires coordinated changes in four places across three Helm chart releases, with three names that must agree silently (view column, `claim_columns`, template `${var}`). The proposal replaces this with two new database tables — `g2p_registry_vc_configurations` (credential type) and `g2p_registry_vc_template_versions` (versioned, approvable payload) — and routes all credential content changes through an Approval Workflow Engine (AWE) policy. Approval is the sole publish trigger: on approval, the version is automatically registered with Certify, a digest is stored, and the previous version is superseded but retained forever. The VC view itself is deliberately preserved as a schema-decoupling layer; only its role as field allow-list moves into the database. Helm retains only environment-level issuer config (DID, keys, Certify URL).

## Key claims

- Adding a claim today touches four places: the VC view SQL, `claim_columns` in Helm, `vcTemplateJson` in Helm, and the SVG ConfigMap — three of the four require a chart release.
- Three names must agree manually (view column ↔ `claim_columns` ↔ template `${var}`) and no runtime check catches mismatches until a citizen presents at a counter.
- `vc_definitions` is read from an environment variable at startup, so even a Helm values change needs a pod restart.
- The farmer extension already ships a `g2p_registry_vc_configurations` table with only a comment placeholder — the slot was anticipated but no model was written.
- The proposal moves `claim_columns` and the SVG template onto the versioned record so both sit inside the approval boundary; adding a claim must always be a deliberate approved act.
- Lifecycle: `Draft → Pending (AWE) → Approved → Active`; superseded versions are retained forever so any issued credential can be traced to its exact template.
- Rollback is not a special path — re-approving a superseded version is an ordinary approval.
- At submit time (before approver review), validation should check: every `claim_column` exists in the view, every `${var}` resolves, and the SVG parses — converting three silent runtime mismatches into one deterministic authoring-time failure.
- A sample PDF render from a real or dummy record is proposed as part of the draft screen, so approvers can evaluate the visual artefact not just JSON.
- In-flight issuances finish on the version they started with; the version is resolved once at issuance start, not re-read at signing time.
- Multiple credential types are already structurally supported via `vcDefinitions` list; the `vc_type` is locked once a beneficiary record is found because each type names a specific registry view.
- After migration, Helm retains only: issuer DID and signing keys, Certify base URL and credentials, and `vcIssuance.enabled` feature switch.
- Generating or managing the VC view from the UI, and driving claims from attribute metadata instead of a view, are explicitly out of scope for this proposal.

## Terminology introduced

- **Managed VC Definitions** — the proposed pattern of storing credential type and template configuration as versioned, approvable database rows rather than Helm values.
- **`g2p_registry_vc_configurations`** — proposed table representing a credential type (e.g. `OpenG2PFarmerCredential`), with a pointer to the currently active version.
- **`g2p_registry_vc_template_versions`** — proposed table holding one versioned, approvable snapshot of a credential type's template JSON, claim columns, SVG, and Certify publish digest.
- **`claim_columns`** — the explicit list of view columns permitted to appear as claims in a credential; acts as the field allow-list.
- **`vcTemplateJson` / `vc_template_json`** — the JSON-LD credential template body, currently in Helm, proposed to move to the versioned table.
- **`certify_digest`** — a stored hash of what was last pushed to Certify, used to detect silent drift between the registry database and Certify's credential config.
- **VC view** — a database view that flattens a registry's schema into one row of claims per beneficiary; retained by the proposal as a schema-decoupling layer.
- **Superseded** — lifecycle state for a version that was once active but has been replaced by a newer approved version; retained permanently for audit and reprint traceability.

## Cross-references

- Certify — the credential issuance service that receives pushed credential config and signs credentials
- Agent Portal — the field-facing portal that exposes `get_vc_types` and presents vc_type choice to agents
- Approval Workflow Engine (AWE) — the platform service that gates version transitions from Pending to Approved or Rejected
- Staff Portal — the configuration UI; all other registry metadata (schemas, attributes, intake forms) already lives here as database rows
- `G2PRegister` — the abstract registry model; manifestations declare their own tables, hence the need for a VC view to flatten them
- Farmer extension — ships the placeholder `g2p_registry_vc_configurations.sql` that anticipated this table

## Notes for synthesis

- This entire document is a **proposal, not an implementation**. Any entity or concept page derived from it must clearly mark the described behaviour as proposed/unbuilt.
- The document's most actionable insight for synthesis is the gap it names: VC configuration is the only piece of registry metadata that still lives in Helm, while everything comparable (register definitions, schemas, attributes, intake forms) is already a database row with a Staff Portal screen.
- The three open questions at the end (reprint behaviour, who can create a `config_id`, headless registries) are genuine unresolved design decisions worth tracking in the research queue.
- The existing `g2p_registry_vc_configurations` placeholder in the farmer extension is a concrete breadcrumb for entity synthesis — the table exists in migrations but has no ORM model or business logic.
- The `certify_digest` drift-detection mechanism implies that Certify is a separate service with its own state, and the two can fall out of sync today with no detection — a notable operational gap even without the proposal being built.
