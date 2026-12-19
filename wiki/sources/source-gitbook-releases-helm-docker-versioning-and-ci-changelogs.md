---
title: Changelogs — Helm/Docker Versioning and CI
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-changelogs
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/changelogs.md
related: []
tags:
  - ci
  - changelog
  - versioning
  - helm
  - docker
  - release
  - ai-summary
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: df2a85d233b8e1610e695edd42c515a556f6cb0ba0796ad3881fc1154ac44a51
source_urls:
  - >-
    https://docs.openg2p.org/latest/releases/helm-docker-versioning-and-ci/changelogs
---
## Origin

GitBook documentation page at `releases/helm-docker-versioning-and-ci/changelogs.md` in the OpenG2P documentation repo, describing the automated changelog generation system built into the OpenG2P CI/CD pipeline.

## Summary

OpenG2P generates changelogs automatically as part of the same CI run that builds Docker images and Helm charts — no separate developer action required. The system collects commit messages in a version's range, lists them verbatim with short SHAs linked to GitHub, and optionally prepends a 2–5 bullet AI summary produced by OpenRouter (default model `openai/gpt-4o-mini`). AI is never load-bearing: if unavailable, the full commit list still publishes with a placeholder. Changelogs are written to the `openg2p/versions` repo (branch `develop`, served by GitHub Pages) with one folder per service repo. The system differentiates between develop builds (rolling, delta-only), release candidates (durable per-RC pages), and releases (durable, cumulative since previous release). Library repos (no image, no chart) use the same system in a `library` mode that runs on tags only.

## Key claims

- The changelog is generated in the same CI run as the image and chart build; developers write no separate changelog notes — only commit messages.
- Commit messages must follow the `G2P-#### <subject>` style to produce meaningful entries; `G2P-####` references are automatically linkified to `https://openg2p.atlassian.net/browse/G2P-####`.
- Changelogs are published to the `openg2p/versions` repo (branch `develop`), served at `https://openg2p.github.io/versions/<repo>/CHANGELOG.html`.
- An annotated git tag (`git tag -a`) creates a "Release notes" section at the top of the release changelog page; a lightweight tag produces no such section.
- On GitLab, a GitLab Release is auto-created from the annotated tag message; the Release description takes priority over the tag annotation for changelog content, so post-release edits should be made to the Release (not the tag).
- On GitHub, Releases are not auto-created; the GitHub Release body takes priority over the tag annotation when both exist.
- Develop and RC changelog pages are delta-only (changes since the previous build); release pages are cumulative (changes since previous release tag).
- Develop builds retain the last 20 pages; RC builds retain the last 10 per release line; every release is kept forever; builds marked "known-good" are exempt from retention.
- Feature branches publish no changelog (no chart, not deployable to Rancher); their commits appear in the develop Unreleased section upon merge.
- Library repos (e.g. `openg2p-fastapi-common`, `notifications`, `openg2p-data`) use `kind: library` in the pipeline config and publish changelog entries on tags only.
- AI summary uses a structural change digest (changed-file stats and signals, never raw diff) alongside commit messages; each summary costs roughly $0.0003–$0.001 at the default model.
- If `OPENROUTER_API_KEY` is absent, the pipeline behaves as if `changelog_skip_ai` is set — human notes publish with a warning.
- The `workflow_dispatch` interface exposes two manual knobs: a "Skip AI" checkbox and a version text box for backfilling a summary to a previously shipped release.
- Develop builds with 0–1 new commits render no AI Summary section.

## Terminology introduced

- **Unreleased page** — rolling changelog page for the `develop` branch, regenerated each build, never grows cumulatively.
- **Durable per-RC page** — permanent changelog page for each release candidate build (e.g. `1.0.0-rc.19.md`), showing only the delta since the previous RC.
- **Release page** — permanent cumulative changelog page for a tagged release (`N.N.N.md`), covering all changes since the previous release tag.
- **Library mode** (`kind: library`) — pipeline configuration variant for repos that have no Docker image or Helm chart; runs changelog on tags only.
- **`changelog_skip_ai`** — workflow dispatch flag to publish the changelog without calling OpenRouter.
- **`changelog_regenerate`** — workflow dispatch input to backfill an AI summary to an existing release page by version string.
- **Structural change digest** — a bounded, pre-processed signal (changed-file stats, presence of migrations, config changes) fed to the AI instead of raw diff content.
- **`openg2p/versions`** repo — the dedicated GitHub repository where all changelogs are published, one folder per service repo.
- **Known-good build** — a build flagged as stable; exempt from develop/RC retention deletion.

## Cross-references

- OpenG2P packaging repo (`openg2p/openg2p-packaging`) — hosts the shared CI workflow (`build-publish.yml`) and changelog config (`ci/changelog/config.yml`).
- `openg2p/versions` repository — the publish destination for all changelogs, served by GitHub Pages.
- OpenRouter (`openrouter.ai`) — the AI gateway used for changelog summarisation; API key stored as `OPENROUTER_API_KEY` org-level secret.
- Jira (`openg2p.atlassian.net`) — issue tracker; `G2P-####` references in commit messages are linkified to Jira tickets.
- GitLab Releases / GitHub Releases — the release-management UI objects where post-ship changelog edits are made.
- "Withdrawing a version" and "Marking a known-good build" — sibling GitBook pages referenced but not included here.

## Notes for synthesis

- The two-source precedence (Release description beats tag annotation on GitLab; Release body beats tag annotation on GitHub) is a non-obvious operational rule that operators frequently get wrong — worth surfacing prominently in any entity or playbook page covering release operations.
- The document gives exact OpenRouter costs and model names (`openai/gpt-4o-mini`); these are likely to change — treat as illustrative rather than authoritative.
- The retention numbers (20 develop builds, 10 RCs per line) are stated as current policy but could be configurable; no config key is cited for them in this document.
- The document references `ci/changelog/config.yml` as holding `jira_base`, `jira_project`, model selection, and fallbacks — synthesis of the packaging repo should check that file for the canonical values.
- "Library repos" are named as examples (`openg2p-fastapi-common`, `notifications`, `openg2p-data`) without an exhaustive list — the full set would need to be derived from the `openg2p/versions` repo or the packaging config.
