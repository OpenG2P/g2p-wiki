---
title: Versioning Conventions
type: source
slug: source-gitbook-releases-versioning
sources:
  - gitbook/releases/versioning.md
related: []
tags:
  - versioning
  - releases
  - helm-charts
  - docker
  - odoo
  - git
  - semantic-versioning
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 78ef99edb0e099d5ac3e23206133339e5bc07d5b250d1a16419d75f9109d4e09
source_urls:
  - 'https://docs.openg2p.org/latest/releases/versioning'
---
## Origin

GitBook page at `gitbook/releases/versioning.md`, describing the version and branch conventions followed across OpenG2P artifacts.

## Summary

OpenG2P generally follows Semantic Versioning 2.0 for most artifacts, with Odoo modules following Odoo Versioning instead. Git repositories use a running `develop`/`main`/`master` branch for active development, and release branches (e.g., `1.2`) for controlled, bug-fix-only releases. A version is considered "frozen" when all components and source code inside the artifact are pinned to exact versions — no moving references like `-develop`. Frozen versions are identifiable by a 3-digit version number with no additional suffixes. Odoo repositories prefix the Odoo version on branch names (e.g., `17.0-1.2`) but not on Git tags.

## Key claims

- Helm charts, Dockers, and non-Odoo modules follow Semantic Versioning 2.0; Odoo modules follow Odoo Versioning.
- Git tags must use a 3-digit version with a `v` prefix (e.g., `v1.2.4`); branches do not carry the `v` prefix.
- Release branches (e.g., `1.2`) are restricted to bug fixes only; new development continues on `develop`/`main`/`master`.
- For Odoo repositories, branch names are prefixed with the Odoo version (e.g., `17.0-develop`, `17.0-1.2`), but Git tags are not (still `v1.2.5`).
- A version is "frozen" if it is a 3-digit number with no suffixes (e.g., `-develop`, `-alpha`); any suffix or fewer than 3 digits means the version may have moving parts.
- Sub-module versions (Odoo modules within Odoo repos; FastAPI modules in other repos) are not actively maintained — the repository tag is the authoritative reference for exact code.
- A frozen version artifact can be exactly recreated because all lower-level dependencies are pinned.

## Terminology introduced

- **Frozen version** — a versioned artifact where all components and source code are pinned; no moving references; identifiable by a 3-digit version number with no suffixes.
- **Tagged / pegged** — synonyms for "frozen" in this context.
- **Moving version** — a version that may reference changing content, e.g., a branch like `1.2` or a Docker tag like `1.2-develop`.
- **Odoo Versioning** — the versioning scheme for Odoo modules, where the Odoo major version is prefixed (e.g., `17.0.1.2.0`).

## Cross-references

- Helm chart versioning details (referenced as `helm-charts.md#helm-chart-versions`)
- Semantic Versioning 2.0 (external standard at semver.org)
- Odoo Versioning (external standard via setuptools-odoo)

## Notes for synthesis

- The sub-module versioning exception is significant: Odoo modules and FastAPI modules inside repositories may show a version number that does not reflect the exact code state; only the repository-level Git tag is reliable for tracing exact code.
- The document references `helm-charts.md` for additional detail on Helm chart versions — that page should be ingested and cross-linked.
- No ambiguities or contradictions detected in this source.
