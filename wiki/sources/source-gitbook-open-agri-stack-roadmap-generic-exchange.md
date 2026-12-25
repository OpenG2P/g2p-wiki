---
title: Generic Exchange (OpenAgriStack Roadmap)
type: source
slug: source-gitbook-open-agri-stack-roadmap-generic-exchange
sources:
  - gitbook/open-agri-stack/roadmap/generic-exchange.md
related: []
tags:
  - open-agri-stack
  - exchange
  - roadmap
  - composite
  - consent-management
  - partner-management
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 76247b8b47c6156f5ea66f457c7a46cb156e658b3161015f720e632c65ac1ca1
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/roadmap/generic-exchange
---
## Origin

GitBook page at `gitbook/open-agri-stack/roadmap/generic-exchange.md`, part of the OpenAgriStack roadmap section describing the planned Generic Exchange feature targeting release 1.3.0.

## Summary

This document describes a roadmap decision (decided, not built) to generalise the OpenAgriStack Exchange layer — comprising the Composite, Partner Management, and Consent Manager — by stripping all Agri-specific naming from code, charts, and environment variables so the same layer can serve any domain stack (Health, Agriculture, etc.). The core architectural shift is that a "stack" becomes a set of content packs (Exchange pack, Catalogue pack, Reference registry configurations) layered on top of a generic Exchange engine, rather than a code fork. Standards are assigned to registries rather than use cases, and connectors translate between the Exchange engine and each registry's protocol. Use case authoring is redesigned to be an administrator task requiring no knowledge of envelopes or JSONPath.

## Key claims

- The Composite, PM, and CM currently carry Agri-specific names (`agri_composite`, `AGRI_COMPOSITE_*`, `agriStackExchange`, `agri-stack-exchange-cm`, `PARTNER_AGRI_COMPOSITE`) throughout code, charts, and Rancher forms; a coordinated rename is required.
- The rename is a breaking change affecting environment variables, values keys, the consent token's issuer/audience, and partner IDs — requiring a single coordinated release of Composite, CM, PM, and Commons Services.
- A stack is delivered as content (packs), not as a chart; there is no stack umbrella chart.
- Three pack types are defined: Exchange pack (loaded by the Composite chart), Catalogue pack (loaded by Master Data), and Reference registry configurations (loaded by individual registry installs). URLs remain chart values.
- Standards belong to registries, not use cases; each registry declares its standard once in the Exchange pack (e.g. `standard: dci-sync-search@1`).
- Connectors handle one standard each and are responsible for envelope construction, signing, response parsing, consent token placement, pagination, and distinguishing denied from failed responses.
- Four levels of standard deviation are defined: connector options (small deviations, no Exchange code), derived profiles (overrides on a base standard), generic HTTP/JSON profiles (full declaration for proprietary REST/JSON), and connector plugins (compiled code for what declarations cannot express).
- The connector interface is published; custom connectors are packaged as Python packages built `FROM` the Composite API image.
- Use cases are administrator-authored: they declare registries and scopes, subject ID types and parameters, plain criteria mappings, and output fields — with no envelope or JSONPath required for the common case.
- The existing `agri-stack` repository is retained as a content-only home for packs, reference registry configurations, examples, and demo/test scripts; the Exchange engine moves to a renamed repository.

## Terminology introduced

- **Exchange** — the generic layer comprising the Composite, Partner Management, and Consent Manager, stripped of Agri-specific naming.
- **Exchange pack** — a content artefact (ConfigMap from a folder, or OCI/image artifact) loaded by the Composite chart; contains registry entries, connector profiles, and use cases for a given stack.
- **Catalogue pack** — content loaded by Master Data (the country pack); contains catalogue and scope codes for a given stack.
- **Reference registry configurations** — content loaded by individual registry installs; provides field definitions and sample data (Farmer Registry and Crop Sown Registry for OAS).
- **Connector** — a module that translates between the Exchange engine and a specific wire protocol/standard (DCI is the first; others addable without stack coupling).
- **Derived profile** — a named profile that extends an existing connector standard with overrides (e.g. `et-dci@1 extends dci@1`).
- **Generic HTTP/JSON profile** — a full declarative description of a proprietary REST/JSON standard, written once by a system integrator in the Exchange pack.
- **Connector plugin** — a compiled Python package implementing the connector interface for cases a declaration cannot handle (custom crypto, SOAP, async callbacks, etc.).
- **Connector options** — per-registry settings in the Exchange pack for small deviations from a standard (version, envelope fields, consent placement, signing algorithm).

## Cross-references

- OpenAgriStack (OAS) — the first stack built on the Exchange; `agri-stack` repository is its content home.
- Composite — the core Exchange engine component (currently named `agri_composite`).
- Partner Management (PM) — Exchange component requiring rename.
- Consent Manager (CM) — Exchange component requiring rename; CM roles `exchange` / `department` keep their names.
- Commons Services — Exchange component involved in the coordinated rename release.
- DCI sync-search standard — the first connector implemented (`core/dci.py`).
- Master Data — loads the Catalogue pack (country pack).
- Farmer Registry and Crop Sown Registry — OAS reference registries, not prescriptive.

## Notes for synthesis

- Status is explicitly "decided, not built" as of OpenAgriStack 1.3.0 roadmap; any entity page for the Exchange or Composite should reflect this as a planned state, not current production behaviour.
- Five open questions are listed in the source: (1) the Exchange repository's new name, (2) criteria language scope (now vs. later), (3) console editing of use cases seeded from the pack, (4) Exchange pack delivery format (ConfigMap vs. OCI/image), (5) whether a department may list its own scope policy in install values. These are unresolved design decisions and belong in the research queue if synthesis needs to track them.
- The claim that "stacks are content, not code" is architecturally significant and cross-cuts entity pages for the Composite, CM, and PM — worth surfacing in a concept page about stack extensibility.
- The four-level connector deviation table is a precise, citable design decision that should be preserved in any entity page for the Exchange/Composite.
