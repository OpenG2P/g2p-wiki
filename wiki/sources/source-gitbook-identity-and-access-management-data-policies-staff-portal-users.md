---
title: 'IAM Data Policies: Staff Portal Users'
type: source
slug: source-gitbook-identity-and-access-management-data-policies-staff-portal-users
sources:
  - gitbook/identity-and-access-management/data-policies/staff-portal-users.md
related: []
tags:
  - iam
  - data-policy
  - staff-portal
  - access-control
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: needs-review
source_hash: dacdbd663d93596b351eada327a5c0faed78dcee27d1232ffbed1f81fb4cb1f9
source_urls:
  - https://docs.openg2p.org/platform/platform-services/identity-and-access-management/data-policies/staff-portal-users
---
## Origin

GitBook page at `identity-and-access-management/data-policies/staff-portal-users.md` in the OpenG2P documentation repository.

## Summary

This page documents IAM data policies as they apply to Staff Portal users. The entire content consists of two annotated diagrams: one depicting data policies on staff users, and one depicting enforcement of those data policies on staff users. No prose explanation accompanies the diagrams, so the substance of the policies and their enforcement mechanism is only visible in the images themselves, which are not machine-readable from this source file.

## Key claims

- OpenG2P's IAM module has dedicated data policies that apply specifically to Staff Portal users (distinct from other user classes).
- Data policy enforcement on staff users is a distinct concern from policy definition — the two diagrams treat definition and enforcement as separate topics.

## Terminology introduced

- **Data Policy (Staff Portal context)** — a policy governing what data staff portal users can access or act on within the IAM module.
- **Data policy enforcement** — the mechanism by which data policies are applied to staff user actions or queries.

## Cross-references

- IAM (Identity and Access Management) module
- Staff Portal

## Notes for synthesis

The source page is image-only: both figures are PNG screenshots embedded via GitBook's `<figure>` syntax. The filenames (`Data-Policy-Staff-001`, `Data-Policy-Staff-002`) suggest a numbered diagram series but the images are not available as text. Any entity or concept page drawing on this source will need a human reviewer to interpret the diagram contents. `confidence: needs-review` is set for this reason. The synthesis pass should check whether companion prose pages exist elsewhere in the `identity-and-access-management/data-policies/` subtree that describe the same policies in text form.
