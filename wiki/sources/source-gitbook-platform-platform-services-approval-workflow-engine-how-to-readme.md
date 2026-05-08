---
title: AWE How-To Guides — Index
type: source
slug: >-
  source-gitbook-platform-platform-services-approval-workflow-engine-how-to-readme
sources:
  - gitbook/platform/platform-services/approval-workflow-engine/how-to/README.md
related:
  - concept-approval-workflow
tags:
  - approval-workflow-engine
  - how-to
  - awe
  - platform-services
created: 2026-05-07T00:00:00.000Z
updated: 2026-05-07T00:00:00.000Z
confidence: high
source_hash: 49e72ed6d8db2e5b702847a14bb3439358409fd9840ec56de90a9df7444e954a
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/approval-workflow-engine/how-to
---
## Origin

GitBook page at `gitbook/platform/platform-services/approval-workflow-engine/how-to/README.md`, part of the OpenG2P platform documentation for the Approval Workflow Engine (AWE).

## Summary

This page is a navigation index for the AWE how-to guide collection. It lists nine task-oriented recipes scoped to two audiences: policy authors and admin/operators. The tasks cover parallel stage execution, conditional stage skipping, SLA escalation, out-of-office delegation, required approvers, non-blocking observers, segregation-of-duties rules, stuck-task reassignment, and Keycloak client-role use in rules. The page explicitly defers conceptual and rationale content to the Functional Specifications page and pattern overview to a Scenarios catalog — it is a pure navigation document with no procedural content of its own.

## Key claims

- The AWE admin portal is the configuration surface for all nine listed tasks.
- Two distinct audiences are recognised: **policy author** (configures approval logic) and **admin / operator** (manages runtime state and delegation).
- Parallel stages, conditional skips, SLA escalation, required approvers, observers, and segregation-of-duties are all first-class configurable patterns in AWE.
- Out-of-office delegation and stuck-task reassignment are operational (admin) concerns, not policy-authoring concerns.
- Keycloak client roles can be referenced directly inside AWE approval rules.
- A separate Functional Specifications page carries the conceptual and rationale content; a Scenarios catalog provides a pattern menu.

## Terminology introduced

- **AWE** — Approval Workflow Engine, the platform service being configured.
- **Policy author** — the persona who writes approval policies/rules in the AWE admin portal.
- **Admin / operator** — the persona who manages runtime operational state (delegation, task reassignment).
- **SLA escalation** — a configurable response to approval stages that breach a time-based service-level agreement.
- **Non-blocking observer** — an approver-like participant who receives visibility into a stage without being able to block progression.
- **Segregation of duties** — the AWE term for rules that forbid self-approval or repeat approvers across stages.
- **Scenarios catalog** — a companion page listing every approval pattern AWE supports.

## Cross-references

- Approval Workflow Engine (AWE) platform service
- Functional Specifications page for AWE (referenced as sibling doc `../functional-specifications.md`)
- Scenarios catalog for AWE (referenced as sibling doc `../scenarios.md`)
- Keycloak (referenced as the identity/role provider used in AWE client-role rules)

## Notes for synthesis

This is a pure index page; all substantive procedural content lives in the nine linked child pages (`parallel-stages.md`, `conditional-skip.md`, `sla-escalation.md`, `delegation.md`, `required-approver.md`, `observers.md`, `segregation-of-duties.md`, `reassign-task.md`, `client-role-rule.md`). An entity page for AWE should defer how-to detail to those child sources once ingested. The audience split (policy author vs. admin/operator) is a useful signal for the entity page's operator-vocabulary section.
