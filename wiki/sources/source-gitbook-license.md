---
title: 'Source: OpenG2P License'
type: source
slug: source-gitbook-license
sources:
  - gitbook/license.md
related: []
tags:
  - license
  - legal
  - open-source
  - mpl
  - lgpl
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5bb18f21a424a5a391b7bb0ceffdd29ed98c42fb52e138475a21857c0026c072
source_urls:
  - https://docs.openg2p.org/resources/license
---
## Origin

GitBook documentation page at `gitbook/license.md` describing the licensing framework for the OpenG2P codebase.

## Summary

OpenG2P uses two open-source licences across its codebase: MPL 2.0 for components developed specifically for OpenG2P, and LGPLv3 for modules derived from or extending the Odoo Platform (Community Edition). MPL 2.0 applies file-level copyleft, meaning only modifications to MPL-licensed files must stay under MPL, while new files can be licensed differently. LGPLv3 allows linking to LGPL-covered libraries without requiring the full application to be open-sourced, but any modifications to the LGPL library itself must be redistributed under LGPLv3. Original Odoo code and IIIT-B extensions are governed by their respective organisations. Documentation is licensed under Creative Commons Attribution 4.0 International.

## Key claims

- All components developed specifically for OpenG2P are released under MPL 2.0.
- Odoo-derived modules within OpenG2P are licensed under LGPLv3.
- MPL 2.0 uses file-level copyleft: modifications to MPL files must stay MPL, but new files can carry a different licence.
- LGPLv3 does not require the entire project to adopt LGPLv3, but redistributed modifications to LGPL-covered library code must be provided under LGPLv3 (per Section 4.d.0).
- Odoo Community Edition code and IIIT-B extensions are stored in separate repositories managed by Odoo and IIIT-B respectively.
- OpenG2P documentation is licensed under Creative Commons Attribution 4.0 International.
- All trademarks remain the property of their respective holders.

## Terminology introduced

- **MPL 2.0** — Mozilla Public License Version 2.0; governs OpenG2P-specific components; file-level copyleft.
- **LGPLv3** — GNU Lesser General Public License v3; governs Odoo-derived modules; library-level copyleft that permits linking without infecting the whole project.
- **File-level copyleft** — MPL 2.0 mechanism whereby only modified MPL files must remain under MPL; new files are not constrained.

## Cross-references

- Odoo Platform (Community Edition) — source of LGPLv3-licensed modules used in OpenG2P.
- IIIT-B — maintains extensions to Odoo code used within OpenG2P, governed separately.
- OpenG2P GitHub organisation (`github.com/OpenG2P`) — canonical location for per-repository licence files.

## Notes for synthesis

- Licence applicability is per-repository; no central registry of which repos are MPL vs LGPLv3 is provided in this source. Entity pages should note their specific licence where it is load-bearing.
- The MPL/LGPLv3 compatibility claim is asserted but not legally elaborated; synthesis passes should not expand on this beyond what the source states.
