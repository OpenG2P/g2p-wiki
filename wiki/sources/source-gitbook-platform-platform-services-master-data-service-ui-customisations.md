---
title: Master Data Service — UI Customisations
type: source
slug: >-
  source-gitbook-platform-platform-services-master-data-service-ui-customisations
sources:
  - gitbook/platform/platform-services/master-data-service/ui-customisations.md
related: []
tags:
  - master-data-service
  - ui
  - customisation
  - catalogue
  - deployment
  - next-js
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: d80239a7972a0e14d6d2bec8d41a345d3a0d22b34d4659b83f509eb079379b38
source_urls:
  - >-
    https://docs.openg2p.org/platform/platform-services/master-data-service/ui-customisations
---
## Origin

GitBook documentation page at `gitbook/platform/platform-services/master-data-service/ui-customisations.md`, part of the OpenG2P platform services documentation for the Master Data Service catalogue admin UI.

## Summary

The page describes how implementers can customise the Master Data Service catalogue admin UI for a specific deployment without forking the upstream `master-data-service` repository. Customisations live in a separate `catalogue-customisations` repository owned by the implementer. The build process fetches the standard Next.js UI source at a pinned ref, copies override files from `ui-overrides/` on top, and produces a custom Docker image that the deployment's Helm chart uses in place of the standard image. A set of protected files covering authentication, session handling, CSRF, and API proxying cannot be overridden; the build fails if they appear in `ui-overrides/`. The document provides a step-by-step guide covering repository setup, local development, building and publishing the image, Helm deployment, upgrading, and troubleshooting.

## Key claims

- Implementers own a copy of `catalogue-customisations` and place only changed/added files in `ui-overrides/`; the `master-data-service` repository is never forked or modified.
- `ui-source.json` specifies the upstream `master-data-service` repo, a git ref (tag, branch, or commit), and the `master-data-ui` folder path; the build fetches that ref and layers overrides on top.
- The customised UI image must keep: serving on port 3000, responding to `GET /`, reading settings from `BACKEND_URL`, `IAM_URL`, `LOGIN_PROVIDER_ID`, `APPLICATION_MNEMONIC`, `COOKIE_DOMAIN`, and `DEFAULT_LOCALE`, and running as a non-root user.
- Files covering sign-in, session cookies, CSRF, auth context, RBAC context, and API-proxy routes are listed in `ui-protected-paths.txt` and are blocked from override — the build fails if any appear in `ui-overrides/`.
- `package.json`, `package-lock.json`, and `next.config.ts` may be overridden with a warning; if any of the first two are overridden, both must be overridden together.
- The customised UI must be built from the **same catalogue version** as the API the deployment runs; a version mismatch can cause missing fields or unavailable operations.
- The catalogue ref used at image build time is recorded on the image as the label `org.openg2p.pin.catalogue-ui-ref`; the Docker label `org.opencontainers.image.revision` can be inspected to find the commit for a development or RC image.
- The included CI pipeline only builds the image when `ui-overrides/` contains at least one file; an empty overrides directory produces no image (to avoid duplicating the standard image).
- Overriding a locale file (e.g. [`locales/en.json`](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/locales/en.json)) freezes its contents; new keys added by the catalogue in later versions will be absent, causing screens to display raw message keys until the keys are manually added.
- During upgrade, `scripts/ui.sh reset` fetches the new version and re-applies overrides, then reports which files were added or replaced, allowing the implementer to reconcile changed upstream content.

## Terminology introduced

- **`catalogue-customisations`** — the implementer-owned repository that holds only the UI override files, build scripts, Dockerfile, and Helm values; never the full UI source.
- **`ui-overrides/`** — the directory within `catalogue-customisations` whose files are copied on top of the fetched standard UI source before the Next.js build.
- **`ui-source.json`** — JSON file specifying the upstream repo, git ref, and subfolder path that the build fetches as the base UI.
- **`ui-protected-paths.txt`** — the list of files in the standard UI that `ui-overrides/` is prohibited from replacing; the build enforces this hard.
- **[`scripts/ui.sh`](https://github.com/OpenG2P/catalogue-customisations/blob/develop/scripts/ui.sh)** — local development helper with subcommands `setup`, `sync`, `dev`, `build`, `reset`; mirrors the same steps the Docker image build runs.
- **`.ui-source/`** — generated directory holding the fetched catalogue UI; Git-ignored, never edited directly.
- **`.app/`** — generated directory holding the merged result (fetched UI plus overrides); Git-ignored, never edited directly.
- **`org.openg2p.pin.catalogue-ui-ref`** — Docker image label recording the catalogue git ref the image was built from.

## Cross-references

- Master Data Service (`master-data-service` repository, `master-data-ui/` subfolder)
- `catalogue-customisations` repository (OpenG2P-owned template)
- `openg2p-master-data` Helm chart
- `commons-services` Helm chart / release
- Admin Guide for Master Data Service (data and geography configuration)
- Country Packs (dataset configuration)
- Versions page / `commons-services` version pinning
- OpenG2P shared packaging pipeline and versions site (`openg2p.github.io/versions/`)
- Rancher UI (referenced as a deployment interface for Helm values)

## Notes for synthesis

- The page explicitly states that the catalogue API checks every permission server-side regardless of UI state; protected-path enforcement is about operational safety (preventing hard-to-detect breakage), not security.
- The two-repository model (upstream standard + implementer overrides) is a deliberate design decision to decouple deployment customisation from upstream maintenance; worth capturing in an entity page for the Master Data Service under Rationale.
- The constraint that `package.json` and `package-lock.json` must be overridden together (or not at all) is a non-obvious operational rule that is easy to get wrong; worth noting in any entity or playbook page covering UI customisation.
- No mention of multi-tenancy or running multiple customised UIs from a single deployment; this may be a gap worth tracking.
- The page cross-references a `deployment.md` and `versions.md` sibling page that are not yet represented as source pages; synthesis passes should ensure those are ingested.

## Links in the source

- [master-data-service](https://github.com/OpenG2P/master-data-service)
- [catalogue-customisations](https://github.com/OpenG2P/catalogue-customisations)
- [docker/ui/Dockerfile](https://github.com/OpenG2P/catalogue-customisations/blob/develop/docker/ui/Dockerfile)
- [src/components/Sidebar.tsx](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/components/Sidebar.tsx)
- [src/proxy.ts](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/proxy.ts)
- [src/shared/utils/csrf.ts](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/shared/utils/csrf.ts)
- [src/context/AuthProviders.tsx](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/context/AuthProviders.tsx)
- [scripts/fetch-ui-source.sh](https://github.com/OpenG2P/catalogue-customisations/blob/develop/scripts/fetch-ui-source.sh)
- [scripts/apply-ui-overrides.sh](https://github.com/OpenG2P/catalogue-customisations/blob/develop/scripts/apply-ui-overrides.sh)
- [helm/commons-services-values.yaml](https://github.com/OpenG2P/catalogue-customisations/blob/develop/helm/commons-services-values.yaml)
- [public/openg2p-logo-horizontal.svg](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/public/openg2p-logo-horizontal.svg)
- [public/openg2p-icon.svg](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/public/openg2p-icon.svg)
- [src/components/Header.tsx](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/components/Header.tsx)
- [src/app/globals.css](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/app/globals.css)
- [src/i18n/routing.ts](https://github.com/OpenG2P/master-data-service/blob/develop/master-data-ui/src/i18n/routing.ts)
