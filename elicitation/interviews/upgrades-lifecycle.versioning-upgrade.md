# Interview guide — `upgrades-lifecycle.versioning-upgrade`

> **Area:** Upgrades & lifecycle  ·  **Status:** partial  ·  **Priority:** 8  ·  **Tacit:** yes
> _Generated 2026-06-10 by `wiki elicit guide` (questions LLM-sharpened). Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does release versioning work and how is a live deployment upgraded safely?**

_Why it matters:_ Long-lived gov systems need repeatable, safe upgrades.

_Varies by:_ scale

## What the wiki already knows (don't re-explain this)

- **[[concept-openg2p-releases]]** (confidence: medium) — OpenG2P follows a convention where in-development builds carry version `0.0.0-develop` on the `develop` branch, and released builds drop the `-develop` suffix and adopt a semantic version number on a release branch. Helm chart versions and Docker image tags are kept in sync per product: a product's chart version matches the Docker image it pins. Charts are published to [[entity-openg2p-helm]] (a GitHub Pages Helm repository) as part of module CI/CD pipelines. Quality gates before a release combi
- **[[source-gitbook-releases-helm-charts]]** (confidence: high) — OpenG2P provides Helm charts for all its components to support Kubernetes-based deployment. Each major module (Social Registry, PBMS, SPAR, G2P Bridge) has a dedicated deployment repository containing its charts. All charts are published to a central public Helm repository at `openg2p.github.io/openg2p-helm`, with automated publishing via GitHub Actions and optional integration with Rancher Apps UI. Chart versioning follows a three-digit scheme that is independent of the Docker image version ins
- **[[source-gitbook-products-registry-registry-deployment-upgrade-guide]]** (confidence: low) — This page is a stub marked explicitly as "under development" with no substantive content yet published. It defines the intended structure for Registry upgrade documentation — covering a pre-upgrade checklist, Helm release upgrade steps, database migrations, post-upgrade verification, and a rollback procedure — but all sections are empty. The page cross-references the Registry versions index.

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. When you run `helm upgrade` on the Registry, at what point in the process do database migrations execute — init container, Helm hook, application startup — and if a migration fails partway through on a large beneficiary table, what is the exact recovery procedure?**

_Answer:_ 

**Q2. At what point in an upgrade sequence does rollback become unsafe or destructive — when can you still safely run `helm rollback`, and when is that no longer true? Walk through the state transitions that close the rollback window.**

_Answer:_ 

**Q3. What specific pre-upgrade checks would cause you to abort or delay before issuing `helm upgrade`? Give concrete thresholds — for example, replication lag, active ingest jobs in flight, pending change-requests, or disk headroom — not just categories.**

_Answer:_ 

**Q4. Describe one Registry upgrade that went wrong in a real or staging deployment: what broke, what was the first visible symptom, and what did you actually do to recover?**

_Answer:_ 

**Q5. Does a Registry upgrade require a full maintenance window, or can it be done as a rolling update with no user-facing downtime? At what deployment scale — record count, concurrent portal users, or ingest throughput — does that answer change?**

_Answer:_ 

**Q6. How do you detect and resolve drift between your site's custom Helm values overrides and a new chart version's changed or renamed defaults before applying the upgrade?**

_Answer:_ 

**Q7. What are the first three checks you run immediately after `helm upgrade` completes to confirm the upgrade is healthy, and what specific output, log line, or metric is your definitive go/no-go signal before closing the change window?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **scale**.

## Artifacts to attach (worth more than memory)

- [ ] an upgrade runbook from a real version bump

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=upgrades-lifecycle.versioning-upgrade area=upgrades-lifecycle priority=8 tacit=true -->
