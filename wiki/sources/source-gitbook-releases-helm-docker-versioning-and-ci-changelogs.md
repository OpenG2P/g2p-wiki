---
title: Changelogs — Helm/Docker Versioning and CI
type: source
slug: source-gitbook-releases-helm-docker-versioning-and-ci-changelogs
sources:
  - gitbook/releases/helm-docker-versioning-and-ci/changelogs.md
related: []
tags:
  - ci-cd
  - changelog
  - versioning
  - helm
  - docker
  - releases
created: 2026-12-28T00:00:00.000Z
updated: 2026-12-28T00:00:00.000Z
confidence: high
source_hash: 003a875754544585c2fdaa9a0187172e89d13beac70c8914ab5dab9eb7f5fa07
source_urls:
  - >-
    https://docs.openg2p.org/operations/deployment/helm-docker-versioning-and-ci/changelogs
---
## Origin

GitBook documentation page at `gitbook/releases/helm-docker-versioning-and-ci/changelogs.md`, part of the OpenG2P release engineering documentation set covering changelog generation in the CI pipeline.

## Summary

OpenG2P's changelog system is fully automated within the same CI run that builds images and Helm charts — no separate developer action is required beyond writing good commit messages. Each build collects commits in a version range, renders them verbatim with short SHAs, and prepends an AI-generated summary (via OpenRouter) derived from commit notes plus a bounded structural change digest. Changelogs are published to the `openg2p/versions` GitHub Pages repository, one folder per repo, served at `https://openg2p.github.io/versions/<repo>/CHANGELOG.html`. AI is explicitly non-load-bearing: if unavailable, the full commit list is still published with a placeholder summary. Develop and RC pages show per-build deltas; release pages are cumulative since the previous release tag and are kept permanently.

## Key claims

- Commit messages are the sole developer input; CI collects them into changelog entries automatically with no additional note files or PR checks.
- Each commit SHA in the changelog links to the GitHub diff; `G2P-####` references link to `https://openg2p.atlassian.net/browse/G2P-####`.
- Annotated git tags (`git tag -a`) carry a release-notes message that appears as a `Release notes` section above the auto-generated summary; lightweight tags produce no such section.
- GitHub Release descriptions take priority over annotated-tag messages for release notes; editing a GitHub Release and re-running the workflow on the tag rewrites only the changelog page — image and chart jobs are skipped as the version is already published.
- Changelogs are published to the `openg2p/versions` repo (branch `develop`) under `<repo>/CHANGELOG.md` and `<repo>/versions/<version>.md`; the site root lists every onboarded repo.
- Develop and RC changelog pages show **only the delta since the previous build** (not cumulative); release pages are cumulative since the previous release tag.
- RC pages are kept permanently as an audit trail even after their release ships; develop builds retain the last 20; RCs retain the last 10 per release line; known-good builds are exempt from retention.
- Library repos (no image, no chart) use the same catalogue with `changelog_kind: library` and appear under a separate "Libraries" heading; they receive durable release pages on tags only.
- Feature branches publish no changelog (they publish images but no chart); their commits surface in the develop `Unreleased` section upon merge.
- AI summary uses a single OpenRouter call of ~1,000–1,500 tokens; default model is `openai/gpt-4o-mini`; estimated cost $0.0003–$0.001 per build; a $10 credit covers ~10,000–30,000 check-ins.
- If `OPENROUTER_API_KEY` is absent or OpenRouter fails, the job logs a warning and publishes the changelog with the commit list and a placeholder summary — the build succeeds regardless.
- Two `workflow_dispatch` inputs are provided: `changelog_skip_ai` (skip the AI call) and `changelog_regenerate` (backfill AI summary for a named release version); they must not be combined.
- Trivial deltas (0–1 commits) on develop/RC builds render no AI Summary section; releases always get one.
- Withdrawn versions retain their changelog page (flagged with the reason) to preserve the chain of "changes since previous build" links.
- Baseline for a release page is determined by: (1) previous release in HEAD's history, (2) merge-base with a diverged release line, or (3) start of history when no release tags exist.

## Terminology introduced

- **Annotated tag** — a git tag object carrying a message used as the `Release notes` section in the changelog; contrasted with a lightweight tag which carries no message.
- **`changelog_kind: library`** — workflow parameter that activates library mode: skips image/chart jobs, runs only versioning and changelog on tags.
- **`changelog_skip_ai`** — `workflow_dispatch` boolean input to publish changelog without an OpenRouter call.
- **`changelog_regenerate`** — `workflow_dispatch` text input accepting a release version string to backfill an AI summary on an already-published release page.
- **`openg2p/versions`** — the dedicated GitHub repository (branch `develop`, served by GitHub Pages) where all changelogs are published, one folder per repo.
- **Unreleased page** — the rolling develop changelog page (`versions/unreleased.md`) regenerated on every build, never growing cumulatively.
- **Known-good build** — a develop build marked as stable; exempt from the 20-build retention limit until unmarked.
- **Structural change digest** — a bounded git-derived summary of changed-file stats and signals (new files, migrations, dependency changes) fed to the AI alongside commit notes; never raw diff content.

## Cross-references

- `openg2p-packaging` repository — hosts `ci/changelog/config.yml` where model, `jira_base`, `jira_project`, and fallback settings are defined; also hosts the reusable `build-publish.yml` workflow.
- `openg2p/versions` repository — the publish target for all changelogs.
- OpenRouter (`openrouter.ai`) — the AI gateway used for changelog summaries.
- `OPENG2P_BOT_GITHUB_PAT` and `OPENROUTER_API_KEY` — org-level GitHub Actions secrets required by the pipeline.
- Jira (`openg2p.atlassian.net`) — linked from `G2P-####` references in commit messages and AI summaries.
- Withdrawing a version — cross-referenced page covering artifact deletion and its effect on changelog retention.
- Marking a known-good build — cross-referenced page covering the known-good build retention exemption.
- Library repos cited as examples: `openg2p-fastapi-common`, `notifications`, `openg2p-data`.

## Notes for synthesis

- The document describes a custom internal CI/CD changelog system built on top of `openg2p-packaging`; entity or concept pages covering the release pipeline should capture that changelog generation is co-located with image/chart publication — not a separate step.
- The baseline-selection algorithm for release pages (three-rule priority order including merge-base handling for diverged branches) is non-trivial and worth preserving in any entity page covering versioning logic.
- The two-source priority for release notes (GitHub Release description over annotated-tag message) is easy to miss and could cause confusion if only one source is documented.
- No contradictions detected internally; the document is internally consistent and detailed.
