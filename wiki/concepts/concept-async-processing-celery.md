---
title: Async Processing with Celery
type: concept
slug: concept-async-processing-celery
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
  - concept-registry-gen2-architecture
  - concept-openg2p-stack
tags:
  - celery
  - async
  - background-processing
  - beat
  - worker
  - pipeline
created: 2026-05-09T00:00:00.000Z
updated: 2026-05-09T00:00:00.000Z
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

OpenG2P Registry Gen2 uses Celery for all asynchronous background processing. The consistent pattern across all deployments is: a **Celery Beat** process runs the periodic task scheduler, and one or more **Celery Worker** processes execute the emitted tasks. Both run from the **same Docker image**, with the process mode selected by environment variable — not separate images. This single-image dual-mode approach simplifies image management while allowing Beat and Worker to be deployed as separate Kubernetes Deployments and scaled independently. The staging table `PENDING` status in the registry database serves as a durable inter-stage queue between pipeline stages ([[entity-openg2p-registry-gen2-core]]).

## Where it appears

- [[entity-openg2p-registry-gen2-celery]] — the dedicated async infrastructure repository for the Registry Gen2 stack
- [[entity-openg2p-registry-gen2-core]] — the two-stage ingestion pipeline driven by Beat+Worker pairs
- [[entity-openg2p-registry-gen2-deployment]] — deploys `celery-beat-producer` and `celery-worker` as separate independently-toggleable Kubernetes Deployments
- [[source-gitbook-platform-architecture-async-processes-tech-architecture]] — platform-level async processes architecture (diagram only; textual content not available from ingested snapshot)

## Variants and decisions

**Two-stage pipeline in Registry Gen2 Core:**
The ingest pipeline uses two independent Beat+Worker pairs operating on sequential staging tables:
- **Stage 1**: Beat Service 1 polls for `PENDING` `IncomingRawData` records → emits to Worker → Worker classifies (resolves `register_id` and `operation_id`) → writes `IncomingClassifiedData` with `PENDING` status.
- **Stage 2**: Beat Service 2 polls for `PENDING` `IncomingClassifiedData` records → emits to Worker → Worker enriches (optionally via `IncomingPayloadEnricher`), applies `IncomingTemplate` Jinja transformation, then calls the Changerequest Controller to persist into the registry.

Each stage can be scaled and throttled independently. A record must complete Stage 1 before Stage 2 can begin — the classified staging table is the gate ([[entity-openg2p-registry-gen2-core]]).

**Broker choice**: The Helm umbrella chart includes a Redis sub-chart (version 19.6.4, conditional) as the default Celery broker. RabbitMQ is also referenced in some entity descriptions. The production broker choice is deployment-specific; the `condition` guard on the Redis sub-chart allows operators to substitute an external broker.

**No HTTP surface**: Celery components expose no HTTP endpoint. The db-seed job's startup health-check loop explicitly excludes Celery Beat and Worker from its `/ping` polling, treating them as ready when the API services are up ([[entity-openg2p-registry-gen2-deployment]]).

**Independent scaling**: Beat and Worker run as separate Kubernetes Deployments; Worker replica count can be increased without restarting Beat. HPA (Horizontal Pod Autoscaler) resources are defined for the three API Deployments; whether HPA is also configured for Celery Worker is not confirmed in ingested sources.

**Dedicated repository**: `openg2p-registry-gen2-celery` is a separate repository from `gen2-core` and `gen2-apis`, enabling the async processing layer to be versioned and deployed independently of the HTTP tier. This is particularly useful when job load is variable or when workers need different resource profiles (CPU, memory, concurrency) from web processes ([[entity-openg2p-registry-gen2-celery]]).

## Related concepts

- [[concept-registry-gen2-architecture]]
- [[concept-openg2p-stack]]
- [[concept-openg2p-modules]]
