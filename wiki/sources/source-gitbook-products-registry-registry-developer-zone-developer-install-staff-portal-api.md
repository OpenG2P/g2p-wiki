---
title: Staff Portal API — Developer Install
type: source
slug: >-
  source-gitbook-products-registry-registry-developer-zone-developer-install-staff-portal-api
sources:
  - >-
    gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md
related: []
tags:
  - registry
  - staff-portal
  - developer-install
  - local-setup
  - api
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: b3bac7d6db088db61719bbc71ba072bb61277f1bc6174c6250da6042c4c6f739
source_urls:
  - >-
    https://docs.openg2p.org/latest/products/registry/registry/developer-zone/developer-install/staff-portal-api
---
## Origin

GitBook page at `gitbook/products/registry/registry/developer-zone/developer-install/staff-portal-api.md` — a developer install guide for running the OpenG2P Registry Staff Portal API locally on a Linux machine.

## Summary

This guide walks a developer through standing up the Registry Staff Portal API on a local Linux machine. It covers system preparation, PostgreSQL setup, cloning the `registry-platform` repo, installing Python dependencies into a virtualenv, and configuring the service via a `.env` file. The API is composed of several PyPI packages (`openg2p-fastapi-common`, `openg2p-registry-core`, `openg2p-registry-extensions`, `openg2p-registry-staff-portal-api`) and is served via Gunicorn with a Uvicorn worker on port 8002. The `.env` surface reveals two separate databases (a master-data DB and a main registry DB), Redis for auth session storage, Keycloak for OAuth client identity, an S3-compatible object store for documents and templates, and an AWE (Approval Workflow Engine) webhook integration.

## Key claims

- The Staff Portal API requires Python 3, Git, and PostgreSQL as prerequisites.
- The source repository is `github.com/OpenG2P/registry-platform`, under `apis/openg2p-registry-staff-portal-api`.
- The service is installed as a PyPI package (`openg2p-registry-staff-portal-api`) alongside `openg2p-registry-core` and `openg2p-registry-extensions`.
- Two PostgreSQL databases are needed: a master data DB (default name `commons_services_master_data`) and the main registry DB (default name `registry`), configured on separate ports (5432 and 5434 respectively in the sample `.env`).
- Authentication is delegated to an IAM provider (Keycloak), with Redis used as the transaction/session store backend; the Keycloak client ID is `registry-staff-portal`.
- Document and template storage uses an S3-compatible endpoint (the sample references `commons-garage` on port 3900).
- AWE (Approval Workflow Engine) integration is enabled via webhook callbacks; the HMAC secret, callback URL, and base URL are all configurable.
- The API server is started with Gunicorn + UvicornWorker on `127.0.0.1:8002`; OpenAPI docs are available at `/docs`.
- Cookie-based auth config includes `httponly`, `secure`, `domain`, `max_age`, and `path` settings, suggesting a browser-facing frontend consumes the API.

## Terminology introduced

- **AWE (Approval Workflow Engine)** — an external workflow service integrated via HMAC-signed webhooks; handles approval/decision callbacks for the staff portal.
- **commons-garage** — the default S3-compatible object storage service in the OpenG2P commons stack, running on port 3900.
- **commons_services_master_data** — the shared master-data database shared across commons services, distinct from the registry's own DB.
- **openg2p-registry-staff-portal-api** — the PyPI package name for the Staff Portal API component.
- **UvicornWorker** — the async ASGI worker class used with Gunicorn to serve the FastAPI-based API.

## Cross-references

- Registry Staff Portal API (entity)
- OpenG2P Registry Core (`openg2p-registry-core`)
- OpenG2P Registry Extensions (`openg2p-registry-extensions`)
- Keycloak / IAM service (authentication provider)
- Approval Workflow Engine (AWE)
- OpenG2P Commons deployment (master-data DB, S3/commons-garage)
- Redis (session/transaction store)

## Notes for synthesis

- The `.env` sample uses port 5434 for the main registry DB and 5432 for master-data — this is non-standard and worth flagging for the entity page; a developer following this guide with a default PostgreSQL install may need to configure a second instance or port.
- The AWE integration config (`AWE_BASE_URL`, `AWE_DEFAULT_CALLBACK_URL`) references `dev.openg2p.org` hostnames, confirming AWE is treated as an external service rather than an embedded library.
- The guide does not cover database migrations or seeding; synthesis of the entity page should note this gap and point at any migration tooling in the repo.
- The `REGISTRY_STAFF_PORTAL_API_OPENAPI_ROOT_PATH=/` env var suggests the API may be deployed behind a reverse proxy with a path prefix in production, which differs from the local dev setup.
