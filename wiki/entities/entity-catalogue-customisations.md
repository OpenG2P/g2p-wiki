---
title: Catalogue Customisations
type: entity
slug: entity-catalogue-customisations
commit_sha: ac1796f1e8307e8c2cc5234fd732405409059521
sources:
  - raw/repos/catalogue-customisations/README.md
  - raw/repos/catalogue-customisations/helm/commons-services-values.yaml
related: []
tags:
  - ui
  - customisation
  - master-data-service
  - catalogue
  - helm
  - docker
  - build
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/README.md
  - >-
    https://github.com/OpenG2P/catalogue-customisations/blob/ac1796f1e8307e8c2cc5234fd732405409059521/helm/commons-services-values.yaml
input_hash: 200d3391069cc3cb15ad0ea52dc88ca1d2a242fda6b2c7aaef5e1e74b27cdad2
---
## Purpose

An overlay repository that lets a deployment inject UI modifications into the OpenG2P catalogue (Master Data Service) admin interface without forking the upstream `master-data-service` repo. The pattern is: pin an upstream catalogue UI source ref in `ui-source.json`, place deployment-specific file additions or replacements under `ui-overrides/` at the same paths they occupy in the upstream source tree, build a custom Docker image, and deploy that image in place of the standard catalogue UI via Helm. The upstream catalogue keeps publishing its own UI image; this repo produces a deployment-specific variant on top of it.

## Public surface

No API endpoints. The repo's output is a Docker image (`openg2p/catalogue-customisations-ui`) built by CI from `docker/ui/Dockerfile` and consumed by Helm. Local development is driven by `scripts/ui.sh` with five sub-commands (`setup`, `sync`, `dev`, `build`, `reset`). There is nothing server-side here — the repo is purely a build and deployment artefact.

## Data model

Not applicable. This repo owns no database tables or persistent domain state; it is a UI build layer.

## Rationale

The overlay-without-forking pattern is the central design decision. Without it, each deployment that needs a customised catalogue UI must maintain a fork of `master-data-service`, reintegrating upstream UI changes on every release. By separating the override layer into its own repo and rebuilding on demand from a pinned upstream ref, deployments absorb upstream UI updates deliberately rather than accidentally.

`ui-protected-paths.txt` enforces a hard boundary: overrides may not replace sign-in pages, CSRF handlers, or API proxy configuration. This prevents the customisation mechanism from inadvertently breaking security-critical infrastructure that the catalogue relies on.

`ui-source.json` pins the upstream ref (branch, tag, or commit), giving operators explicit control over when they absorb a new upstream UI version — keeping the UI and the catalogue API release in step is flagged as a responsibility of the deployment team.

## State and lifecycle

Build pipeline lifecycle only — no domain state machine. The linear stages are: upstream source fetched and placed into `.ui-source/` → overrides from `ui-overrides/` applied into `.app/` → Docker image built → image tagged and published by CI (`.github/workflows/build-publish.yml`) → Helm release points the `masterData.masterDataUi.image` value at the new tag.

`.ui-source/` and `.app/` are generated directories; they are never committed or edited directly.

## Dependencies

- **Internal**: `master-data-service` (OpenG2P catalogue) — its UI source tree is the base being built on; `ui-source.json` pins the repo, ref, and sub-path.
- **External**: Docker registry (image publication); Helm `openg2p-commons-services` chart (deployment host); Node.js / package tooling (UI build, pulled in by `scripts/ui.sh setup`).

## Cross-layer flows

- Catalogue UI customisation build and deploy flow — no flow page exists yet.

## Deployment shape

A single Docker image. [`helm/commons-services-values.yaml`](https://github.com/OpenG2P/catalogue-customisations/blob/develop/helm/commons-services-values.yaml) overrides exactly one image block (`masterData.masterDataUi.image`) in the `openg2p-commons-services` chart; all other catalogue components (API, seed job) run from the standard chart without modification. The same keys apply without the `masterData:` prefix when deploying with the standalone `openg2p-master-data` chart.

## Where to read deeper

- [`raw/repos/catalogue-customisations/README.md`](https://github.com/OpenG2P/catalogue-customisations/blob/develop/README.md) — full workflow guide, path table, quickstart commands, and the upstream UI version-sync guidance.
- [`raw/repos/catalogue-customisations/helm/commons-services-values.yaml`](https://github.com/OpenG2P/catalogue-customisations/blob/develop/helm/commons-services-values.yaml) — the Helm integration point; shows exactly which image key the customised build replaces.
