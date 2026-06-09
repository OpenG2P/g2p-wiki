# Interview guide — `upgrades-lifecycle.versioning-upgrade`

> **Area:** Upgrades & lifecycle  ·  **Status:** partial  ·  **Priority:** 16  ·  **Tacit:** yes
> _Generated 2026-06-09 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does release versioning work and how is a live deployment upgraded safely?**

_Why it matters:_ Long-lived gov systems need repeatable, safe upgrades.

_Varies by:_ scale

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-releases]]** (confidence: low) — OpenG2P uses a branch-name-equals-version convention for pre-release artefacts: the `develop` branch produces charts and Docker images tagged `0.0.0-develop`. On release, all charts in the release group drop the `-develop` suffix in lockstep — an NSR or Farmer Registry release requires bumping both the thin-wrapper chart and the base `openg2p-registry` chart to the same release version simultaneously. Thin-wrapper charts (Farmer Registry, NSR) declare a dependency on a published base chart versi
- **[[source-gitbook-products-registry-registry-deployment-upgrade-guide]]** (confidence: low) — This page is a placeholder for the Registry upgrade guide. The source declares five section headings — pre-upgrade checklist, upgrading the Helm release, database migrations, post-upgrade verification, and rollback procedure — but contains no substantive content under any of them. The page carries a GitBook hint explicitly stating it is under development and that content will be added shortly.
- **[[source-gitbook-platform-platform-services-master-data-service-versions]]** (confidence: high) — This page is a version table for the Master Data Service, recording the correspondence between Helm chart versions and Docker image versions of the master-data-api runtime. As of the table, only one release exists: Helm 1.0.0 paired with master-data-api:v1.0.0, published 17 April 2026. The initial release contains Partners and Geo Lookup data support. Each row links to the GitHub release tag for the Helm chart and the Docker Hub image layer for the runtime.

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. Walk through a real production upgrade — pre-checks, rollback plan, what broke.**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale**.

## Artifacts to attach (worth more than memory)

- [ ] an upgrade runbook from a real version bump

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history
- _(contradictions)_ farmer-extension-local-package-vs-separate-repo
- _(contradictions)_ registry-v4-release-date

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=upgrades-lifecycle.versioning-upgrade area=upgrades-lifecycle priority=16 tacit=true -->
