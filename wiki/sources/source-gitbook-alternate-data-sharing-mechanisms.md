---
title: "Alternate Data Sharing Mechanisms (Social Registry Design Note)"
type: source
slug: source-gitbook-alternate-data-sharing-mechanisms
sources:
  - gitbook/products/registry/registry/social-registry/developer-zone/design-notes/alternate-data-sharing-mechanisms.md
related: []
tags:
  - social-registry
  - data-sharing
  - kafka
  - design-notes
  - developer-zone
created: 2026-05-01
updated: 2026-05-01
confidence: needs-review
---

## Origin

GitBook design note at `gitbook/products/registry/registry/social-registry/developer-zone/design-notes/alternate-data-sharing-mechanisms.md`, filed under the Social Registry developer zone.

## Summary

This design note discusses limitations of Kafka as a cross-network data-sharing mechanism for the Social Registry and signals that OpenG2P is evaluating alternative approaches. Kafka is identified as suitable for intra-network or intra-data-center sharing but problematic across the public internet due to non-standard port usage and TCP-drop-triggered partition recreation. The note specifically flags the use case of sharing registry data for printing social ID cards as a motivating scenario for finding an alternative. The document is brief and contains an unresolved placeholder ("explain") indicating it is incomplete.

## Key claims

- Social Registry already supports data sharing via documented mechanisms; this note concerns additional mechanisms under consideration for large-volume, cross-network scenarios.
- Kafka recreates partitions when a TCP connection drops (mechanism not elaborated — placeholder "explain" present in source).
- Kafka does not operate on standard ports (80, 443), making it difficult to traverse firewalls between systems on the public internet.
- Kafka is considered a good fit for intra-network or intra-data-center data sharing, but not for cross-data-center sharing.
- OpenG2P is actively considering an alternative system for sharing registry data specifically to support printing of social ID cards.

## Terminology introduced

- **Data Sharing mechanisms** — OpenG2P Social Registry feature category covering how registry data is exported or streamed to external consumers; referenced via a link to a dedicated features/data-share section.

## Cross-references

- Social Registry (the module this design note belongs to)
- Social Registry Data Share feature (`features/data-share/`)
- Kafka (external messaging system, evaluated and deprioritised for cross-network use)

## Notes for synthesis

- The source is explicitly marked as a "Discussion" (frontmatter `description: Discussion`) and contains a parenthetical placeholder `(explain)` next to the Kafka partition-recreation claim — the document is incomplete and should not be treated as a finalised design decision.
- No concrete alternative mechanism is named; the note only says one is "being considered." Entity and concept pages should not assert a chosen replacement until a more complete source is available.
- The social ID card printing use case is introduced without elaboration — synthesis passes should watch for other sources that describe this use case in more detail before building concept or entity pages around it.
