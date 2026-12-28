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
  - helm
  - docker
  - releases
  - develop-builds
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 09b05ae66b18b11b2ab0d77283aef84f30c6c3f07094c5b6db5ea123577823db
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/marking-a-known-good-build
---
## Origin

GitBook documentation page under `releases/helm-docker-versioning-and-ci/marking-a-known-good-build.md` in the OpenG2P documentation repository.

## Summary

This document describes a lightweight annotation mechanism that allows operators to flag a specific develop (or RC/release) build as "known good" without creating a formal Git tag or release. Marks are stored as plain-text lines in a `.marked` file inside each module's folder in the [`openg2p/versions`](https://github.com/OpenG2P/versions) repository. When the version catalogue is rendered, the mark's note is injected into the version's table row and page section. Marked versions gain two automatic protections: they are exempt from the standard 20-build develop retention policy, and the withdrawal process refuses to delete them until the mark is removed. The mechanism is explicitly positioned as lower-friction than an annotated tag and applicable to any build type, while annotated tags are reserved for releases where notes should travel with the source repo.

## Key claims

- Marking records that a build is "known good" without implying it is a supported, stable release — that stronger claim requires a tag.
- Marks live in [`openg2p/versions`](https://github.com/OpenG2P/versions) in a per-module file named `.marked`; each line has the format `version|note` where the note is free-form markdown.
- The catalogue re-renders on every push to the versions repo; a mark appears on the site within about one minute of commit, with no rebuild of any artifact.
- Marks are retroactive — a build from months ago can be marked and the note appears immediately.
- A marked version is exempt from the develop retention policy (normally the newest 20 builds are kept); the note survives until explicitly removed.
- The withdrawal process skips marked versions and surfaces a message; to withdraw a marked build, the mark must be deleted first.
- Marking does not tag anything, does not rebuild or republish any artifact, and does not move the `develop` alias.
- Annotated tags differ from marks: tags live in the source repo's git history, apply only to releases, and render as a "Release notes" section; marks live in the versions repo, apply to any build, and render as a `> Note` line. Tags are durable without the catalogue; marks are easier to revise.

## Terminology introduced

- **Marking / mark** — an annotation on a specific build version declaring it known good, stored in the versions repo's `.marked` file, distinct from a tag or release.
- **Known-good build** — a develop/RC/release build that has passed QA, been deployed to a pilot, or been confirmed against an integration, without warranting a formal release tag.
- **Intermediate Stable Version** — a conventional note phrase used in examples to label a develop build that is stable enough to reference but not formally released.
- **Retention (develop)** — the policy of keeping only the newest 20 develop build pages; marked versions are exempt.
- **Versions repo ([`openg2p/versions`](https://github.com/OpenG2P/versions))** — the repository that stores the version catalogue data, including `.marked` files and the pages rendered as the version catalogue.
- **`.marked` file** — a plain-text file inside a module's folder in the versions repo; each line is `version|note` encoding one marked build.
- **Annotated tag** — a Git tag with an attached message; in OpenG2P context, used for releases and stores notes inside the source repo's history.

## Cross-references

- Changelogs page (develop retention policy — newest 20 builds)
- Withdrawing a version (withdrawal refuses marked versions)
- Cutting a release (formal tagging process, annotated tags)
- [`openg2p/versions`](https://github.com/OpenG2P/versions) GitHub repository

## Notes for synthesis

- The document clearly separates "marking" from "releasing" and "tagging" — these are distinct lifecycle states worth capturing in any entity or concept page about OpenG2P versioning.
- The retention exemption and withdrawal refusal are automatic guarantees; both are cross-document dependencies (the changelogs and withdrawal pages define the policies that marks override).
- The module folder naming convention (`OpenG2P/<repo-name>` → folder name equals repo name) is stated explicitly and may be a useful cross-reference for any entity page about the versions repo structure.
- No contradictions with other known sources observed. Confidence is high as the document is procedural and self-contained.
