---
title: "Configure Registrant Tags (Social Registry)"
type: source
slug: source-gitbook-configure-registrant-tags
sources: [gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-registrant-tags.md]
related: []
tags: [social-registry, configuration, registrant-tags, user-guide]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook user-guide page at `gitbook/products/registry/registry/social-registry/features/configurability/user-guide/configure-registrant-tags.md`, part of the Social Registry configurability section.

## Summary

This page provides step-by-step instructions for creating and deleting registrant tags in the Social Registry module. Tags are configured via the Configuration menu in the Social Registry UI. The procedure requires a user with Registrar and Administrator roles. Creating a tag involves clicking New, entering a label, and saving; deletion is performed by selecting one or more tags and using the Actions > Delete flow, which presents a confirmation dialog before removal.

## Key claims

- Registrant tags are configured under Configuration > Registrant Tags in the Social Registry UI.
- The user must hold both Registrar and Administrator roles to access this configuration.
- The Social Registry demo/explore environment is accessible at `socialregistry.explore.openg2p.org`.
- New tags are created by clicking New, entering a tag name in the Tags field, and clicking Save.
- Multiple tags can be created by repeating the New/Save sequence.
- Tags are deleted by selecting them (which enables the Actions button), choosing Delete from the Actions dropdown, and confirming in the "Bye-bye, record!" dialog.
- The Actions button also shows the count of selected tags pending deletion.

## Terminology introduced

- **Registrant Tags** — labels that can be assigned to registrants within the Social Registry module; configured at system level before use.

## Cross-references

- Social Registry module (OpenG2P product)
- Social Registry configurability feature set

## Notes for synthesis

The source is a narrow procedural guide with no architectural or data-model detail. It does not describe how registrant tags are subsequently used (e.g., for filtering, eligibility, or reporting). The cross-reference anchor `[Registrant Tags](../#registrant-tags)` implies a parent page with a conceptual definition of registrant tags that would provide richer context for synthesis.
