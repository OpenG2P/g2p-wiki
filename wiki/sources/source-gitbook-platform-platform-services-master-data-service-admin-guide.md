---
title: Master Data Service Admin Guide
type: source
slug: source-gitbook-platform-platform-services-master-data-service-admin-guide
sources:
  - gitbook/platform/platform-services/master-data-service/admin-guide.md
related: []
tags:
  - master-data-service
  - admin-guide
  - platform-services
  - datasets
  - approval-workflow
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 5282f4c49d3e3a2852a80be67e4572d5f9da47f7195081eb728b8ed8caea5be9
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/admin-guide
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/admin-guide.md`, part of the Master Data Service (MDS) documentation under Platform → Platform Services.

## Summary

This page documents step-by-step tasks for catalogue administrators in the Master Data Service admin UI. It describes how to manage datasets (create, edit, recode, retire entries), geography (splits, merges, renames), catalogue releases, and the approval lifecycle. The core principle is **maker ≠ checker**: every change must be approved by a different person from the one who made it. Published versions are immutable — all changes go through drafts, which are submitted for approval and then published. The guide also covers two approval modes (direct and via the Approval Workflow Engine), scheduling future-dated changes, loading country packs, and making datasets public.

## Key claims

- Every change to a dataset or geography requires a second-person approval; the system enforces maker ≠ checker via Keycloak roles (`MASTER_DATA_APPROVER`, `MASTER_DATA_ADMIN`) assigned in the `staff` realm.
- Published versions never change; a change opens a new draft (editable copy of the current version), one draft per dataset at a time.
- Entry codes of published entries are read-only; changing an entry code requires a recode: retire the old entry, add a new one, and document the mapping in the change note.
- Some dataset metadata (description, publisher, theme, visibility, licence) applies immediately on save with no approval; name, code, hierarchy flag, and schema changes go through a draft and require approval.
- In `awe` mode, the Approval Workflow Engine (AWE) governs stages and assignees; the default MDS policy creates one stage approved by any `MASTER_DATA_APPROVER` and forbids self-approval.
- Effective-from dates can only move forward, never earlier than the latest published version's date; urgent corrections must be made before staging a future-dated version.
- Geography changes (split, merge, rename) require manually recording lineage change events; without them, MDS auto-generates events on submit but those do not link old units to new ones.
- A catalogue release fixes a named set of published dataset versions plus a geography version under a single release code; it is immutable once published and cannot include unpublished datasets.
- Boundary files for geography must be GeoJSON `FeatureCollection`; features are matched to units by `properties.pcode`; a published version's boundaries cannot be replaced.
- Consumers reading a dataset version see it only from its effective date; a future-dated approved version shows "Changes pending" until that date.
- Loading a newer country pack opens drafts for each changed dataset and geography, which must be submitted in dependency order (referenced datasets before referencing ones).
- The Activity tab is the catalogue's append-only change feed, covering all datasets, geography, and releases.

## Terminology introduced

- **Draft**: an editable copy of a dataset or geography version, created when a change is started; a dataset has at most one open draft at a time.
- **Recode**: the process of replacing a published entry code — retire the old entry and add a new one with the desired code — because published entry codes are immutable.
- **Effective from**: the date a published version becomes active for consumers; versions can be approved but not yet in effect.
- **Catalogue release**: a named, immutable snapshot binding one published version of each included dataset and of the geography under a single release code (e.g., `2027.1`).
- **AWE (Approval Workflow Engine)**: an external policy engine that MDS can delegate approval decisions to, governing multi-stage workflows.
- **Maker ≠ checker**: the two-person approval principle — the submitter and approver must be different users.
- **Country pack**: a standardised bundle of reference datasets loaded by the deployment administrator; loading it opens drafts for changed items.
- **Crosswalk**: a lineage view mapping old P-codes to new administrative units after a geography change.
- **P-code**: a geography unit's permanent identifier code, fixed once published (analogous to entry code for datasets).
- **MASTER_DATA_ADMIN / MASTER_DATA_APPROVER**: Keycloak client roles on the `master-data` client in the `staff` realm controlling who can edit and who can approve.

## Cross-references

- Master Data Service (MDS) — the system this guide administers.
- Keycloak — identity provider used for role-based access; roles assigned in the `staff` realm.
- Approval Workflow Engine (AWE) — optional external engine for multi-stage approvals.
- MDS Concepts page — explains datasets, versions, catalogue releases, effective dates, retired entries, typed fields.
- MDS Change Control and Approvals page — explains drafts, approval modes, and permissions.
- MDS Geography page — deeper documentation of boundary changes and lineage.
- MDS Country Packs page — documentation for loading and managing country pack versions.
- MDS Deployment page — covers how the public catalogue is switched on.
- MDS Public Catalogue page — describes public dataset serving.

## Notes for synthesis

- The guide is procedural and cross-references several sibling docs (concepts.md, change-control.md, geography.md, country-packs.md, deployment.md, public-catalogue.md) that may each warrant their own source pages to capture the rationale behind the procedures described here.
- The AWE integration is described at a surface level (stages, assignees, forbids self-approval); the actual AWE policy configuration and how it is set up lives in change-control.md and deployment docs, not here.
- Typed fields (schema tab, `Save schema to draft`) are mentioned but not explained in this guide — synthesis of concepts.md should cover this.
- The guide notes that a dataset never published can be deleted but a published one cannot; this is a soft-delete / immutability invariant worth capturing in an entity page for MDS.
- The two approval modes (`direct` vs `awe`) are named but the switching mechanism is deferred to change-control.md; entity synthesis should note this configurability.
