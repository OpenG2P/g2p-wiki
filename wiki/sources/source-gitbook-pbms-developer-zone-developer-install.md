---
title: PBMS Developer Install Guide
type: source
slug: source-gitbook-pbms-developer-zone-developer-install
sources:
  - gitbook/pbms/developer-zone/developer-install.md
related: []
tags:
  - pbms
  - developer
  - installation
  - odoo
  - local-setup
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 1328de46817afe246aa0f9a463b47cddaeea2499802dee8fd99f67f19617374c
source_urls:
  - 'https://docs.openg2p.org/products/pbms/developer-zone/developer-install'
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/developer-install.md` — part of the OpenG2P PBMS Developer Zone documentation.

## Summary

This guide describes how to install the OpenG2P PBMS stack on a local Linux machine for development purposes. It covers two Odoo versions (15.0 and 17.0) and walks through the full sequence: system dependency installation, PostgreSQL setup, Wkhtmltopdf installation, Odoo source clone and virtualenv setup, configuration file editing, and finally the OpenG2P-specific custom addons installation. The PBMS stack has two runtime components — the Odoo application itself and a Background Tasks subsystem (Celery beat and worker processes) — each with separate Python dependency manifests pinned in the `openg2p-pbms-docker` repository at branch `3.0`.

## Key claims

- The guide targets Linux systems only; no macOS or Windows path is provided.
- Supported Odoo versions are 15.0 and 17.0; Python 3.11 virtual environments are used for both.
- PostgreSQL is a required dependency; the guide creates a dedicated `odoo_user` database user.
- Wkhtmltopdf 0.12.5 (bionic amd64 build) is required for PDF report generation via Odoo's Qweb engine.
- OpenG2P PBMS modules are installed as custom addons by cloning repos into a `custom-addons` directory and adding that path to `addons_path` in `odoo.conf`.
- The full PBMS Odoo addon dependency list is maintained at `https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt`.
- PBMS Background Tasks (staff-portal-api, Celery beat, Celery worker) have separate dependency manifests, also in the `openg2p-pbms-docker` repo under `openg2p-pbms-bg-tasks/`.
- Odoo 17.0 additionally requires `node-less` and `less-plugin-clean-css` npm packages; Odoo 15.0 does not explicitly call these out.

## Terminology introduced

- **PBMS** — Programme and Beneficiary Management System; the OpenG2P module suite running on top of Odoo.
- **Background Tasks** — the Celery-based async processing component of PBMS, distinct from the Odoo web process.
- **custom-addons** — the directory convention for placing OpenG2P and third-party Odoo modules alongside the core Odoo source tree.
- **addons_path** — Odoo configuration parameter that lists directories from which modules are loaded.

## Cross-references

- OpenG2P PBMS modules repository list (referenced via `repositories.md` in the same developer zone)
- `openg2p-pbms-docker` repository (branch `3.0`) — holds pinned package lists for Odoo and Background Tasks components
- Odoo 15.0 source installation docs (odoo.com)
- Odoo 17.0 source installation docs (odoo.com)

## Notes for synthesis

- The guide links to a `repositories.md` page in the same developer zone for the list of PBMS module repos to clone; that page should be ingested to capture the canonical module list.
- The dependency manifests in `openg2p-pbms-docker` are version-pinned at branch `3.0`; it is unclear whether a `main` or later branch exists with updated lists.
- No Docker or Kubernetes path is described here — this is strictly a source-install guide. A separate deployment guide likely exists for production or containerised setups.
- The guide does not mention how to run or configure the Celery workers beyond listing the dependency files; a separate background tasks setup document may exist.

## Links in the source

- [https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt)
- [https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/staff-portal-api.txt](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/staff-portal-api.txt)
- [https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-beat.txt](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-beat.txt)
- [https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-worker.txt](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-worker.txt)
