---
title: 'License: OpenG2P Codebase Licensing'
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
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: high
source_hash: 5bb18f21a424a5a391b7bb0ceffdd29ed98c42fb52e138475a21857c0026c072
source_urls:
  - 'https://docs.openg2p.org/latest/license'
---
## Origin

GitBook documentation page at `gitbook/license.md` describing the licensing terms for the OpenG2P codebase.

## Summary

OpenG2P uses two licences depending on module origin: MPL 2.0 for all components developed specifically for OpenG2P, and LGPLv3 for Odoo-derived modules. MPL 2.0 applies file-level copyleft, meaning only modifications to MPL-licensed files must be shared under MPL; new files may be licensed differently. LGPLv3 applies to Odoo Community Edition modules and any code extending Odoo functionality, requiring that modifications to those specific libraries be redistributed under LGPLv3, but not requiring the entire project to be LGPLv3. The documentation itself is licensed under Creative Commons Attribution 4.0 International.

## Key claims

- All components developed specifically for OpenG2P are released under MPL 2.0.
- Odoo-derived modules use LGPLv3 because the Odoo Community Edition is licensed under LGPLv3.
- MPL 2.0's "file-level" copyleft requires sharing modifications to MPL-licensed files under MPL, but new files without MPL code can be licensed differently.
- LGPLv3 allows linking to LGPLv3 libraries without requiring the whole project to be open-sourced; only modifications to the LGPL-covered library itself must be published under LGPLv3.
- Odoo (Community Edition) modules can be used in OpenG2P without licensing the whole project under LGPLv3; however, distributing modified versions of those modules requires providing source code for changes under LGPLv3 (Section 4.d.0 of the licence).
- Original Odoo code and IIIT-B's extensions are stored in separate repositories governed by Odoo and IIIT-B respectively.
- The documentation is licensed under Creative Commons Attribution 4.0 International.
- All trademarks remain the property of their respective holders.

## Terminology introduced

- **MPL 2.0** — Mozilla Public License Version 2.0; governs OpenG2P-native components; file-level copyleft.
- **LGPLv3** — GNU Lesser General Public License v3; governs Odoo-derived modules; library-level copyleft.
- **File-level copyleft** — MPL's model where only the modified file must be shared under MPL, not the entire project.
- **Odoo Platform (Community Edition)** — the open-source ERP platform whose modules form the basis of certain OpenG2P components and carry LGPLv3.

## Cross-references

- Odoo Platform (Community Edition) — upstream dependency for LGPLv3-licensed modules
- IIIT-B — maintains Odoo extensions in separate repositories

## Notes for synthesis

- Each repository may carry a different licence (MPL 2.0 or LGPLv3); the synthesis pass should not assume one licence for all OpenG2P repos.
- The source does not enumerate which specific repositories use MPL 2.0 vs LGPLv3; that detail must be read per-repo.
