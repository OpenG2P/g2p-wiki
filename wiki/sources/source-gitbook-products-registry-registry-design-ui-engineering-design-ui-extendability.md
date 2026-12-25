---
title: UI Extendability — Registry Staff Portal and Agent Portal
type: source
slug: >-
  source-gitbook-products-registry-registry-design-ui-engineering-design-ui-extendability
sources:
  - >-
    gitbook/products/registry/registry/design/ui-engineering-design/ui-extendability.md
related: []
tags:
  - registry
  - ui
  - staff-portal
  - agent-portal
  - extensibility
  - farmer-registry
  - registry-platform
created: 2026-12-25T00:00:00.000Z
updated: 2026-12-25T00:00:00.000Z
confidence: high
source_hash: 658eb7a97203c2997e1af2472779e06cc704985619aa85f23f4cff1bb88f2dfb
source_urls:
  - >-
    https://docs.openg2p.org/products/registry/registry/design/ui-engineering-design/ui-extendability
---
## Origin

GitBook documentation page at `gitbook/products/registry/registry/design/ui-engineering-design/ui-extendability.md`, describing the UI extension mechanism for domain registries built on `registry-platform`.

## Summary

Domain registries built on `registry-platform` (e.g., Farmer Registry, Crop Sown Registry) extend the platform's Staff Portal and Agent Portal UIs without maintaining separate copies of the application. Each registry pins a specific version of the platform UI via a `deps.json` file and places file-level replacements under an `overrides/` directory. A set of wrapper shell scripts materializes the pinned platform source into a `.app/` generated directory, applies overrides, and runs the Next.js application. Each registry builds and ships its own Docker images for the portals; the platform's own images serve only the reference registry.

## Key claims

- Farmer Registry's Staff Portal wrapper lives at `farmer-registry/ui/staff-ui`; it pins `registry-platform/ui/staff-ui` using `deps.json`.
- The same override mechanism applies to any domain registry (social registry, vehicle registry, etc.) built on `registry-platform`.
- Each registry (Farmer, Crop Sown, Agents, Livestock) produces its own Staff Portal and/or Agent Portal Docker images; none share the reference platform images in production.
- Overrides replace entire files, not individual lines; deleted overrides require `npm run reset` to restore the platform original.
- `deps.json` specifies three fields: `repo` (Git URL), `ref` (branch or tag), and `path` (sub-path within that repo to the UI application).
- A registry pins the same `ref` as its back-end release branch so that UI screens and APIs come from the same release line.
- The materialization workflow: clone into `.app/` if absent → copy `overrides/` files over `.app/` files → run `npm ci` only when `package-lock.json` differs from a stored `.deps-stamp` → run the requested Next.js command.
- Recommended extension points before resorting to file overrides: `section_ui_schema` / Section Builder (layouts), registry themes (colors), language packs (labels), `widgetRegistry.register` (new field types).
- Docker builds start without a pre-existing `.app/`; the materialization step runs during image build.
- The `@/` import alias in TypeScript maps to `.app/src/`, enabling overrides to import platform files without path hacks.
- Key scripts: [`materialize-staff-ui.sh`](https://github.com/OpenG2P/farmer-registry/blob/develop/ui/staff-ui/scripts/materialize-staff-ui.sh) (sparse-clone + overlay + env copy), `ensure-app-deps.sh` (conditional `npm ci`), `reset-app.sh` (delete `.app/` and re-materialize).

## Terminology introduced

- **Override** — a file placed under `overrides/` at the same relative path as its Staff Portal counterpart; it wholesale replaces that platform file in the generated application.
- **Generated application (`.app/`)** — the materialized Staff Portal (or Agent Portal) source with all overrides applied; gitignored and must not be edited directly.
- **deps.json** — the manifest that pins the upstream platform repository, branch/tag reference, and sub-path for a registry's UI wrapper.
- **Materialize** — the act of sparse-cloning the pinned platform UI into `.app/` and applying overrides.
- **Wrapper** — the directory (`ui/staff-ui` or `ui/agent-ui`) inside a domain registry that contains `deps.json`, `overrides/`, and the shell scripts; it is the registry's extension container.

## Cross-references

- `registry-platform` — the upstream platform repository whose Staff Portal (`ui/staff-ui`) and Agent Portal (`ui/agent-ui`) are extended.
- Farmer Registry (`farmer-registry`) — reference implementation of the override mechanism.
- Crop Sown Registry, Agents Registry, Livestock Registry — additional domain registries using the same pattern.
- Staff Portal (`openg2p-registry-staff-ui`) — platform reference image; domain registries replace it with their own.
- Agent Portal (`openg2p-registry-agent-ui`) — platform reference image for the beneficiary-facing portal.
- Section Builder / `section_ui_schema` — preferred extension point for field layout customisation before using overrides.
- `widgetRegistry.register` — preferred extension point for adding new field types.
- Helm chart — registry chart sets `registry.staffUi.image` and `registry.agentPortalUi.image` to point at domain-specific images.

## Notes for synthesis

- The document is prescriptive and consistent; no internal contradictions detected.
- The Agent Portal wrapper is described as working identically to the Staff Portal wrapper (same scripts pattern, different target path); the source confirms this symmetry explicitly.
- The table of registries and their images is current as of the document but may drift as new domain registries are added; entity pages should treat it as illustrative, not exhaustive.
- The `deps.json` `ref` field can be either a branch or a tag; the document notes that platform release candidates are built from release branches (e.g., `1.3`) and are not tagged, so branch pinning is the typical practice, not tag pinning — this is a non-obvious operational detail worth surfacing in an entity page on registry-platform or farmer-registry.
- No mention of how override conflicts are detected when upgrading the pinned `ref`; synthesis passes should flag this as a known operational gap.

## Links in the source

- [scripts/materialize-agent-ui.sh](https://github.com/OpenG2P/farmer-registry/blob/develop/ui/agent-ui/scripts/materialize-agent-ui.sh)
- [docker/agent-ui/Dockerfile](https://github.com/OpenG2P/farmer-registry/blob/develop/docker/agent-ui/Dockerfile)
- [OpenG2P Farmer Registry repository](https://github.com/OpenG2P/farmer-registry/tree/develop)
