---
title: Registry Async Processing
type: concept
slug: concept-registry-async-processing
sources:
  - raw/repos/openg2p-registry-gen2-celery/README.md
  - raw/repos/openg2p-registry-gen2-core/README.md
  - raw/repos/openg2p-registry-gen2-deployment/README.md
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/Chart.yaml
  - >-
    raw/repos/openg2p-registry-gen2-deployment/charts/openg2p-registry/templates/db-seed/job.yaml
related:
  - entity-openg2p-registry-gen2-celery
  - entity-openg2p-registry-gen2-core
  - entity-openg2p-registry-gen2-deployment
  - entity-openg2p-registry-gen2-apis
  - concept-partner-data-ingestion
  - concept-functional-id-generation
  - source-gitbook-platform-architecture-async-processes-tech-architecture
tags:
  - registry
  - gen2
  - async
  - celery
  - background-processing
  - architecture
created: 2026-05-05T00:00:00.000Z
updated: 2026-05-05T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-celery/blob/23b159e7616d2207e976d8f79a40eac55ecdaed3/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-core/blob/825743f3e915676030502ecfd7082f0f34ca83f6/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/README.md
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/openg2p-registry-gen2-deployment/blob/a535f89e8ec52b9d62fcc5fca40b91d42a814a4c/charts/openg2p-registry/templates/db-seed/job.yaml
---
## Definition

OpenG2P Registry Gen2 uses two distinct asynchronous processing systems that both follow the Celery Beat+Worker topology but serve different concerns and are deployed from separate repositories. The first is the deterministic ingestion pipeline inside [[entity-openg2p-registry-gen2-core]]: two Beat services drive staged processing of partner payloads through explicit `PENDING → PROCESSED` state machines, enabling independent scaling and throttling per pipeline stage. The second is the general-purpose background task system in [[entity-openg2p-registry-gen2-celery]]: a singleton Celery Beat scheduler emits periodic tasks (bulk imports, sync jobs, notifications, scheduled cleanup) onto a broker queue, consumed by a horizontally scalable worker pool. These two systems are independently deployable — the deployment chart ([[entity-openg2p-registry-gen2-deployment]]) manages them as separate Kubernetes Deployments — but whether they share a broker and Celery application context is not confirmed in available sources.

See also: [[source-gitbook-platform-architecture-async-processes-tech-architecture]].

## Where it appears

- [[entity-openg2p-registry-gen2-celery]] — the standalone Celery Beat + Worker deployment for general registry tasks.
- [[entity-openg2p-registry-gen2-core]] — the ingestion pipeline's two internal Beat services and their worker pools; the partner ingest flow is entirely asynchronous past the initial HTTP write.
- [[entity-openg2p-registry-gen2-deployment]] — deploys `celery-beat-producer` and `celery-worker` as separate, independently scalable Deployments; these pods exclude them from the DB Seed startup health-check (they expose no `/ping` endpoint).
- [[entity-farmer-registry]], [[entity-national-social-registry]] — inherit the full Celery topology from the base chart.

## Variants and decisions

**Why two Beat+Worker systems rather than one?** The ingestion pipeline in [[entity-openg2p-registry-gen2-core]] has a fixed, ordered stage structure with table-backed state: each stage polls for `PENDING` records in its staging table. This is deterministic and stateful by design. The [[entity-openg2p-registry-gen2-celery]] system handles open-ended periodic tasks where the schedule and task catalogue evolve independently of the pipeline. Keeping them in separate repos allows each to be versioned and scaled independently — the worker pool for ingestion can be scaled based on ingest queue depth without redeploying the general Celery workers.

**Beat as a singleton.** Celery Beat must run as a single process per Celery application to avoid duplicate task scheduling. The deployment chart's `celery-beat-producer` Deployment is effectively a singleton (scaling it to >1 replica would cause duplicate emissions). Workers are the horizontally scalable component.

**DB Seed exclusion from health checks.** The DB Seed post-install Job waits for all enabled API services' `/ping` endpoints before loading SQL. Celery Beat and Worker are excluded — they expose no HTTP endpoint — and are assumed ready once the API tier is healthy. This means Celery-dependent features (async tasks dispatched immediately at startup) have a brief window during which the workers may not be running. This is an accepted trade-off: the DB Seed job itself does not dispatch Celery tasks.

**Broker and backend.** The deployment chart wires Redis as the Celery result backend and broker (Redis sub-chart, conditional). RabbitMQ is referenced in base chart documentation for the domain wrappers but appears to be an alternative configuration. The authoritative broker/backend choice is in the Helm values, not confirmed solely from structural files.

**The ingestion pipeline's async stages vs Celery.** The ingestion pipeline Beat workers (in `registry-gen2-core`) drive progress by polling staging tables, not by emitting Celery tasks to a queue in the traditional sense — or they may emit Celery tasks backed by the same broker. The distinction is not unambiguous from available sources; this is flagged as a gap.

## Related concepts

- [[concept-partner-data-ingestion]] — the ingestion pipeline is the primary consumer of the deterministic Beat+Worker stages.
- [[concept-functional-id-generation]] — functional ID assignment runs as an asynchronous two-stage pipeline, likely relying on Celery worker infrastructure.
