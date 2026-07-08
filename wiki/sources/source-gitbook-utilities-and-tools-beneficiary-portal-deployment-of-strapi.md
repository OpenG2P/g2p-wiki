---
title: Deployment of Strapi (Beneficiary Portal CMS)
type: source
slug: source-gitbook-utilities-and-tools-beneficiary-portal-deployment-of-strapi
sources:
  - gitbook/utilities-and-tools/beneficiary-portal/deployment-of-strapi.md
related:
  - entity-openg2p-deployment
tags:
  - strapi
  - cms
  - beneficiary-portal
  - kubernetes
  - deployment
created: 2026-06-09T00:00:00.000Z
updated: 2026-06-09T00:00:00.000Z
confidence: high
source_hash: 5d20f9d7adf46529d4bd1fb063defb843b0215fb2d85e66931714ad10700a5a7
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/deployment-of-strapi
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/deployment-of-strapi.md`, covering Strapi CMS deployment for the OpenG2P Beneficiary Portal UI.

## Summary

Strapi is used as the CMS for the Beneficiary Portal UI to manage dynamic content such as text, news, and announcements. Deployment targets Kubernetes and requires a PostgreSQL backend. All Kubernetes manifests (PVC, service, deployment, and Istio VirtualService) are maintained in an external GitHub repository (`shaketshubham/strapideploy`). Configuration is handled via environment variables in `deployment.yaml`, with secrets managed through Kubernetes Secrets or Rancher. CORS is configured via Strapi middleware to permit the portal frontend domain.

## Key claims

- Strapi serves as the CMS for the Beneficiary Portal UI, managing dynamic content (text, news, announcements).
- Deployment requires a PostgreSQL instance and a pre-built Docker image pushed to a container registry.
- Seven Kubernetes manifests cover PostgreSQL PVC, PostgreSQL service, PostgreSQL deployment, Strapi PVC, Strapi deployment, Strapi service, and an Istio VirtualService for external access.
- All manifests are hosted at `https://github.com/shaketshubham/strapideploy`.
- Eight environment variables must be configured: `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `APP_KEYS`, `JWT_SECRET`, and `NODE_ENV`.
- CORS is configured in `config/middlewares.js` (or via env vars); the example explicitly allows `https://portal.openg2p.org`.
- API connectivity is verified by hitting `/api/news` and expecting a JSON response.

## Terminology introduced

- **Strapi** — open-source headless CMS used to manage Beneficiary Portal content.
- **Beneficiary Portal UI** — the frontend portal for beneficiaries; Strapi serves its dynamic content layer.
- **VirtualService** — Istio resource used to expose Strapi externally within the Kubernetes cluster.

## Cross-references

- Beneficiary Portal (the UI that Strapi backs)
- OpenG2P Kubernetes cluster infrastructure
- Istio service mesh (VirtualService)
- PostgreSQL (backing database for Strapi)
- Rancher (referenced as an alternative env-var configuration surface)

## Notes for synthesis

- The manifest repository (`shaketshubham/strapideploy`) appears to be a personal GitHub account, not under the `openg2p` organisation — worth flagging as a potential governance/ownership gap.
- The guide is procedural and deployment-focused; it does not describe how Strapi content is modelled or how the Beneficiary Portal UI queries it (content types, API tokens, etc.).
- No versioning information is given for Strapi or the Docker image, making reproducibility unclear.
