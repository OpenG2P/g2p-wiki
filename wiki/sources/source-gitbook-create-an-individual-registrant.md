---
title: "Create an Individual Registrant (Social Registry)"
type: source
slug: source-gitbook-create-an-individual-registrant
sources:
  - gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/create-an-individual-registrant.md
related: []
tags:
  - social-registry
  - individual
  - registrant
  - user-guide
  - how-to
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide page at `gitbook/products/registry/registry/social-registry/features/individuals-and-groups/user-guides/create-an-individual-registrant.md`, covering the procedure to create an individual registrant in the Social Registry module.

## Summary

This source is a step-by-step user guide for creating an individual registrant record in the OpenG2P Social Registry module. It requires the operator to hold Registrar and Administrator roles and have access to the Social Registry module. The guide walks through navigating to the Individual section, clicking New, and filling in identity fields (family name, given name, tags, registration date), personal information (address, contact details, date of birth, gender, civil state, occupation, income), and phone numbers. The record is saved manually and appears in the existing individual list upon completion.

## Key claims

- Access to Social Registry is via `socialregistry.explore.openg2p.org`.
- Creating an individual registrant requires the Registrar and Administrator role.
- The Individual New form collects: Family Name (mandatory), Given Name (mandatory), Additional Name (optional), photo, tags, and Registration Date (defaults to current date).
- The Personal Info tab collects: address, email, district, region, birth place, date of birth, approximate birthdate flag, age, gender, civil state, occupation, and income.
- Phone numbers are added via an "Add a line" control with fields for phone number, country, and date collected.
- Available actions on an individual record include: Archive, Duplicate, Send SMS Text Message, Download (vCard), Privacy Lookup, and Grant portal access.
- Records can be saved manually or discarded; a saved record appears in the individual list.

## Terminology introduced

- **Individual Registrant** — a single person record created and stored in the Social Registry module.
- **Approximate Birthdate** — a flag indicating the date of birth is estimated rather than known exactly; triggers an age field instead.
- **Privacy Lookup** — an action available on an individual record (specific behaviour not described in this source).
- **Grant portal access** — an action available on an individual record allowing portal access to be assigned (specific behaviour not described in this source).

## Cross-references

- Social Registry module
- Individual (registry entity type, distinct from Group)

## Notes for synthesis

- The source is a UI walkthrough only; it does not describe the underlying data model, API, or how individual records relate to groups or benefit programmes.
- "Grant portal access" and "Privacy Lookup" actions are listed but not explained — their semantics should be sourced from other documents.
- The access URL (`socialregistry.explore.openg2p.org`) appears to be a demo/explore environment, not a production deployment pattern; synthesis should not treat this as the canonical deployment URL.
