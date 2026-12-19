---
title: OpenAgriStack Deployment README
type: source
slug: source-gitbook-open-agri-stack-deployment-readme
sources:
  - gitbook/open-agri-stack/deployment/README.md
related: []
tags:
  - open-agri-stack
  - deployment
  - kubernetes
  - rancher
  - helm
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 913500020d3ae3654ee05558cc0e84b450f46cfd50e426950058f8d585061756
source_urls:
  - 'https://docs.openg2p.org/latest/open-agri-stack/deployment'
---
## Origin

GitBook page at `gitbook/open-agri-stack/deployment/README.md` — the top-level deployment guide for OpenAgriStack (OAS).

## Summary

OpenAgriStack is installed via OpenG2P Helm charts through Rancher. The guide describes an example topology of one Kubernetes cluster with three namespaces — two department namespaces (each running Commons Base, Commons Services, and their registries) and one Exchange namespace (running Commons Base, Commons Services, and the Composite). Each namespace is treated as a separate organisation; cross-namespace calls happen only via public hostnames through the ingress. The four install steps are: registries in department namespaces, Exchange in its own namespace, Partner Management policies to release registry data to the Composite, then a test run. Several settings (Composite partner ID, consent token issuer, data controller names, subject ID types, purposes, Exchange domain) must be coordinated across all installs, though the defaults already agree.

## Key claims

- OAS is installed from OpenG2P Helm charts via Rancher; every chart (Commons Base, Commons Services, each registry, the Composite) follows the same Rancher install procedure.
- Each organisation requires its own namespace because each has its own Commons stack; cross-namespace communication goes only through public hostnames.
- The example topology uses three namespaces: `trial` (Farmer Registry + optional Agents Registry), `dept1` (Crop Sown Registry + optional Livestock Registry), `agrix` (Composite + Consent Manager; no registry).
- Install steps 1 (registries) and 2 (Exchange) can be completed in either order; step 3 (releasing registry data via Partner Management scope policies) must follow both.
- Rancher's default chart selection can resolve to an older release line; operators must manually pick the correct version and install Commons Base and Commons Services at the same version.
- Helm timeout must be set to 1200 seconds (not Rancher's default 600) because first installs pull images and run setup Jobs that can exceed 10 minutes.
- An install is complete only when Rancher shows **Deployed** AND every Kubernetes Job in the namespace shows **1/1** completions; "Deployed" alone is not sufficient.
- The Composite signs its registry requests; its signing key is in Secret `agri-composite-signing` and its public JWKS is served at `agri-composite-partner-api.<Exchange domain>/.well-known/jwks.json`.
- The Exchange's Consent Manager issues consent tokens per registry; department Consent Managers accept them by reading the Exchange CM's public keys from `consent-manager-partner-api.<Exchange domain>`.
- Setting `Exchange Role` to `department` in Commons Services causes Partner Management to register the Composite (`PARTNER_AGRI_COMPOSITE`) and fetch its keys automatically; setting it to `exchange` wires the Exchange CM to read consent templates from the Composite at `http://composite-api`.
- Hostname convention: screen at `<name>.<domain>`, APIs at `<name>-<api>-api.<domain>`; two legacy hostnames (`staff-iam`, `agent-iam`) persist pending a coordinated rename across all OpenG2P products.
- A version mismatch between Commons Base and Commons Services causes ODK Central's backend to enter `CreateContainerConfigError` because older Commons Base names the object-store secret `commons-minio` while newer Commons Services expects `commons-s3`.
- Every install loads the same country pack (default `ETH` in Commons Services), which carries a licence obligation.

## Terminology introduced

- **OpenAgriStack (OAS)** — the OpenG2P-based agricultural data-sharing stack consisting of registries (Farmer, Agents, Crop Sown, Livestock), Commons, the Composite, and the Exchange.
- **Composite** — the Exchange-side service that partners call; it searches the department registries on their behalf.
- **Exchange** — the namespace/organisation that runs the Composite and its own Consent Manager; has no registry of its own.
- **Exchange Role** — a Commons Services field (`department` or `exchange`) that determines how a namespace integrates into the OAS topology.
- **Exchange Domain** — the domain under which the Exchange's services are reachable; defaults to `agrix.<parent domain>`.
- **Commons Base / Commons Services** — the shared infrastructure layer (database, Keycloak, object store, Master Data, Partner Management, Consent Manager, etc.) installed per namespace.
- **Composite JWKS URL** — the endpoint at which departments fetch the Composite's public signing keys.
- **Data controllers** — identifiers for the registries used in consent records and Partner Management policies (`farmer-registry`, `crop-sown-registry`, `livestock-registry`).
- **Subject ID types** — identifiers mapping DCI `UIN` to registry-specific IDs (`FAYDA_FAN`, `FARMER_ID`).
- **Purposes** — consent purpose codes used in policies and consents (default `credit-assessment`).

## Cross-references

- OpenG2P Commons Helm chart (Commons Base and Commons Services)
- Rancher (the Kubernetes management UI used for all chart installs)
- Farmer Registry, Agents Registry, Crop Sown Registry, Livestock Registry
- Partner Management (Commons Services component; holds the Composite's partner entry and scope policies)
- Consent Manager (Commons Services component; issues and validates consent tokens)
- Master Data Service (Commons Services component; holds country pack, `SUBJECT_ID_TYPE` and `CONSENT_PURPOSE` lists)
- Keycloak (IAM backend bundled in Commons Base)
- ODK Central (mentioned in the context of a known version-mismatch failure mode)
- OpenG2P infrastructure setup and environment setup guides (prerequisites)
- OpenAgriStack Architecture, Administration, Testing, Production, and Separate Clusters pages (siblings)

## Notes for synthesis

- The guide is entirely procedural/operational; it carries no architectural rationale beyond "each organisation needs its own namespace because of Commons isolation." Rationale for the topology belongs in the Architecture source.
- Two legacy hostnames (`staff-iam`, `agent-iam`) are explicitly flagged as pending rename; the entity page for IAM or Commons Services should note this known technical debt.
- The Composite hostname changed from `agri-composite.<Exchange domain>` (the console) to `agri-composite-partner-api.<Exchange domain>` (the partner API); the Exchange CM partner API hostname changed from `consent-manager-partner.<Exchange domain>` to `consent-manager-partner-api.<Exchange domain>`. Both changes require coordinated upgrades — worth flagging as upgrade hazards in an entity or comparison page.
- The country-pack licence obligation is mentioned but not elaborated; synthesis of the Master Data Service entity should note it.
- The source references sibling pages (Farmer Registry, Crop Sown Registry, Livestock Registry, Exchange install pages) that may contain additional claims not captured here.
