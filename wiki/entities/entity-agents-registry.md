---
title: Agents Registry
type: entity
slug: entity-agents-registry
commit_sha: c031adc92e42c8c6f9817185c5bd1d03bc2f2933
sources:
  - raw/repos/agents-registry/README.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md
  - raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml
  - >-
    raw/repos/agents-registry/helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg
  - >-
    raw/repos/agents-registry/helm/openg2p-agents-registry/templates/vc-card-templates-configmap.yaml
  - raw/repos/agents-registry/helm/openg2p-agents-registry/questions.own.yaml
related: []
tags:
  - registry
  - agents
  - agriculture
  - field-agents
  - openg2p-registry
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: medium
source_urls:
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/README.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/Chart.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/app-readme.md
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/values.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/templates/vc-card-templates-configmap.yaml
  - >-
    https://github.com/OpenG2P/agents-registry/blob/c031adc92e42c8c6f9817185c5bd1d03bc2f2933/helm/openg2p-agents-registry/questions.own.yaml
input_hash: 2dccf4981e0af2105d1cb94b4e04ee56c9cc85fa7ba0b03b4f75113b089c4d90
---
## Purpose

Agents Registry is an OpenG2P reference registry for field agents in agricultural programs — extension agents, development agents, and animal health workers. It tracks who these agents are, what areas and service points they are assigned to, their qualifications, and their training records. It is built as a deliberately thin values overlay on the shared openg2p-registry platform chart: this repository contributes no Kubernetes templates of its own, only the agents domain configuration (image tags, the agriculture Master Data setup, an AWE policy sample, and an SVG credential card template). The platform chart provides all deployment, API, and seed machinery. The registry is not shared with external data partners; it is designed to receive records from other systems (learning platforms, existing agent management tools) but not to publish agent data outward through the exchange.

## Public surface

The entire API surface is inherited from the openg2p-registry platform. This registry deploys the standard multi-tier structure: a staff API for program staff managing agent records, a partner API for authenticated inbound data ingestion, a Registry Connector gateway (ODK Central, webhooks, event buses), and an optional Agent Portal API for credential issuance (off by default). Consent enforcement is explicitly disabled; partner signature validation remains on so inbound data sources are still authenticated.

No OpenAPI spec or controller code is present in this repository's structural files. The API surface definition lives in the openg2p-registry platform. The only API-level distinction visible here is the absence of consent paths — the registry checks partner signatures but never calls the Consent Manager.

## Data model

Two registers in one deployment:

- **Agent register** — the primary record: an agent with an 8-digit functional ID, linked to a person and national ID, with employment details, an operational assignment (a geographic area and a named service point), a service status, and a set of specializations and qualifications. All coded fields (`AGENT_*`) come from the country pack's agriculture domain in Master Data, read live via API — this database holds no local copy.
- **AgentTraining activity register** — a log of trainings completed and certifications awarded per agent, written by the Celery worker. Carries a per-agent summary.
- **agent_vc_view** — a database view assembled by db-seed over existing Agent columns, projecting the claims needed to populate a credential card (name, ID, DOB, gender, position, service point, assigned area). Created unconditionally by db-seed; only queried when the Agent Portal API is enabled.

The assignment relationship (agent → geographic area and service point) references entities managed elsewhere, not stored in this registry's tables. Version history of every agent record change is preserved by AWE's change-request log rather than by versioned rows in this database.

