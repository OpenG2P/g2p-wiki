---
title: Post-Install Workflow — Building a Registry Guide
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-building-a-registry-guide-to-building-a-registry-post-install-workflow
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/post-install-workflow.md
related:
  - entity-openg2p-deployment
tags:
  - registry
  - deployment
  - post-install
  - helm
  - db-seed
  - verification
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: f29a50c8a0717dad5ceb09ae2124e51a41b5a16d8addaefb0b8cd52b5f4f50b8
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/post-install-workflow
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/building-a-registry/guide-to-building-a-registry/post-install-workflow.md`, part of the OpenG2P Registry developer zone guide for building domain-specific registry extensions.

## Summary

This page is a domain-specific post-install verification checklist for operators who have just completed `helm install` of an OpenG2P registry deployment. It assumes platform commons (Keycloak realm with OIDC client, Postgres, RabbitMQ, MinIO, and ingress) are already provisioned — the checklist does not cover those. The document traces the install sequence: API pods migrate schema first, then a post-install `db-seed` Kubernetes Job loads metadata SQL, optional sample data, and optional MinIO templates. Verification proceeds through five ordered stages: db-seed Job log inspection, infrastructure pod health checks, staff portal functional tests (register dropdown → record view → change request create/approve), ingestion smoke tests (if enabled), and score/dedup validation (if enabled). The document also tabulates environment toggle values operators should document per environment, and enumerates common failure symptoms with probable causes.

## Key claims

- The db-seed Job runs as a Helm post-install hook and waits for init containers to confirm Postgres is up and APIs respond on `/ping` before executing.
- The db-seed Job uses `psql -v ON_ERROR_STOP=0`, which means a failed SQL script logs an error but does **not** fail the Job — the full log must be read, not just Job status.
- Three controlled log lines confirm db-seed outcomes: `meta-data scripts completed`, `sample data scripts completed` (or `Skipping sample data`), and `Uploading N template(s)` (or `Skipping template upload`).
- The staff portal functional test sequence is ordered: register dropdown → open record → view/edit sections → create change request → approve CR → (optionally) child TABLE rows → (optionally) partner ingest smoke test.
- The success criterion for the deployment is: db-seed Job completed cleanly, application pods healthy, and at least one change request can be created and approved in the staff portal.
- The `celery-beat-producer` pod must be running or pipelines stall; stuck `PENDING` rows indicate beat pod failure, RabbitMQ connectivity issues, or celery worker errors.
- For ingestion: each `g2p_registry_documents.document_store_id` must have a matching MinIO object, and the enricher class name in SQL must match the exported Python class exactly.
- `dbSeed.loadSampleData` should be `false` in production and `true` in demo/dev environments.

## Terminology introduced

- **db-seed Job** — Kubernetes post-install Job that loads metadata SQL, sample data SQL, and MinIO templates into a freshly deployed registry instance.
- **Platform commons** — shared infrastructure components (Keycloak, Postgres, RabbitMQ, MinIO, ingress) assumed pre-provisioned before domain-specific post-install steps begin.
- **loadSampleData** — Helm value controlling whether demo rows are seeded into the database.
- **loadTemplates** — Helm value controlling whether Jinja2 (`.j2`) templates are uploaded to MinIO during db-seed.
- **`G2PRegister{Mnemonic}`** — naming pattern for domain-specific Python register classes; the mnemonic in SQL and Python must match exactly.
- **`validate_domain_attributes`** — validation step that fails if the mnemonic factory returns `None`, indicating a missing or misnamed class export.

## Cross-references

- Keycloak (IAM/OIDC provider for staff portal authentication)
- Postgres (database for schema migrations and metadata)
- RabbitMQ (message broker for Celery task queuing)
- MinIO (object storage for document templates)
- OpenG2P Registry staff portal API (`{release}-staff-portal-api`)
- OpenG2P Registry partner API (`{release}-partner-api`)
- Celery beat producer (`{release}-celery-beat-producer`) and worker (`{release}-celery-worker`)
- `g2p_register_definitions` table (drives the register dropdown in the staff portal)
- `g2p_register_scores` table (stores computed scores)
- `G2PIdGeneratorService` (functional ID generation, configured via `idgenerator.idGenerator.appConfig.idTypes` Helm value)
- Ingestion and outgestion guide (referenced for the ingestion verification steps)

## Notes for synthesis

- The `ON_ERROR_STOP=0` behaviour of db-seed is a significant operational gotcha — entity pages for the registry core or db-seed should flag this explicitly.
- The checklist is exclusively for domain-extension deployments; it explicitly defers platform-commons setup (Keycloak user/permission configuration) to a separate assumed-ready layer. Synthesis should not conflate these concerns.
- The success definition ("at least one change request can be created and approved") is a concrete, testable acceptance criterion for any entity page covering registry deployment readiness.
- The ordered staff portal test flow implicitly reveals the data dependencies: register definitions must exist before records can be opened, and change request approval must work before child TABLE sections or ingestion are meaningful to test.
