---
title: Application Reference — Registry Design
type: source
slug: source-gitbook-products-registry-registry-design-application-reference
sources:
  - gitbook/products/registry/registry/design/application-reference.md
related: []
tags:
  - registry
  - intake
  - identifiers
  - configuration
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: cdf513d7c91938e3517617ede3cb17c7380b0f8cad4eb9e05c79052342c8b8b6
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/application-reference
---
## Origin

GitBook page at `products/registry/registry/design/application-reference.md` in the OpenG2P documentation repository.

## Summary

An Application Reference is the human-readable identifier attached to an intake-form submission from the moment the submission row is created. It is distinct from both the internal `submission_id` (UUID primary key) and the `functional_record_id` (assigned only after ingest into a live Register). The format is a configurable string composed of date/time, seconds-since-midnight, random, and UUID tokens, with a default of `{DATE:%Y%b%d|upper}-{SECONDS:5}{RAND:1}`. Each API process (Staff Portal, Partner, Beneficiary Portal) reads the format from its own env-var-prefixed settings; a bad format raises `ApplicationReferenceFormatError` at startup. The value is generated via a singleton `ApplicationReferenceGenerator`, stamped on the submission header and copied to every intake section row, but is not carried forward onto live register rows after ingest.

## Key claims

- `application_reference` is assigned on insert (while status is still `DRAFT`), not after approval; `functional_record_id` is assigned after ingest into a Register.
- The `g2p_intake_form_submissions.application_reference` column has a **unique** constraint with **no retry** on collision — collision probability depends entirely on the random token width.
- The default `{RAND:1}` provides only 10 values per second per date prefix and is documented as a collision risk for production; at least `{RAND:5}` or `{RAND_ALNUM:6}` is recommended.
- The format is compiled and test-rendered at process startup; an invalid format prevents the process from starting.
- Each API (Staff Portal, Partner, Beneficiary Portal) uses its own env-var prefix for the format setting; the same format string must be configured on all APIs that create submissions to avoid inconsistent numbering schemes.
- Rendered references are capped at **64 characters**, enforced both at compile time (estimated max) and at render time.
- The `application_reference` is copied onto `G2PIntakeForm` section rows (not just the header) so list/search helpers can read it without joining to the submission header.
- `construct_intake_record_name` appends `application_reference` to the display name if not already present; live register `construct_record_name` should not reference it because the column is absent from register tables.
- Seven token types are supported: `DATE`, `TIME`, `SECONDS`, `EPOCH`, `RAND`, `RAND_ALNUM`, `UUID8`; the only modifier is `|upper`, applicable only to `DATE`/`TIME` segments.

## Terminology introduced

- **Application Reference** — human-readable identifier for an intake submission; what Staff Portal shows in lists, breadcrumbs, and search.
- **submission_id** — UUID primary key on intake submissions; used by APIs, workers, and internal joins.
- **functional_record_id** — registry ID (e.g., Farmer ID, Household ID) assigned after ingest into a live Register.
- **ApplicationReferenceGenerator** — singleton service constructed at process start from the configured format string.
- **ApplicationReferenceFormatError** — exception raised at startup when the configured format is invalid.
- **CompiledApplicationReferenceFormat** — the compiled representation of a validated format string.
- `construct_intake_record_name` — base domain service method that appends `application_reference` to the intake record's display name.

## Cross-references

- Registry Staff Portal API (creates intake submissions; hosts `REGISTRY_STAFF_PORTAL_API_APPLICATION_REFERENCE_FORMAT`)
- Registry Partner API (creates intake submissions; hosts `REGISTRY_PARTNER_API_APPLICATION_REFERENCE_FORMAT`)
- Registry Beneficiary Portal API (creates intake submissions; hosts `REGISTRY_BENE_PORTAL_API_APPLICATION_REFERENCE_FORMAT`)
- Registry core Settings (`env_prefix="registry_core_"`) — base class for the format field
- G2PIntakeFormSubmission — SQLAlchemy model where the SQLAlchemy default calls `generate_application_reference()`
- G2PIntakeForm — section row model that receives a copy of `application_reference` on save
- Helm chart `staffApi.envVars`, `partnerApi.envVars` — where the format is injected in Kubernetes deployments

## Notes for synthesis

- The uniqueness collision risk for the default `{RAND:1}` format is explicitly flagged in the source; any entity or playbook covering Registry intake should surface the production recommendation (`{RAND:5}` or `{RAND_ALNUM:6}`).
- The per-API env-var split means operators must coordinate format strings across three processes; inconsistency is a known operational pitfall.
- The 64-character limit is enforced twice (compile + render) — synthesis of the Registry entity should note this as a constraint on custom format design.
- The source is silent on whether `application_reference` is indexed for search performance; this may be worth queuing as an open question for the Registry entity page.