See [`raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/app-readme.md) for the domain vocabulary, and the openg2p-registry platform's migration files for the actual schema.

## Rationale

The "thin package" chart architecture — zero templates, values overlay only — is a deliberate choice to track the openg2p-registry platform version without forking infrastructure. Every deployment, service, ingress, Keycloak wiring, and seed job is owned by the subchart. The agents-registry repository contributes only domain meaning: its image variants, the Master Data domain selector, the AWE approval policy seeds, and the credential card artwork. Upgrading the platform subchart version automatically updates all infrastructure; agents-domain changes (a new qualification field, a card redesign) remain isolated in this repo.

Consent enforcement is off by design because agents are institutional records managed by program staff, not user-consented data shared with external partners. Partner signature validation is kept on because the registry is designed to accept data in from external systems (a learning platform recording trainings, an existing agent management system exporting records) and needs to authenticate those sources.

The Agent Portal API (VC issuance) is disabled by default because it requires a non-trivial infrastructure stack: Inji Certify, the `agent` Keycloak realm, and eSignet for agent authentication. The gating flag means a single values override unlocks the full issuance path without code changes, once that infrastructure is in place. The credential card photo slot is intentionally left blank in Phase 1 — the SVG template preserves the layout frame so a later phase can populate it without redesigning the card.

The IAM registration Job runs as a standard Job rather than a Helm hook, following the same pattern as other registries (Farmer Registry, CSR), to avoid Rancher failing the entire release when it skips post-install hooks.

## State and lifecycle

Agent records carry an AWE-driven change lifecycle:

- Every change to an agent record (transfers, status changes, qualification or assignment updates) is submitted as a **change request** and routed through AWE for approval before taking effect. The version history maintained by AWE makes every transfer and status change auditable.
- AWE is wired at install time: db-seed writes this release's callback secret to the shared AWE database in commons-services. In production, approval policies are configured in AWE's admin portal; sample policies and demo approvers (`alex.carter`, `nina.patel`) are seeded only when `loadSampleData: true`.
- **Service status** values are encoded as `AGENT_*` Master Data lists (not enumerated in this repo's source files). The status is a coded field on the Agent record; transitions are enforced by the approval workflow, not by application-layer state machine logic visible here.

AgentTraining records have no AWE step — they are written directly by the Celery worker (or by sample tasks) and require no approval.

## Dependencies

**Internal (OpenG2P stack):**
- openg2p-registry platform chart (version 1.3.3-rc.932 at this commit) — provides all templates, API controllers, AWE integration, seed machinery, and smoke-check harness
- Master Data service (agriculture domain with `geoSeed.domains: [agriculture]`) — all `AGENT_*` coded fields read live via API; must be installed and seeded before the agents registry is usable
- Shared AWE in commons-services — change-request and approval workflows; db-seed writes the callback secret at install
- Registry Connector (bundled in the platform) — ingestion gateway for ODK Central, webhooks, event buses into the partner API

**External infrastructure:**
- commons-postgresql — primary database, one database per release
- commons Garage (S3-compatible) — object storage; also signs document links opened by portals; must be reachable by browsers
- Keycloak / IAM — IAM registration runs as a standard Job at install
- Inji Certify + eSignet — required only when `agentPortalApi.enabled: true`; not part of a default deployment

## Cross-layer flows

- Agent intake and change-request approval via AWE (staff submits change → AWE routes for approval → record updated) — no flow page exists yet
- Inbound ingestion from external systems via Registry Connector or partner API (learning platform pushes training records, existing agent system exports to partner API) — no flow page exists yet
- Agent credential issuance via Agent Portal API (agent authenticates via eSignet → portal fetches agent_vc_view → Inji Certify signs credential → card rendered as PDF) — no flow page exists yet

## Deployment shape

A single Helm release deploys: staff API, partner API, Registry Connector, Celery worker, Celery Beat scheduler, db-seed Job, and staff UI. The Agent Portal API and Agent Portal UI are opt-in (disabled by default) and add two more pods plus a VC card templates ConfigMap. There is no beneficiary portal (explicitly disabled; agents are managed by staff, not self-registered).

The chart owns no Kubernetes templates — all manifests are rendered by the openg2p-registry subchart. This repository contributes five custom image repositories (`-staff-api`, `-partner-api`, `-celery`, `-db-seed`, `-agent-portal-api`) plus optional `-staff-ui`, `-agent-portal-ui`, and `-agent-portal-api` UI images; an 8-digit Agent ID pool; the agriculture domain Master Data configuration; and the SVG credential card artwork shipped as a ConfigMap.

See [`raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/values.yaml) for the full configuration surface.

## Where to read deeper

- [`raw/repos/agents-registry/helm/openg2p-agents-registry/Chart.yaml`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/Chart.yaml) — dependency declaration and the thin-package architecture note
- [`raw/repos/agents-registry/helm/openg2p-agents-registry/values.yaml`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/values.yaml) — full config overlay: images, ID pool, consent flags, portal switches, VC prerequisites, sample data toggles
- [`raw/repos/agents-registry/helm/openg2p-agents-registry/app-readme.md`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/app-readme.md) — domain vocabulary: what an Agent record and AgentTraining record contain
- [`raw/repos/agents-registry/helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg`](https://github.com/OpenG2P/agents-registry/blob/develop/helm/openg2p-agents-registry/files/pdf-templates/agent-card.svg) — VC credential card template with all claim placeholders and their source (agent_vc_view)
