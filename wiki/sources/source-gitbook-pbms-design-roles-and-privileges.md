---
title: PBMS Roles and Privileges
type: source
slug: source-gitbook-pbms-design-roles-and-privileges
sources:
  - gitbook/pbms/design/roles-and-privileges.md
related:
  - entity-pbms
tags:
  - pbms
  - roles
  - privileges
  - authorization
  - odoo
  - keycloak
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 614eebf0ccd40fd2beebd1fc05f7db18ad7d5b858a18c2005e309f24ed9efb84
source_urls:
  - 'https://docs.openg2p.org/latest/pbms/design/roles-and-privileges'
---
## Origin

GitBook page at `gitbook/pbms/design/roles-and-privileges.md`, part of the PBMS design documentation.

## Summary

PBMS implements a three-tier role and privilege system built on native Odoo security groups (`res.groups`). Authentication is handled by Keycloak via the `staff` realm; authorization is enforced within Odoo. Staff members are assigned to one or more high-level groups organized around business functions (e.g., Program Administration, Enrolment Operation, Disbursement Approval). Each high-level group maps to a set of low-level groups, and each low-level group carries specific RUCD (Read, Update, Create, Delete) permissions on named Odoo models. Certain action buttons (Verify, Approve Enrolment, Approve Disbursement, Create Program) are independently gated at the UI level by low-level group membership. Program Super Administration is a privileged variant of Program Administration that is not restricted by program-level access controls.

## Key claims

- There are 11 high-level groups: Program Administration, Enrolment Operation, Enrolment Verification, Enrolment Approval, Disbursement Operation, Disbursement Verification, Disbursement Approval, Service Provider Operation, Geography Operation, Audit Operation, and Program Super Administration.
- High-level groups are the user-facing assignment layer; low-level groups are the technical permission layer that maps to Odoo models.
- Authentication uses Keycloak (staff realm); authorization uses Odoo native security groups.
- Audit Operation grants read-only (1,0,0,0) access across the entire PBMS application — it maps to every viewer low-level group.
- Program Super Administration differs from Program Administration in that it is not restricted by program-level access — it can access all programs defined in PBMS.
- Low-level groups follow a consistent naming convention: `group_<resource>_editor` grants full RUCD (1,1,1,1) and `group_<resource>_viewer` grants read-only (1,0,0,0).
- Three wizard models (`g2p_bgtask_summary_wizard`, `g2p_disbursement_envelope_summary_wizard`, `g2p_disbursement_batch_summary_wizard`) have a special 1,1,1,0 (no delete) access pattern for viewer groups, in addition to full editor access.
- The "Create Program" button is gated exclusively on `group_program_super_administration`, not on the regular `group_program_editor` — meaning standard Program Administrators cannot create new programs.
- Verification and approval buttons are gated independently from the underlying model permissions: a user needs `group_beneficiary_list_verifier`, `group_enrolment_approver`, or `group_disbursement_approver` respectively.

## Terminology introduced

- **High-level group** — business-function-oriented Odoo security group assigned directly to staff users.
- **Low-level group** — technical Odoo security group that defines model-level RUCD permissions; not assigned directly to users.
- **RUCD** — Read, Update, Create, Delete — the four permission axes for Odoo model access control.
- **Program Super Administration** — a high-level group with cross-program access, bypassing the per-program access restriction that applies to regular Program Administration.
- **Enrolment cycle / Disbursement cycle** — the container objects within which beneficiary lists are created and progressed through operation → verification → approval stages.
- **Beneficiary list** — the list of beneficiaries inside an enrolment or disbursement cycle, subject to the verify/approve workflow.
- **group_abstract_model_viewer** — a low-level group that appears in Program Administration and Audit Operation; purpose is not explained in this source.

## Cross-references

- PBMS (Programme and Beneficiary Management System) — the Odoo-based application this role model governs.
- Keycloak — used for SSO/authentication via the `staff` realm.
- Odoo — the underlying platform whose native `res.groups` mechanism enforces authorization.
- Enrolment and Disbursement cycles — core PBMS workflow objects that these roles operate on.
- Service Providers (Agencies and Warehouses) — managed via the Service Provider Operation role.
- Administrative Areas (Large and Small) — managed via Geography Operation.

## Notes for synthesis

- The purpose of `group_abstract_model_viewer` is not described in this source; it appears in both Program Administration and Audit Operation mappings.
- The source does not explain why the "Create Program" button is restricted to `group_program_super_administration` rather than `group_program_editor` — this asymmetry is notable and likely intentional but the rationale is absent.
- The three wizard models with 1,1,1,0 access for viewer groups (no delete) are unusual — the reason for granting write/create to viewer roles on these wizards is not explained.
- No mention of row-level security or multi-tenancy beyond the "program access restriction" distinction in Program Super Administration.
- The source does not describe how Keycloak roles map to Odoo groups — whether there is a sync mechanism or manual assignment is not stated.
