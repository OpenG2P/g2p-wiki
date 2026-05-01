---
title: Developer Install of OpenG2P Package on Linux
type: source
slug: source-gitbook-developer-install-of-openg2p-package-on-linux
sources: [gitbook/products/registry/registry/social-registry/developer-zone/developer-install/developer-install-of-openg2p-package-on-linux.md]
related: []
tags: [developer, installation, linux, odoo, social-registry, setup]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/developer-install/developer-install-of-openg2p-package-on-linux.md`, describing how to install the OpenG2P Social Registry package on a Linux developer machine.

## Summary

This guide covers the end-to-end process of installing the OpenG2P package on a Linux laptop or desktop for development purposes. It provides parallel installation paths for two supported Odoo versions — 15.0 and 17.0 — covering system package updates, dependency installation, PostgreSQL setup, Wkhtmltopdf installation, Odoo source clone, Python virtual environment creation, and Odoo configuration. After the base Odoo install, a second phase covers cloning OpenG2P module repositories into a `custom-addons` directory, installing their Python dependencies, and referencing the Social Registry package manifest to identify which add-ons must be present. The guide targets developers who need a fully local OpenG2P environment without containerisation.

## Key claims

- The OpenG2P package runs on both Odoo 15.0 and Odoo 17.0; installation steps differ between the two versions.
- Prerequisites are: a Linux OS, Python 3, PostgreSQL, and GitHub access.
- Odoo must be installed from source by cloning the official GitHub repository (`https://github.com/odoo/odoo.git`) at the appropriate branch tag (`15.0` or `17.0`).
- Python 3.11 is the recommended Python version for creating the virtual environment in both Odoo versions.
- A dedicated system user `odoo` under `/opt/odoo` is recommended for security isolation.
- PostgreSQL is installed locally and a dedicated `odoo_user` database user is created with `createdb` privileges.
- Wkhtmltopdf version 0.12.5 (bionic amd64 build) is required for PDF report generation in both Odoo versions.
- OpenG2P modules are cloned individually from their respective GitHub repositories into `/opt/odoo/custom-addons/`.
- The canonical list of add-ons required for Social Registry is maintained at `https://github.com/OpenG2P/openg2p-packaging/blob/main/packaging/packages/social-registry/17.0-develop.txt`.
- Each OpenG2P module may carry its own `requirements.txt`; developers must run `pip3 install -r requirements.txt` per module directory.
- The `addons_path` key in `odoo.conf` must be updated to include the custom-addons directory path.

## Terminology introduced

- **custom-addons** — the directory under the Odoo installation root where OpenG2P and third-party Odoo modules are placed.
- **odoo.conf** — the Odoo configuration file (located at `debian/odoo.conf` in the source tree) that specifies `addons_path`, database credentials, and admin password.
- **OpenG2P package** — the collection of Odoo add-on modules that together constitute the OpenG2P Social Registry or PBMS product; the exact set is versioned in the packaging repository.

## Cross-references

- Social Registry (the product being installed)
- OpenG2P PBMS developer zone (linked as the source of repository URLs)
- Odoo 15.0 and Odoo 17.0 (upstream platform)
- openg2p-packaging repository (hosts the canonical Social Registry package manifest)
- PostgreSQL (external database dependency)
- Wkhtmltopdf (external PDF generation tool)

## Notes for synthesis

- The guide links to `gitbook/pbms/previous-generation/developer-zone/repositories/` for the list of OpenG2P module repository URLs, implying that module repository enumeration lives in the PBMS documentation section, not in the Social Registry section — synthesis of an entity page for Social Registry should pull repository lists from there.
- The packaging manifest URL (`17.0-develop.txt`) is version-specific; the guide does not provide an equivalent for Odoo 15.0, leaving the 15.0 add-on list undefined.
- No mention of Docker, Kubernetes, or any containerised workflow — this guide is strictly bare-metal/VM source install.
- The guide does not cover running tests, seeding demo data, or configuring identity integration (MOSIP), which would typically be needed for a functional developer environment beyond basic startup.
