---
title: Activity Register UI Configuration (Proposal)
type: source
slug: >-
  source-gitbook-products-registry-registry-design-activity-register-ui-configuration
sources:
  - >-
    gitbook/products/registry/registry/design/activity-register-ui-configuration.md
related: []
tags:
  - registry
  - activity-register
  - ui-configuration
  - proposal
  - openagristack
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 317f92039b000e5c8a8570534d92179141bc755c982134ec425a00d2ccd9d9c4
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/design/activity-register-ui-configuration
---
## Origin

GitBook page at `products/registry/registry/design/activity-register-ui-configuration.md` in the OpenG2P documentation repository.

## Summary

This page is a design proposal — status "proposed, not built" — for making the activity register staff portal UI configurable per implementation. Currently the activity register UI is generic platform code with tabs and form widgets hard-coded; only a subset of list columns and context/summary fields is driven by `ui_hints` in the activity configuration JSON. The proposal extends `ui_hints` to cover tab visibility and labels, list columns for activities/contexts/summaries, context and summary page layout, and form widgets drawn from the platform's existing widget library. No full page builder is planned; the model (activities, contexts, aggregates, indicators) is considered stable across all activity registers, so only the presentation layer varies. The planned delivery vehicle is OpenAgriStack 1.1.0, in four work items ordered by effort and risk.

## Key claims

- The activity register staff UI is generic platform code (`ui/staff-ui/src/app/[locale]/activity/…`, `features/activity/…`), identical for every activity register.
- The record form is generated from each activity type's JSON Schema via `SchemaForm` and does not use the platform's widget library, even though the library already has geography hierarchy and multi-calendar date picker widgets.
- Tabs are fixed in code (`app/[locale]/activity/[type]/page.tsx`): Activities, Contexts (or "Current state" when a projection exists), Work list, Summaries, Indicators, Record, Settings.
- `ui_hints` in the activity configuration file (`meta_data/activity-config/<Register>.json`) already supports partial configuration: `context_columns`, `context_default_columns`, `summary_fields`, `batch_carry_fields`, and search placeholders.
- The proposal explicitly rules out a full page builder; only what genuinely varies between implementations should be configurable.
- Planned work items in order: (1) tab visibility and labels — small effort, low risk; (2) list columns for activities, contexts, summaries — small-to-medium, low risk; (3) context and summary page layout — medium, low risk; (4) form widgets from the platform widget library per field via schema hint `x-widget` — larger, medium risk.
- Existing registries (e.g. the Crop Sown Registry) must continue working unchanged when no new settings are provided.
- Delivery is targeted at OpenAgriStack 1.1.0.

## Terminology introduced

- **Activity register** — a register whose records are events (activities) rather than entities; has contexts (current state per subject), summaries, and indicators.
- **`ui_hints`** — the configuration block inside an activity configuration JSON file that controls presentation choices for the staff portal.
- **`SchemaForm`** — the current record form renderer, driven by the activity type's JSON Schema; distinct from the platform's widget library.
- **`x-widget`** — proposed JSON Schema extension hint to select a platform widget library component for a specific field.
- **OpenAgriStack 1.1.0** — the OpenG2P release milestone targeting this proposal.

## Cross-references

- Activity Register (feature page and design page under registry)
- Registry platform widget library
- Crop Sown Registry (cited as an existing registry to remain backward-compatible)
- OpenAgriStack roadmap

## Notes for synthesis

This is an explicitly unbuilt proposal; any entity page for the registry or activity register should distinguish between current behaviour (partly-configurable via `ui_hints`, hard-coded tabs, `SchemaForm`-based record form) and the proposed state. The source does not describe the internal structure of `ui_hints` comprehensively — only the fields that already exist are listed; the proposed extensions are described at a functional level without specifying exact JSON keys. The delivery milestone (OpenAgriStack 1.1.0) has no date attached in this source.
