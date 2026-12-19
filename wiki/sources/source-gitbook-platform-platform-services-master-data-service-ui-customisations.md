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
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 00ff569ab0f4b64d936a06bfe76a3952642532dabc790f5f9952a83e2bb56564
source_urls:
  - >-
    https://docs.openg2p.org/latest/platform/platform-services/master-data-service/ui-customisations
---
## Origin

GitBook page at `gitbook/platform/platform-services/master-data-service/ui-customisations.md`, part of the OpenG2P platform documentation for the Master Data Service.

## Summary

Implementers can customise the Master Data Service's catalogue admin UI for a deployment without forking the upstream `master-data-service` repository. The pattern uses a separate `catalogue-customisations` repository that holds only changed files in a `ui-overrides/` directory; the build fetches the standard catalogue UI at a pinned ref and overlays the overrides before packaging an identical-interface Docker image. Certain security-sensitive files (auth routes, session handling, CSRF, RBAC context, and API proxy routes) are protected and cannot be overridden — the build fails if they appear in `ui-overrides/`. The customised UI image must be built from the same catalogue version as the running API, and both are upgraded together.

## Key claims

- Implementers use their own copy of `catalogue-customisations`; the `master-data-service` repository is never modified.
- `ui-source.json` pins the catalogue UI ref (tag, branch, or commit); `ui-overrides/` mirrors the `master-data-ui/` folder layout.
- Files not in `ui-overrides/` are inherited from the upstream catalogue version automatically, so a narrower override set means lower upgrade maintenance cost.
- Protected files listed in `ui-protected-paths.txt` (auth/session/CSRF/proxy routes) block the build if placed in `ui-overrides/`; this keeps security-sensitive code under OpenG2P's control.
- `package.json` and `package-lock.json` may be overridden (with a warning) only to add packages; they must be overridden as a pair.
- The customised image must expose port 3000, respond to `GET /`, read the same six environment variables (`BACKEND_URL`, `IAM_URL`, `LOGIN_PROVIDER_ID`, `APPLICATION_MNEMONIC`, `COOKIE_DOMAIN`, `DEFAULT_LOCALE`), and run as a non-root user.
- The deployed image is substituted via `commons-services` Helm values (`masterData.masterDataUi.image`); no other catalogue component changes.
- The build records the pinned catalogue UI commit in the image label `org.openg2p.pin.catalogue-ui-ref` and in `/app/.catalogue-ui-source` inside the image.
- Upgrading involves setting the new ref in `ui-source.json`, running `scripts/ui.sh reset`, reconciling each overridden file against the upstream diff, and deploying UI and API together.
- Overriding `locales/en.json` replaces the entire file; new translation keys added by later catalogue versions must be merged in manually at each upgrade.

## Terminology introduced

- **`catalogue-customisations`** — the implementer-owned repository that holds UI overrides and the build pipeline for a customised catalogue UI image.
- **`ui-overrides/`** — directory inside `catalogue-customisations` that mirrors `master-data-ui/`; files here replace or extend the upstream catalogue UI.
- **`ui-source.json`** — JSON file pinning the upstream catalogue UI (`repo`, `ref`, `path`) used by both the local dev script and the Docker build.
- **`ui-protected-paths.txt`** — list of files the build refuses to override; covers auth, session, CSRF, RBAC context, and API proxy routes.
- **`scripts/ui.sh`** — local development helper with subcommands `setup`, `sync`, `dev`, `build`, `reset`.

## Cross-references

- Master Data Service (`master-data-service` repository and `openg2p-master-data` Helm chart)
- `commons-services` Helm chart (wraps the catalogue deployment)
- Country Packs (data-level customisation, distinct from UI customisation)
- OpenG2P versions site (`openg2p.github.io/versions`) where the CI pipeline publishes changelogs

## Notes for synthesis

- The page explicitly says API-level customisation is out of scope; a separate entity page for the Master Data Service should note that UI customisation is handled via a companion repository pattern rather than forks.
- The protected-file mechanism is a security-by-convention enforcement point worth calling out in any entity page covering the Master Data Service's UI layer.
- The upgrade workflow (manual diff reconciliation per overridden file) is an operational burden that scales with the size of `ui-overrides/`; this tradeoff is worth surfacing in a playbook or concept page about deployment customisation strategies.
