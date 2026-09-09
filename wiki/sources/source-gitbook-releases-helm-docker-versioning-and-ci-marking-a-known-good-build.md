---
title: Marking a Known-Good Build
type: source
slug: >-
  source-gitbook-releases-helm-docker-versioning-and-ci-marking-a-known-good-build
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/marking-a-known-good-build.md
related: []
tags:
  - versioning
  - ci-cd
  - releases
  - helm
  - docker
  - develop-builds
created: 2026-09-08T00:00:00.000Z
updated: 2026-09-08T00:00:00.000Z
confidence: high
source_hash: 2aad5f5fb5ff707c912e706f4e1ed973c23e7810514b8c4dd6739ec55d0ecb0f
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/marking-a-known-good-build
---
## Origin

GitBook page at `gitbook/releases/helm-docker-versioning-and-ci/marking-a-known-good-build.md`, part of the Helm/Docker versioning and CI section of the OpenG2P releases documentation.

## Summary

The source explains a lightweight annotation mechanism called "marking" that records a develop build as known-good without creating a formal release tag. Marks are stored as plain-text lines in a `.marked` file inside the `openg2p/versions` GitLab repo, under the relevant module's folder. The note — free markdown text — renders in the version catalogue's Notes column and on the version's own page; it is injected at render time so it can be applied retroactively to old builds. Two automatic protections accompany every mark: the build is exempted from the normal 20-build retention pruning, and the withdrawal process refuses to delete a marked version. Marking is explicitly distinguished from tagging a release: it does not create a Git tag, rebuild any artifact, or move the `develop` alias.

## Key claims

- Marking records "this build is known good" without tagging a release; tagging would imply "supported and stable," which is a stronger claim.
- Marks live in the `openg2p/versions` GitLab repo, in a file named `.marked` inside the module's folder; no pipeline or form is involved — it is a direct file edit.
- The `.marked` file format is one line per marked version: `version|note`, where `version` must match the catalogue page name exactly (e.g., `0.0.0-develop.205`).
- The note is arbitrary markdown; nothing is added automatically, so plain text stays plain.
- The catalogue re-renders on every push to the versions repo, so marks appear within about a minute.
- A marked build is exempt from the normal 20-build develop retention pruning; without this exemption, the mark would silently disappear after twenty subsequent builds.
- The withdrawal process skips marked versions and surfaces a message; to withdraw a marked build, you must unmark it first.
- Marking does not tag anything, does not rebuild or republish artifacts, and does not move the `develop` alias.
- Module folder names in the versions repo are derived from the project path by stripping the group and flattening slashes (e.g., `openg2p/registry/registry-platform` → `registry-registry-platform`).
- A `.marked` note contrasts with an annotated Git tag: the note lives in the versions repo and can apply to any build at any time; an annotated tag lives in the source repo, applies only to releases, and travels with that repo.
- Marks can be edited or deleted via ordinary commits; deleting the line unmarks the build.

## Terminology introduced

- **Marking** — the act of annotating a develop (or RC or release) build in the versions repo as known-good, without creating a release tag.
- **Intermediate Stable Version** — a conventional note label used to signal a develop build that is verified but not formally released.
- **`.marked` file** — the plain-text file in the versions repo that stores per-module mark annotations, one `version|note` line each.
- **Version catalogue** — the rendered site (generated from the versions repo) listing all builds with dates, types, and notes.
- **Retention exemption** — the protection that prevents a marked develop build from being pruned by the normal 20-build rolling window.

## Cross-references

- `openg2p/versions` GitLab repository — where `.marked` files live and where catalogue re-renders are triggered on push.
- Changelogs documentation — describes the 20-build retention pruning for develop pages that marking overrides.
- Withdrawing a version — the process that refuses to delete marked builds.
- Cutting a release — the formal tagging process that marking explicitly is not a substitute for.
- Annotated tags — the Git-native mechanism compared and contrasted with `.marked` notes.

## Notes for synthesis

- The source is self-contained and unambiguous; no contradictions detected internally.
- The module folder-name flattening rule (`registry/registry-platform` → `registry-registry-platform`) is a non-obvious convention that any entity or entity-synthesis page covering the versions repo should capture.
- The source cross-references Changelogs and Withdrawing a version but does not define them; those pages carry the authoritative detail on retention policy and withdrawal mechanics respectively.
- No information is given about who has write access to the versions repo or what review process (if any) governs marks — a gap worth noting if access control context matters for operator guidance.
