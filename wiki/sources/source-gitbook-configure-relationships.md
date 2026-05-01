---
title: "Configure Relationships (Social Registry)"
type: source
slug: source-gitbook-configure-relationships
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-relationships.md]
related: []
tags: [social-registry, configuration, relationships, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user guide at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-relationships.md`, part of the Social Registry configurability section.

## Summary

This source is a step-by-step user guide for configuring relationship types in the Social Registry module. It describes how a user with the Registrar and Administrator role accesses the Configuration > Relationships screen, creates new relationship entries by specifying a name, inverse name, bidirectionality flag, and source/destination partner types, and saves them to a relationship list. It also references a separate guide for deleting relationship entries.

## Key claims

- Configuring relationships requires the user to hold both the Registrar and Administrator roles.
- Social Registry is accessed via `socialregistry.explore.openg2p.org`.
- The Relationships configuration screen is reached via Configuration > Relationships in the menu bar.
- Each relationship record has the following fields: Name, Inverse name (mandatory), Bi-dir (bidirectionality flag), Source partner type, and Destination partner type.
- New relationships are added via a New button that opens an empty inline field; saved entries appear in the relationship list.
- Deletion of relationship entries follows the same procedure documented in the Configure Registrant Tags user guide.

## Terminology introduced

- **Relationship** — a typed, named link between two registry partners, with an optional inverse name and bidirectionality flag.
- **Inverse name** — the label for the relationship when traversed in the opposite direction; mandatory field.
- **Bi-dir (Bidirectionality)** — a flag indicating whether the relationship is bidirectional between source and destination partners.
- **Source partner type** — the registry partner category at the originating end of the relationship.
- **Destination partner type** — the registry partner category at the receiving end of the relationship.

## Cross-references

- Social Registry module
- Configure Registrant Tags user guide (referenced for the delete procedure)

## Notes for synthesis

The guide references a parent page (`../#relationships`) for the definition of Relationship values, but that content is not included here; the entity/concept synthesis pass should cross-reference the parent configurability page for a full field-value enumeration. The deletion procedure is intentionally omitted and delegated to another guide, so the delete workflow is not capturable from this source alone.
