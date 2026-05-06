---
title: Deployment of Strapi (Beneficiary Portal CMS)
type: source
slug: source-gitbook-utilities-and-tools-beneficiary-portal-deployment-of-strapi
sources:
  - gitbook/utilities-and-tools/beneficiary-portal/deployment-of-strapi.md
related: []
tags:
  - strapi
  - cms
  - beneficiary-portal
  - kubernetes
  - deployment
  - postgresql
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: 5d20f9d7adf46529d4bd1fb063defb843b0215fb2d85e66931714ad10700a5a7
source_urls:
  - >-
    https://docs.openg2p.org/latest/utilities-and-tools/beneficiary-portal/deployment-of-strapi
---
## Origin

GitBook page at `gitbook/utilities-and-tools/beneficiary-portal/deployment-of-strapi.md`, covering Strapi CMS deployment for the Beneficiary Portal UI.

## Summary

OpenG2P uses Strapi as the CMS for the Beneficiary Portal UI to manage dynamic content such as text, news, and announcements. Deployment is Kubernetes-based and requires a PostgreSQL instance plus a pre-built Docker image. All Kubernetes manifests (PVCs, services, deployments, and an Istio VirtualService) are maintained in a GitHub repository (`shaketshubham/strapideploy`). Environment variables including database credentials, `APP_KEYS`, and `JWT_SECRET` are passed via Kubernetes Secrets or Rancher environment variables. CORS is configured in `config/middlewares.js` to allow frontend domains such as `https://portal.openg2p.org`.

## Key claims

- Strapi serves as the CMS for the Beneficiary Portal UI, providing dynamic content (text, news, announcements).
- Deployment requires Kubernetes cluster access, correct namespace permissions, a PostgreSQL instance, and a Strapi Docker image in a container registry.
- Kubernetes manifests are maintained at `https://github.com/shaketshubham/strapideploy` and include: `postgres-pvc.yaml`, `postgres-service.yaml`, `postgres-deployment.yaml`, `pvc.yaml`, `deployment.yaml`, `service.yaml`, and `virtualservice.yaml`.
- Istio VirtualService (`virtualservice.yaml`) is used to configure external access to Strapi.
- Required environment variables in `deployment.yaml`: `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `APP_KEYS`, `JWT_SECRET`, `NODE_ENV`.
- Secrets may be managed via Kubernetes Secrets or Rancher environment variables.
- CORS configuration is done in `config/middlewares.js`; example allows `https://portal.openg2p.org`.
- API connectivity can be verified with `curl https://<your-strapi-domain>/api/news`.

## Terminology introduced

- **Strapi** — open-source headless CMS used by OpenG2P to power dynamic content in the Beneficiary Portal UI.
- **VirtualService** — Istio resource used to route external traffic to the Strapi service inside the cluster.
- **Beneficiary Portal UI** — the front-end portal for beneficiaries; uses Strapi as its content backend.

## Cross-references

- Beneficiary Portal (the UI component that consumes Strapi content)
- PostgreSQL (used as Strapi's database backend)
- Kubernetes / kubectl (deployment platform and tooling)
- Istio (service mesh providing VirtualService-based external routing)
- Rancher (mentioned as an alternative way to inject environment variables)

## Notes for synthesis

- The deployment repository (`shaketshubham/strapideploy`) is a personal GitHub account, not under `github.com/openg2p`. This may indicate the manifests are not yet in the official org — worth flagging when building an entity page for Beneficiary Portal.
- No versioning or image tag pinning strategy is documented; future synthesis should note this as a gap.
- No mention of how `APP_KEYS` or `JWT_SECRET` are generated or rotated.
