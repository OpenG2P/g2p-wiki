---
title: "Computed Fields: Score Computation in Social Registry"
type: source
slug: source-gitbook-score-computation
sources: [gitbook/products/registry/registry/social-registry/features/score-computation.md]
related: []
tags: [social-registry, pmt, vbt, computed-fields, scoring]
created: 2026-05-01
updated: 2026-05-01
confidence: low
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/features/score-computation.md`, part of the Social Registry features section.

## Summary

This source describes a planned or existing feature in the Social Registry that supports computing proxy-means test (PMT), vulnerability-based targeting (VBT), and similar scores directly within the Social Registry module, rather than computing them in the Programme and Beneficiary Management System (PBMS) and writing results back to the registry. The source is a single-sentence stub and provides no implementation detail, configuration guidance, or status indication.

## Key claims

- The Social Registry supports computed fields such as PMT and VBT scores.
- Score computation is intended to happen inside the Social Registry itself, not in PBMS with a write-back.

## Terminology introduced

- **PMT (Proxy Means Test)** — a scoring methodology referenced as a computable field type within the Social Registry.
- **VBT (Vulnerability-Based Targeting)** — a second scoring methodology referenced alongside PMT as a computable field type.
- **Computed fields** — fields in the Social Registry whose values are derived by computation rather than direct data entry.

## Cross-references

- Social Registry (the module where computed fields live)
- PBMS (Programme and Beneficiary Management System) — named as the alternative location where scores were previously or could otherwise be computed
- Score computation / targeting scoring (conceptual topic spanning PMT, VBT, and similar methods)

## Notes for synthesis

The source is a one-sentence stub with no implementation detail, versioning, or status indicator. It is unclear whether this is a shipped feature, a roadmap item, or a design note. Entity and concept pages covering the Social Registry and eligibility/targeting concepts should treat this claim as low-confidence until a richer source corroborates it. The contrast with PBMS-side computation is architecturally significant but unexplained here — the rationale for moving computation into the registry is not given.
