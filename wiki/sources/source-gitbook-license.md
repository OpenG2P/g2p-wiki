---
title: OpenG2P License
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
  - legal
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 85a795e0df33ff5d0d5d022b85b25a585406e053c4fdc30688105ef4432d0218
source_urls:
  - 'https://docs.openg2p.org/resources/license'
---
## Origin

GitBook documentation page at `gitbook/license.md` in the OpenG2P documentation repository.

## Summary

OpenG2P uses a dual-licence model: MPL 2.0 for modules developed specifically for the OpenG2P platform, and LGPLv3 for modules derived from or extending the Odoo Platform (Community Edition). The two licences are compatible and have been chosen to balance open collaboration with flexibility for integration of third-party components. Documentation is separately licensed under Creative Commons Attribution 4.0 International.

## Key claims

- OpenG2P modules fall under one of two licences: MPL 2.0 or LGPLv3; the applicable licence is stated per repository.
- All components developed specifically for OpenG2P are released under MPL 2.0.
- MPL 2.0 applies file-level copyleft: modifications to MPL-licensed files must be shared under MPL, but new files without MPL code may be licensed differently.
- LGPLv3 applies to Odoo-derived modules; modifications to those LGPLv3-covered modules must be redistributed under LGPLv3 (per Section 4.d.0 of the licence).
- LGPLv3 does not require the entire project to be open-sourced when linking to LGPLv3 libraries; only modifications to the LGPL-covered library itself must be released under LGPLv3.
- Original Odoo code and IIIT-B extensions are stored in separate repositories governed by Odoo and IIIT-B respectively.
- OpenG2P documentation is licensed under Creative Commons Attribution 4.0 International.
- All trademarks remain the property of their respective holders.

## Terminology introduced

- **MPL 2.0** — Mozilla Public License Version 2.0; applies to standalone OpenG2P-developed modules; uses file-level copyleft.
- **LGPLv3** — GNU Lesser General Public License version 3; applies to Odoo-derived modules within OpenG2P; allows linking without full project open-sourcing.
- **File-level copyleft** — the MPL 2.0 mechanism whereby only modified MPL-licensed files must remain under MPL; new files can be under a different licence.

## Cross-references

- Odoo Platform (Community Edition)
- IIIT-B (International Institute of Information Technology Bangalore)
- OpenG2P repositories on GitHub (`github.com/OpenG2P`)

## Notes for synthesis

- The page does not enumerate which specific repositories use MPL 2.0 versus LGPLv3; readers must check individual repos. An entity synthesis pass could usefully note the licence per module/repo when that information is available.
- The relationship between IIIT-B and OpenG2P is mentioned only incidentally here (IIIT-B manages certain extension repositories); no further detail is provided in this source.
