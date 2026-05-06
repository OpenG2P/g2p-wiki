---
title: Install WebSub
type: source
slug: source-gitbook-deployment-deployment-guide-install-websub
sources:
  - gitbook/deployment/deployment-guide/install-websub.md
related: []
tags:
  - deployment
  - websub
  - kafka
  - keycloak
  - helm
  - rancher
created: 2026-05-02T00:00:00.000Z
updated: 2026-05-02T00:00:00.000Z
confidence: high
source_hash: b6901cc84105e3ee04b84864c6e8e76be11b6e59760506550294193cef60e1f9
source_urls:
  - 'https://docs.openg2p.org/latest/deployment/deployment-guide/install-websub'
---
## Origin

GitBook deployment guide at `gitbook/deployment/deployment-guide/install-websub.md`, part of the OpenG2P deployment documentation.

## Summary

This page is a step-by-step installation and post-installation guide for the WebSub component within an OpenG2P Kubernetes environment managed via Rancher. WebSub is installed from the `openg2p-extras` Helm repository and must be connected to an existing Kafka service (Kafka bundled with WebSub is disabled). After installation, Keycloak realm roles must be assigned to the service account of the relevant OpenG2P client (Social Registry or PBMS) so that WebSub can publish events. Role names follow the convention `PUBLISH_<event_name>_ALL_INDIVIDUAL`.

## Key claims

- WebSub is available as a Helm chart from the `https://openg2p.github.io/openg2p-helm` repository (repository alias `openg2p-extras`).
- The bundled Kafka installation inside the WebSub chart must be disabled (`kafka.enabled: false`) because an existing Kafka service in the namespace is reused.
- The existing Kafka service name (e.g., `social-registry-kafka`) must be explicitly set via the `kafkaInstallationName` value in `values.yaml`.
- Post-installation requires assigning specific Keycloak realm roles to the service account of the OpenG2P client (`openg2p-sr-<ns>` for Social Registry, `openg2p-pbms-<ns>` for PBMS).
- The four default realm roles to assign are: `PUBLISH_WEBSUB_GROUP_CREATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_GROUP_UPDATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_INDIVIDUAL_CREATED_ALL_INDIVIDUAL`, `PUBLISH_WEBSUB_INDIVIDUAL_UPDATED_ALL_INDIVIDUAL`.
- Additional event roles follow the pattern `PUBLISH_<event_name>_ALL_INDIVIDUAL` and must be created and assigned as needed.

## Terminology introduced

- **WebSub** — an OpenG2P publish/subscribe component installed via Helm, used to relay events between modules.
- **kafkaInstallationName** — Helm values key that sets the name of the Kafka service WebSub should connect to.
- `PUBLISH_<event_name>_ALL_INDIVIDUAL` — naming convention for Keycloak realm roles that authorise event publishing through WebSub.

## Cross-references

- Rancher (Kubernetes management UI used for chart installation and service discovery)
- Kafka (message broker; an existing instance deployed with Social Registry or PBMS is reused)
- Keycloak (identity provider; realm roles and service accounts are configured here post-install)
- OpenG2P Social Registry module (primary consumer of WebSub events; Kafka service named `social-registry-kafka`)
- OpenG2P PBMS module (alternative consumer; service account `openg2p-pbms-<ns>`)
- OpenG2P Helm chart repository (`https://openg2p.github.io/openg2p-helm`)

## Notes for synthesis

- The guide assumes Rancher is the cluster management layer; no kubectl-based alternative is provided.
- The namespace placeholder `<ns>` in client names (`openg2p-sr-<ns>`, `openg2p-pbms-<ns>`) is not explained; synthesis of entity pages should note this dynamic naming convention.
- No version pins are mentioned for the WebSub chart; the exact chart version in use is unknown from this source alone.
