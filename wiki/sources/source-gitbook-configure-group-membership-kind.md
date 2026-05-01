---
title: "Configure Group Membership Kind (Social Registry)"
type: source
slug: source-gitbook-configure-group-membership-kind
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-group-membership-kind.md]
related: []
tags: [social-registry, configuration, group-membership, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-group-membership-kind.md`, part of the Social Registry module's configurability section.

## Summary

This source is a step-by-step user guide for configuring group membership kinds in the Social Registry module. It describes how an administrator navigates to the Configuration menu, creates new group membership kind entries by supplying a name and optionally marking a kind as "Unique" (indicating it represents the head of a group), saves the entries, and views the resulting list. It also references a companion guide for deleting group membership kinds.

## Key claims

- Access to the Social Registry module requires the Registrar and Administrator role.
- The Social Registry is accessed via `socialregistry.explore.openg2p.org`.
- Group membership kinds are configured under Configuration > Group membership kind in the Social Registry menu.
- Each group membership kind entry has a Kind field (the label) and a Unique checkbox.
- The Unique checkbox designates a kind as the head of a group (e.g., "Head" in a family group).
- Multiple group membership kinds can be created by repeating the creation steps.
- Deletion of group membership kinds follows the same procedure as deleting registrant tags, documented in the Configure Registrant Tags user guide.

## Terminology introduced

- **Group membership kind** — a configurable label that classifies a member's role within a group registrant (e.g., Head, Family member).
- **Unique** — a checkbox attribute on a group membership kind that marks it as the singular head-of-group role.

## Cross-references

- Social Registry module
- Group membership kind (feature concept within Social Registry configurability)
- Configure Registrant Tags (user guide referenced for the delete procedure)

## Notes for synthesis

The source is a UI walkthrough with no technical depth on how group membership kinds are stored or used downstream. It does not describe how these kinds affect eligibility checks, deduplication, or any programmatic behaviour — those details would need to be sourced elsewhere. The delete procedure is not reproduced here but delegated to the Configure Registrant Tags guide, so that guide is a dependency for a complete picture of this feature's lifecycle.
