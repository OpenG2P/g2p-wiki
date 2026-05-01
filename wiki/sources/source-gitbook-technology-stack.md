---
title: Technology Stack — Social Registry
type: source
slug: source-gitbook-technology-stack
sources: [gitbook/products/registry/registry/social-registry/developer-zone/technology-stack.md]
related: []
tags: [social-registry, technology-stack, infrastructure, developer]
created: 2026-05-01
updated: 2026-05-01
confidence: high
---

## Origin

GitBook developer-zone page at `gitbook/products/registry/registry/social-registry/developer-zone/technology-stack.md`, listing every technology and tool used by the OpenG2P Social Registry.

## Summary

The source is a structured table enumerating the full technology stack of the OpenG2P Social Registry. It covers the operating system (Ubuntu Server 22.04), the core application framework (Odoo 17.0 with Python 3.5+), REST API layer (FastAPI), and persistence (PostgreSQL). Beyond the application tier, the stack includes data streaming (Debezium, Kafka), analytics and reporting (OpenSearch, Apache Superset), offline data collection (ODK), form authoring (FormIO Builder and Renderer), object storage (MinIO), identity/authentication (eSignet as OIDC provider, MOSIP ID Generator), deployment infrastructure (Docker, Kubernetes, Rancher), observability (Prometheus, Grafana), and ancillary services (Nginx, ix.ai SMTP). The majority of components are Apache 2.0 or similarly permissive open-source licenses; Odoo is LGPL, MinIO is AGPL 2.0, and Grafana is AGPL 3.0.

## Key claims

- Social Registry runs on Ubuntu Server 22.04.
- The business application layer is Odoo 17.0 (LGPL), developed in Python 3.5+.
- FastAPI provides the REST API surface (MIT license).
- PostgreSQL is the primary database (BSD 2-clause license).
- eSignet serves as the OIDC provider (MPL 2.0).
- OpenSearch provides analytics capability (Apache 2.0).
- Apache Superset provides reporting (Apache 2.0).
- Debezium is used for data streaming (Apache 2.0).
- Kafka is used for message queuing (Apache 2.0).
- ODK is used for offline data collection (Apache 2.0).
- MinIO provides S3-compatible object storage (AGPL 2.0).
- FormIO Builder (OSL 3.0) and FormIO Renderer (MIT) handle forms.
- Deployment uses Docker, Kubernetes, and Rancher (all Apache 2.0).
- Prometheus (Apache 2.0) and Grafana (AGPL 3.0) cover monitoring.
- Nginx is used as a web proxy (BSD).
- MOSIP ID Generator handles ID generation (MPL 2.0).
- OpenG2P uses GitHub on its free plan for source code management.

## Terminology introduced

- **eSignet** — OIDC provider integrated with Social Registry for authentication.
- **Debezium** — data streaming component used within the Social Registry stack.
- **FormIO Builder / FormIO Renderer** — two distinct FormIO components used for form authoring and rendering respectively.
- **MOSIP ID Generator** — component responsible for ID generation within the stack.

## Cross-references

- Social Registry (the product this stack supports)
- MOSIP (referenced via the MOSIP ID Generator component)
- eSignet (referenced as the OIDC provider)
- ODK (Open Data Kit, referenced for offline data collection)
- OpenSearch (analytics)
- Apache Superset (reporting)
- Debezium (data streaming)
- Kafka (queuing)
- MinIO (object storage)

## Notes for synthesis

- Version numbers are omitted for most components except Ubuntu Server (22.04), Odoo (17.0), and Python (3.5+); entity pages should not assume specific versions for the unlisted components.
- The Python minimum version listed (3.5+) is notably old; modern Odoo 17 requires Python 3.10+. This may be a documentation lag worth flagging in the Social Registry entity page.
- The table does not indicate which components are optional vs. mandatory for a minimal deployment; synthesis passes should treat all listed items as the full intended stack without inferring deployment subsets.
