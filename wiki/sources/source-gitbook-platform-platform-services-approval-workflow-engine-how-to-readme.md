---
title: AWE How-To Guides — Index
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/how-to/README.md
related:
  - entity-awe
tags:
  - approval-workflow-engine
  - how-to
  - awe
  - platform-services
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 49e72ed6d8db2e5b702847a14bb3439358409fd9840ec56de90a9df7444e954a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/README.md` — the index page for the AWE How-To Guides section under OpenG2P Platform Services.

## Summary

This page is a navigation index for the Approval Workflow Engine (AWE) how-to guide collection. It lists nine task-oriented recipes covering AWE configuration in the admin portal, each targeting either a policy author or an admin/operator. It explicitly defers conceptual and rationale content to the Functional Specifications page and directs readers seeking a pattern overview to the Scenarios catalog.

## Key claims

- The AWE how-to collection consists of nine discrete recipes: parallel stages, conditional stage skipping, SLA escalation, out-of-office delegation, required (must-approve) approvers, non-blocking observers, segregation-of-duties (self-approval and repeat-approver prevention), stuck-task reassignment, and Keycloak client-role usage in rules.
- Two distinct audiences are identified for AWE configuration tasks: **policy author** (handles stage logic, approval rules, observer configuration) and **admin/operator** (handles delegation and task reassignment).
- Conceptual and rationale content is deliberately kept out of how-to pages and resides in a separate Functional Specifications document.
- A Scenarios catalog exists as a one-page menu of every pattern AWE supports.

## Terminology introduced

- **AWE** — Approval Workflow Engine, a platform service for configuring multi-stage approval workflows.
- **Policy author** — the role responsible for designing and configuring approval workflow logic (stage conditions, approver rules, SLAs, observers).
- **Admin / operator** — the role responsible for runtime management tasks such as delegation setup and task reassignment.
- **Stages** — discrete steps in an approval workflow that can be run in parallel or skipped conditionally.
- **SLA escalation** — a time-bound escalation mechanism configurable per stage.
- **Out-of-office delegation** — a mechanism to delegate approval tasks when an approver is unavailable.
- **Required (must-approve) approver** — an approver designation that makes a specific approver's sign-off mandatory.
- **Non-blocking observer** — a participant added to a stage who is notified but whose response does not gate stage completion.
- **Segregation of duties** — a policy control that prevents self-approval or the same individual approving at multiple stages.
- **Keycloak client role** — a role type from the Keycloak IdP that can be referenced in AWE approval rules.

## Cross-references

- Approval Workflow Engine functional specifications (sibling page under `../functional-specifications.md`)
- AWE Scenarios catalog (sibling page under `../scenarios.md`)
- Keycloak (external IdP referenced for client-role-based rules)

## Notes for synthesis

This is a pure index page with no substantive content of its own; all claims here are structural (what pages exist, what audiences they serve). The nine child pages contain the actual procedural knowledge. Confidence is high only for the structural claims; the child pages should be ingested separately to capture the actual recipe content. The two-audience split (policy author vs. admin/operator) is a meaningful design signal worth carrying into the AWE concept page.
