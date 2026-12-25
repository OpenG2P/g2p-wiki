---
title: PBMS Developer Install Guide
type: source
slug: source-gitbook-pbms-developer-zone-developer-install
sources:
  - gitbook/pbms/developer-zone/developer-install.md
related:
  - entity-pbms
tags:
  - pbms
  - developer
  - install
  - odoo
  - local-setup
created: 2026-07-07T00:00:00.000Z
updated: 2026-07-07T00:00:00.000Z
confidence: high
source_hash: 038f50400dfca7015047fc13dd7bc32bedabd479b05b2b22069d11a7ed493831
source_urls:
  - https://docs.openg2p.org/products/pbms/developer-zone/developer-install
---
## Origin

GitBook page at `gitbook/pbms/developer-zone/developer-install.md` — the developer installation guide for running OpenG2P PBMS locally on a Linux system.

## Summary

This guide covers the end-to-end steps for installing OpenG2P PBMS on a Linux laptop or desktop for development purposes. It supports both Odoo 15.0 and Odoo 17.0 as the underlying platform, with parallel installation tracks for each version. The setup involves installing system dependencies, PostgreSQL, Wkhtmltopdf, and Odoo itself from source, followed by cloning OpenG2P PBMS custom add-on modules into a `custom-addons` directory. PBMS has two runtime components — the Odoo web application and background tasks (Celery-based API, beat scheduler, and worker) — each with their own Python package requirements pinned in the `openg2p-pbms-docker` repository.

## Key claims

- PBMS can be run entirely on a local Linux machine, including both the Odoo frontend and background task workers.
- Supported Odoo versions are 15.0 and Odoo 17.0; both require Python 3.11 virtual environments.
- PostgreSQL is the required database; a dedicated `odoo_user` database user is created during setup.
- Wkhtmltopdf is required for PDF report generation from Qweb templates.
- OpenG2P PBMS modules are cloned from GitHub into a `custom-addons` directory and the path is added to `odoo.conf` under `addons_path`.
- The PBMS Odoo component's required package list is pinned at `openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt`.
- Background tasks require three separate package lists: [`bg-task-api.txt`](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-api.txt), [`bg-task-celery-beat.txt`](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-beat.txt), and [`bg-task-celery-worker.txt`](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/bg-task-celery-worker.txt), all under `openg2p-pbms-docker/blob/3.0/openg2p-pbms-bg-tasks/`.
- The Odoo server is started directly via `./odoo-bin -c debian/odoo.conf`.

## Terminology introduced

- **PBMS** — Programme and Beneficiary Management System; the OpenG2P module suite running on top of Odoo.
- **custom-addons** — the directory convention for placing OpenG2P and third-party Odoo modules outside the core Odoo tree.
- **Background Tasks** — the Celery-based async processing layer of PBMS, distinct from the Odoo web process; comprises an API server, a beat scheduler, and one or more workers.
- **bg-task-api / bg-task-celery-beat / bg-task-celery-worker** — the three background task process types in PBMS, each with separate Python dependency lists.

## Cross-references

- OpenG2P PBMS modules repository list (referenced as `repositories.md` in the same developer zone)
- `openg2p-pbms-docker` repository on GitHub (branch `3.0`) — canonical source for pinned package lists for both Odoo and background task components
- Odoo 15.0 and Odoo 17.0 upstream source installation documentation

## Notes for synthesis

- The guide links to `repositories.md` for the full list of PBMS module repos to clone but does not enumerate them here; entity synthesis should cross-reference that page.
- No mention of how background tasks are started (e.g., Celery CLI commands) — the guide covers package installation only, not process startup for the background layer.
- Python 3.11 is specified for the virtual environment even though the guide lists `python3` generically in dependency install steps; this version pin is worth noting for the entity page.
- The guide is Linux-only; no macOS or Windows path is documented.

## Links in the source

- [https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt](https://github.com/OpenG2P/openg2p-pbms-docker/blob/3.0/openg2p-pbms-odoo/3.0.0.txt)
