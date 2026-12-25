---
title: Versioning Policy
type: source
slug: source-gitbook-releases-versioning-policy
sources:
  - gitbook/releases/versioning-policy.md
related: []
tags:
  - releases
  - versioning
  - semver
  - ci-cd
  - helm
  - docker
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: e7f458eafb7c6cdb23a7faec66c278ba1a62cc3bedf31160759b493b24bff94c
source_urls:
  - https://docs.openg2p.org/operations/deployment/versioning-policy
---
## Origin

GitBook page at `gitbook/releases/versioning-policy.md` — the authoritative OpenG2P versioning policy covering all repositories, products, and artefacts.

## Summary

OpenG2P follows Semantic Versioning 2.0 (`MAJOR.MINOR.PATCH`) across all repositories and products. A release is a bare annotated Git tag (`1.3.0`, not `v1.3.0`); tags are immutable once published. Releases are cut either directly on `develop` or on a named release-line branch (`MAJOR.MINOR`, e.g. `1.3`) when `develop` has moved ahead with features. CI derives Docker image and Helm chart versions from these Git tags, producing stable (`1.3.2`), release-candidate (`1.3.3-rc.41`), and develop-build (`0.0.0-develop.39`) variants. The moving `develop` alias exists but must never be pinned in deployments. Product releases (e.g. OpenAgriStack) follow the same semver rule and must bump their minor version whenever any component does.

## Key claims

- OpenG2P uses Semantic Versioning 2.0: patch for bug fixes, minor for backward-compatible features, major for breaking changes.
- Release tags are bare version strings (`1.3.0`), not `v`-prefixed, and must be annotated tags; tag messages serve as release notes.
- Tags are immutable; a fix always produces the next patch version rather than moving an existing tag.
- Release lines are branches named `MAJOR.MINOR` (e.g. `1.3`); a full-version branch name like `1.3.0` is explicitly forbidden.
- Fixes on a release line must be merged back to `develop` to avoid divergence.
- All pull requests target `develop`; fixes for a released version target its release line branch first.
- Odoo repositories prefix branch names with the Odoo version (e.g. `17.0-develop`, `17.0-1.3`), but tags carry no such prefix; `__manifest__.py` module versions are not updated on every release, so the repository tag is the reliable code reference.
- The `develop` Docker/Helm alias is a moving target and must not be pinned in deployments; all other CI-derived versions are immutable.
- Product-level semver is coupled to component semver: a component minor bump forces a product minor bump.

## Terminology introduced

- **Release line** — a `MAJOR.MINOR` branch (e.g. `1.3`) that carries all patch releases in that series while `develop` advances.
- **Bare version tag** — a Git tag without a `v` prefix, e.g. `1.3.0`; the OpenG2P standard for stable releases.
- **`develop` alias** — a moving Docker/Helm tag pointing at the latest `develop` build; explicitly not safe to pin.
- **OpenAgriStack** — an OpenG2P product with its own versioned releases, subject to the same semver coupling rules.

## Cross-references

- Helm & Docker Versioning Strategy and CI (linked as `helm-docker-versioning-and-ci/README.md`)
- Cutting a release guide (linked as `helm-docker-versioning-and-ci/cutting-a-release.md`)
- OpenG2P Versions catalogue at `https://openg2p.github.io/versions/`
- Semantic Versioning 2.0 specification at `https://semver.org/spec/v2.0.0.html`
- Odoo versioning via `setuptools-odoo`

## Notes for synthesis

- The policy applies universally but Odoo repositories are a documented exception for branch naming; synthesis passes on entity pages for Odoo-based repositories should note this exception.
- The older `v`-prefix tag convention (`v1.2.0`) and full-version branch names (`1.1.0`) exist in historical repos; synthesis should flag those repos as legacy when encountered rather than treating both conventions as equally current.
- No contradiction with other sources observed; confidence is high because the source is unambiguous and self-consistent.
