---
title: 'Source: OpenG2P Versioning Conventions (GitBook)'
type: source
slug: source-gitbook-releases-versioning
sources:
  - gitbook/releases/versioning.md
related: []
tags:
  - versioning
  - releases
  - helm
  - docker
  - odoo
  - git
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 78ef99edb0e099d5ac3e23206133339e5bc07d5b250d1a16419d75f9109d4e09
source_urls:
  - 'https://docs.openg2p.org/latest/releases/versioning'
---
## Origin

GitBook page at `gitbook/releases/versioning.md`, part of the OpenG2P releases documentation section.

## Summary

OpenG2P follows Semantic Versioning 2.0 for most artifacts (Helm charts, Docker images, non-Odoo modules), with Odoo modules using Odoo Versioning instead. Git repositories use a `develop`/`main`/`master` running branch model; release branches (e.g., `1.2`) are created for stable versions and restricted to bug fixes, with Git tags (`v1.2.4`) marking specific frozen points. A "frozen" version is one where all constituent components are pinned to exact versions — no moving references like `-develop` or `-alpha` suffixes. Odoo repositories prefix the Odoo major version on branch names (e.g., `17.0-1.2`) but not on Git tags. Sub-module versioning (Odoo modules and FastAPI modules within repos) is explicitly not maintained due to high maintenance cost; tracing exact code requires the repository tag.

## Key claims

- Helm charts, Docker images, and non-Odoo modules follow Semantic Versioning 2.0.
- Odoo modules follow Odoo Versioning (not SemVer).
- Release branches follow the pattern `1.2`; Git tags always carry a `v` prefix (e.g., `v1.2.4`).
- For Odoo repos, branches are prefixed with the Odoo version (e.g., `17.0-develop`, `17.0-1.2`); Git tags are not prefixed.
- A version is "frozen" if and only if it is a 3-digit version with no suffix (e.g., `v1.2.0`, Docker `1.2.0`, Helm `1.2.3`).
- Versions with fewer digits or with suffixes (e.g., `1.2`, `1.2-develop`, `0.0.0-develop`) are moving/non-frozen.
- Sub-module versions within a repository (Odoo and FastAPI modules) are not maintained; exact code should be traced via the repository tag, not the sub-module version.

## Terminology introduced

- **Frozen version** — a version where all components and source code are pinned to exact, non-moving references; reproducible exactly. Indicated by a 3-digit version with no suffix.
- **Moving version** — a version that may reference changing content (e.g., `develop` branch, `-alpha` suffix, or fewer than 3 digits).
- **Odoo Versioning** — versioning scheme for Odoo modules as defined by `setuptools-odoo`, where the Odoo major version is embedded in the module version string (e.g., `17.0.1.2.0`).

## Cross-references

- Helm Charts versioning detail page (referenced as `helm-charts.md#helm-chart-versions`)
- Odoo repositories and modules
- FastAPI modules within OpenG2P repositories

## Notes for synthesis

- The document explicitly notes a known exception: sub-module versioning is not maintained. This is a deliberate trade-off, not an oversight, and is worth surfacing in any entity or concept page covering release management.
- The frozen/moving version distinction is a load-bearing operational concept — operators need to know whether a given version string guarantees reproducibility.
