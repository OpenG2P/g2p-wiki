---
title: 'Disability Registry: Customisation'
type: source
slug: source-gitbook-products-registry-disability-registry-customisation
sources:
  - gitbook/products/registry/disability-registry/customisation.md
related: []
tags:
  - disability-registry
  - customisation
  - country-pack
  - seed-metadata
  - registry-platform
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 95471b959c6375271bf92531335cfc3fa54a9c1953147ab5427d323c08426206
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/disability-registry/customisation
---
## Origin

GitBook page at `gitbook/products/registry/disability-registry/customisation.md`, part of the Disability Registry product documentation.

## Summary

This document describes how to adapt the Disability Registry to country-specific requirements using a four-layer customisation model — environment (Helm values), country pack (Master Data Service), seed metadata (SQL + db-seed rebuild), and domain code (Python + full image rebuild). The registry ships country-agnostic by design: it carries no code lists, no geography hierarchy, and no programme names of its own. The document provides guidance on which layer each class of change belongs in, covering geography, programmes, field additions, assessment vocabulary, certificates, branding, approval workflow strictness, and data-sharing posture. It also names a set of things that must never be changed — register mnemonics, `fixtures.py` symbol names, and the `SUPPORT_NEED` score as an eligibility gate.

## Key claims

- The registry ships with **no code lists** — all coded dropdowns read their values live from the Master Data Service, which loads them from a country pack; changing list values means changing the pack, not the registry.
- `registry.dbSeed.syncGeoWidgets` and `loadGeoData` are present in this registry's Helm chart but have been removed from the current registry platform; they are silently ignored and should be dropped when this registry migrates to that platform version.
- `PROGRAM_NAME` is a code list (not an enum), sourced from the country pack through Master Data — adding or changing programmes requires no registry rebuild.
- Adding a **field that uses an existing column** is a seed-metadata change (SQL + db-seed rebuild only); adding a field that requires a **new column** is a domain-code change requiring all images to be rebuilt.
- Field names must agree in exactly **four places**: the ORM column, the section JSON in `g2p_register_sections.sql`, the DCI templates, and the reporting views. A mismatch produces a blank field or missing key and **never an error**; `test/test_metadata_consistency.py` turns these into build failures.
- `impairment_level` ships as the **Washington Group four-point scale** (`NO_DIFFICULTY` … `CANNOT_DO_AT_ALL`), chosen for compatibility with census/survey data already collected.
- `disability_status_level` ships as `MILD` / `MODERATE` / `SEVERE` / `PROFOUND` — the severity band assigned by an assessment board; countries using percentage bands or a national scale should map onto this field.
- Certificate state fields are `disability_certificate_number`, `certificate_issue_date`, `certificate_expiry_date`, and `next_reassessment_date`; `certificate_expired` and `reassessment_overdue` are derived by the reporting layer.
- A lapsed certificate is a **legitimate state**: validation allows an expiry date in the past, because that population is exactly what a renewal drive must find.
- Verifiable credentials for the certificate are **unconfigured by design** — `g2p_registry_vc_configurations.sql` ships empty; enabling them requires a country-specific row referencing the register and intake form.
- The shipped two-stage approval policy (case officer → disability assessment officer) enables `forbid_self_approval` and `forbid_repeat_approvers` — deliberately stricter than the platform's reference registry because disability status determines entitlement.
- Data-sharing consent scopes default to one per register section; names, identifiers, and certificate numbers are **withheld from every reporting view**; `program_name` is explicitly **not** allowed through (paired with a person-level disability attribute in a thin geography it becomes an indirect identifier).
- Things that must **not** be changed: register mnemonics and their frozen UUIDs; `fixtures.py` symbol names in the sanity suite; the `SUPPORT_NEED` score used as an eligibility gate (re-weighting is allowed, wiring to entitlement is not).

## Terminology introduced

- **Country pack** — a data bundle loaded into the Master Data Service that supplies geography hierarchy and code lists for a specific country; the registry reads from it at runtime rather than bundling its own.
- **Seed metadata** — SQL-level configuration of fields, sections, tabs, and dropdown bindings; changing it requires rebuilding the `db-seed` image but not the application images.
- **Washington Group scale** — an internationally standardised four-point disability assessment scale used for `impairment_level` (`NO_DIFFICULTY`, `SOME_DIFFICULTY`, `A_LOT_OF_DIFFICULTY`, `CANNOT_DO_AT_ALL`).
- **`disability_status_level`** — a severity band field (`MILD` / `MODERATE` / `SEVERE` / `PROFOUND`) assigned by an assessment board, distinct from the Washington Group measurement.
- **Register mnemonic** — a stable string identifier for a register, referenced as a literal across metadata rows, DCI templates, and AWE bindings; must not be renamed.
- **AWE (Approval Workflow Engine)** — the platform component that executes multi-stage approval policies; seeded via `awe_meta_data/`.
- **`SUPPORT_NEED` score** — a composite score computed by the registry; re-weighting is permitted but wiring it directly to entitlement decisions is explicitly prohibited.

## Cross-references

- Master Data Service — central service for geography hierarchy and code lists; country pack is loaded there, not into the registry
- Disability Registry — the subject of this document
- Registry platform — the base platform this registry extends; the current platform version differs from what this chart targets in geo-widget handling
- DCI (Digital Convergence Initiative) — data-exchange format; templates render registry records into DCI envelopes
- Consent management system — the data-scoping mechanism used for data-sharing with partners
- Social Registry — contrasted explicitly: `program_name` is allowed through in the social registry but withheld here due to a stricter PII posture

## Notes for synthesis

- The deprecated `syncGeoWidgets` / `loadGeoData` Helm values represent a version skew between this chart and the current registry platform. Any entity page for the Disability Registry should flag this as a known migration concern.
- The four-layer customisation model (environment → country pack → seed metadata → domain code) is described here for the Disability Registry but likely applies to all registries built on the same platform. It is worth surfacing as a concept page or in a comparison page across registries.
- The explicitly stricter PII posture compared to the Social Registry (blocking `program_name` from reporting views) is a cross-registry design distinction the cross-repo synthesis pass should capture.
- The claim that field-name mismatches across the four agreement points produce **silent failures** (not errors) is a high-value operational insight that should appear in any entity page for this registry.
