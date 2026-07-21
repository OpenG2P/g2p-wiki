# Interview guide — `application-config.db-seed-sequencing`

> **Area:** Application configuration (Helm / commons / values)  ·  **Status:** partial  ·  **Priority:** 16  ·  **Tacit:** yes
> _Generated 2026-07-21 by `wiki elicit guide`. Fill the answers inline, attach the artifacts, hand back for synthesis._

## What we're trying to learn

**How does db-seed sequencing (wait-for-ping init chain) work and fail?**

_Why it matters:_ Seed ordering failures block first boot.

_Varies by:_ environment

## What the wiki already knows (don't re-explain this)

- **[[source-gitbook-products-registry-farmer-registry-deployment-data-seeding]]** (confidence: high) — The Farmer Registry ships a dedicated `db-seed` Docker image that seeds a working registry at install or upgrade time. Seed data is split across three sources: shared demography (persons, households, geo, images) fetched from the `openg2p/openg2p-data` repo at image build time; farmer-domain JSON files committed in this repo; and SQL/Jinja2 templates from the `farmer-extension` package. The demography half is registry-agnostic and shared with other registries (e.g. the National Social Registry),
- **[[source-gitbook-products-registry-registry-design-meta-data-seeding]]** (confidence: high) — Every OpenG2P Registry deployment requires a meta data seeding step that runs after application pods are up and database tables have been created. The seed data lives in the `openg2p-registry-gen2-extensions` repository, organised per registry variant (farmer, family, etc.) into a mandatory `configurations/` folder and an optional `sample_data/` folder. A lightweight Docker image (based on `postgres:16-alpine`) is built automatically by CI for each variant and contains the SQL scripts plus an en
- **[[source-gitbook-deployment-deployment-guide-aws-domain-mapping-on-aws-route53]]** (confidence: low) — This document is an incomplete, work-in-progress guide on mapping domain names using AWS Route53 for OpenG2P deployments. It briefly introduces Route53 as a scalable DNS web service that translates domain names to IP addresses and integrates with other AWS services. The procedural content covers only the first two steps: navigating to the Route53 console and selecting a hosted zone (creating one if it does not exist), and clicking "Create Record" to map according to the environment domain. No fu

> The above is the **codified** layer. We need the **experiential** layer it can't carry: rationale, thresholds, failure modes, and what varies site-to-site.

## Open questions (please answer)

**Q1. What db-seed / ORM-migrate ordering issues have you debugged?**

_Answer:_ 

## Variation to probe

For each answer above, note how it changes across: **environment**.

## Artifacts to attach (worth more than memory)

- [ ] db-seed logs/config from a real failure

## Why this surfaced (evidence)

- _(research-queue)_ tables-version-history
- _(contradictions)_ g2p-bridge-helm-chart-github-pages-vs-gitlab
- _(contradictions)_ iam-authtransaction-redis-vs-postgres

## How to return this

Fill the answers and check off any artifacts you can share (attach or link them). Then hand this file back — it will be synthesised into a `lessons/proposed/` page (PII-scrubbed, confidence-scored), reviewed, and promoted into the wiki the Advisor reads.

<!-- meta: cell=application-config.db-seed-sequencing area=application-config priority=16 tacit=true -->
