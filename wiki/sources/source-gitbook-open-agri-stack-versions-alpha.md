---
title: 'OpenAgriStack Alpha: Modules and Source Code'
type: source
slug: source-gitbook-open-agri-stack-versions-alpha
sources:
  - gitbook/open-agri-stack/versions/alpha.md
related: []
tags:
  - open-agri-stack
  - alpha
  - release
  - modules
  - registries
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 255ea0d1a248d99fee4bdbd74786773397e67401b228ba428918860a2aca8d84
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/versions/alpha
---
## Origin

GitBook page at `gitbook/open-agri-stack/versions/alpha.md` in the OpenG2P documentation repository, describing the first Alpha release of OpenAgriStack.

## Summary

OpenAgriStack (OAS) Alpha was released on 2 November 2026 as the first version of the platform. It is status Alpha — end-to-end install and test pass, but features, APIs, and chart values may still change. The release bundles The Exchange (Composite, Partner Management, Consent Manager with partner portal), three reference registries (Farmer, Crop Sown, Livestock), and one use case (`loan-profile`). All modules are sourced from their `develop` branches; version tags will be applied after feedback. All modules are licensed under Mozilla Public License 2.0.

## Key claims

- OpenAgriStack Alpha was released on 2 November 2026.
- It includes The Exchange: Composite, Partner Management, and Consent Manager (with partner portal).
- Three reference registries are included: Farmer Registry (Agriculture Department, `trial` namespace), Crop Sown Registry (Crops Department, `dept1`), and Livestock Registry (Livestock Department, `dept1`).
- One use case is bundled: `loan-profile`.
- Install-time setup includes the Composite's key, its onboarding in each department's Partner Management, and the partner portal realm.
- Modules with their own Helm charts: Composite (`openg2p-agri-composite`), Commons (`openg2p-commons-base`, `openg2p-commons-services`), Farmer Registry, Crop Sown Registry, Livestock Registry.
- Modules installed and version-pinned by Commons Services: Partner Management, Consent Manager, Master Data, Audit Manager, IAM, Approval Workflow Engine (AWE), keycloak-init, Mock Identity System, and eSignet (from MOSIP).
- All modules use `develop`-branch builds; chart versions follow the `0.0.0-develop.NN` pattern and should be from the same day for a consistent install.
- All modules are open source under MPL-2.0.
- Per-module changelogs are published at `openg2p.github.io/versions/`.

## Terminology introduced

- **OpenAgriStack (OAS)** — the OpenG2P agricultural data-exchange platform; this document describes its first Alpha release.
- **The Exchange** — the central hub component of OAS, hosting the Composite, Partner Management, and Consent Manager.
- **Composite** — the OAS orchestration module, deployed to The Exchange; source at [`OpenG2P/open-agri-stack`](https://github.com/OpenG2P/open-agri-stack).
- **Commons Services** (`openg2p-commons-services`) — the chart that installs and pins the versions of shared services (Consent Manager, Partner Management, IAM, AWE, etc.).
- **loan-profile** — the single reference use case shipped in Alpha; a partner-facing use case consuming farmer data.
- **AWE (Approval Workflow Engine)** — handles approval workflows for registries.
- **keycloak-init** — handles Keycloak realm, client, and role provisioning at install time.
- **Mock Identity System** — a testing stub for a national identity system.
- **eSignet** — MOSIP's national-ID login component, integrated for authentication.

## Cross-references

- OpenAgriStack architecture overview (referenced as `../architecture/README.md`)
- OpenAgriStack deployment testing guide (referenced as `../deployment/testing.md`)
- OpenG2P Commons module ([`OpenG2P/commons`](https://github.com/OpenG2P/commons))
- Partner Management module ([`OpenG2P/partner-management`](https://github.com/OpenG2P/partner-management))
- Consent Manager module ([`OpenG2P/consent-manager`](https://github.com/OpenG2P/consent-manager))
- Farmer Registry ([`OpenG2P/farmer-registry`](https://github.com/OpenG2P/farmer-registry))
- Crop Sown Registry ([`OpenG2P/crop-sown-registry`](https://github.com/OpenG2P/crop-sown-registry))
- Livestock Registry ([`OpenG2P/live-stock-registry`](https://github.com/OpenG2P/live-stock-registry))
- Master Data Service ([`OpenG2P/master-data-service`](https://github.com/OpenG2P/master-data-service))
- Audit Manager ([`OpenG2P/audit-manager`](https://github.com/OpenG2P/audit-manager))
- IAM module ([`OpenG2P/iam`](https://github.com/OpenG2P/iam))
- Approval Workflow Engine ([`OpenG2P/awe`](https://github.com/OpenG2P/awe))
- keycloak-init ([`OpenG2P/keycloak-init`](https://github.com/OpenG2P/keycloak-init))
- Mock Identity System ([`OpenG2P/mock-id-system`](https://github.com/OpenG2P/mock-id-system))
- eSignet (`mosip/esignet`)
- OpenG2P versions/changelog index at `openg2p.github.io/versions/index.html`
- MPL-2.0 licence file (referenced as `../../license.md`)

## Notes for synthesis

- Module versions are not yet tagged; the `develop` branch is authoritative for Alpha. The version tagging step is explicitly deferred — synthesis of entity pages for individual modules should not treat any pinned version as stable.
- Commons Services is both a Helm chart and a version-pinning mechanism for downstream modules; this dual role is architecturally significant and worth capturing in an entity page for Commons.
- The source does not describe what the `loan-profile` use case does beyond its name; the architecture README (referenced but not ingested here) likely carries that detail.
- eSignet is the only module sourced from outside OpenG2P (MOSIP upstream); its version lifecycle is independent and follows MOSIP's release cadence, not OAS's.
- The namespace assignments (`trial` for Agriculture Department, `dept1` for Crops and Livestock) are concrete deployment details worth noting in deployment or entity pages.
