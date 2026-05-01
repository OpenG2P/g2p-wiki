---
title: "Enumerator ID (EID) — Social Registry Feature"
type: source
slug: source-gitbook-enumerator-id
sources: [gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/enumerator-id.md]
related: []
tags: [social-registry, enumerator, offline-registration, odk, odoo]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/offline-assisted-registration/enumerator-id.md`, part of the Social Registry offline-assisted registration feature documentation.

## Summary

An Enumerator (also called a Field Agent) is a person responsible for collecting demographic and household data in the field to populate the Social Registry (SR). When an Enumerator is added to the Registration Portal, the system automatically assigns a unique Enumerator ID (EID) generated via an Odoo sequencer. The EID is read-only, never editable or deletable (only deactivation is permitted), and follows the format `EID-00001` with a configurable prefix and 5-digit padding. It is stored on the partner model in Odoo and appears in both the enumerator's user profile and on every data record they collect. Phase 2 deliverables include EID-based login for enumerators and EID-based search for Data Administrators.

## Key claims

- Enumerators are field workers who collect data using the ODK Collect application offline; collected data is then managed on ODK Central.
- When an enumerator record is created in the Registration Portal, an EID is automatically generated via the `generate_eid` method if none is provided; a placeholder value of `'New'` is set first, then replaced.
- EID is implemented as a `Char` field on the `G2PRegistrant` (partner) model with attributes: `copy=False`, `readonly=True`, `index=True`.
- The EID sequence is named `'Enumerator Code'` with code `enumeratorCode`, prefix `EID-`, and padding `5` (e.g. `EID-00025`).
- EIDs are immutable once generated; the admin portal allows deactivation of enumerators but not deletion of EIDs.
- The EID appears in the enumerator's user profile and in the enumerator information section of every record they collect.
- Only Data Administrators and System Administrators can create Enumerators in SR via the Registration Portal.
- Phase 2 plans: enumerators log in using their EID; Data Administrators can search enumerators by EID.

## Terminology introduced

- **Enumerator** — a field worker who collects demographic and household data to populate the Social Registry; also called a Field Agent.
- **EID (Enumerator ID)** — a system-generated, read-only unique identifier assigned to each enumerator upon creation, formatted as `EID-NNNNN`.
- **ODK Collect** — the mobile application used by enumerators to collect data offline.
- **ODK Central** — the server-side platform where offline-collected ODK data is managed and made accessible to organisations.
- **Registration Portal** — the SR admin interface through which Data Administrators and System Administrators manage enumerator records.
- **G2PRegistrant model** — the Odoo partner model extended by OpenG2P to hold registrant and enumerator data including the EID field.

## Cross-references

- Social Registry (SR)
- Registration Portal
- ODK Collect
- ODK Central
- Odoo platform (sequencer, partner model)
- Data Administrator role
- System Administrator role

## Notes for synthesis

- The source contains a broken internal link (`/broken/pages/tR6v0aIsWGZ0qX1cAc41`) referencing the Enumerator entity page; the target is not resolvable from the raw content.
- Phase 2 deliverables have no status filled in the table, so it is unclear whether they have been completed or are still pending.
- The source does not describe how enumerators authenticate to the Registration Portal in Phase 1 (before EID-based login lands in Phase 2), leaving a gap in the authentication flow.
