---
title: OpenG2P License Overview
type: source
slug: source-gitbook-license
sources:
  - gitbook/license.md
related: []
tags:
  - license
  - open-source
  - mpl
  - lgpl
  - odoo
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5bb18f21a424a5a391b7bb0ceffdd29ed98c42fb52e138475a21857c0026c072
---
## Origin

GitBook documentation page at `gitbook/license.md`, part of the OpenG2P documentation repository.

## Summary

OpenG2P modules are licensed under one of two open-source licences: Mozilla Public License 2.0 (MPL 2.0) for components developed specifically for OpenG2P, and GNU Lesser General Public License v3 (LGPLv3) for Odoo-derived modules. MPL 2.0 applies file-level copyleft, requiring modifications to MPL files to be shared under MPL while allowing new files to carry different licences. LGPLv3 governs Odoo Community Edition extensions, requiring that modifications to LGPL-covered code be redistributed under LGPLv3 but permitting linking without tainting the whole project. The documentation itself is licensed under Creative Commons Attribution 4.0 International.

## Key claims

- All components developed specifically for OpenG2P are released under MPL 2.0.
- Modules derived from the Odoo Platform (Community Edition) are licensed under LGPLv3.
- MPL 2.0 uses file-level copyleft: modified MPL files must remain MPL, but new files may use a different licence.
- LGPLv3 allows linking to LGPL libraries without open-sourcing the entire application, but distributed modifications to the library itself must be provided under LGPLv3 (per Section 4.d.0).
- MPL 2.0 and LGPLv3 are compatible with each other.
- Original Odoo code and IIIT-B's Odoo extensions are stored in separate repositories governed by Odoo and IIIT-B respectively.
- All trademarks remain property of their respective holders.
- The documentation is licensed under Creative Commons Attribution 4.0 International.

## Terminology introduced

- **MPL 2.0** — Mozilla Public License Version 2.0; file-level copyleft licence used for core OpenG2P components.
- **LGPLv3** — GNU Lesser General Public License v3; used for Odoo-derived modules within OpenG2P.
- **File-level copyleft** — MPL's mechanism whereby only modified MPL-licensed files must remain under MPL, not the whole project.

## Cross-references

- Odoo Platform (Community Edition) — the upstream platform whose modules are incorporated under LGPLv3.
- IIIT-B — International Institute of Information Technology Bangalore, which maintains Odoo extensions used by OpenG2P.

## Notes for synthesis

None. The source is clear and internally consistent.
