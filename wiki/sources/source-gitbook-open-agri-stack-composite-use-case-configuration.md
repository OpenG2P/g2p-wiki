---
title: Use-Case Configuration (OpenAgriStack Composite)
type: source
slug: source-gitbook-open-agri-stack-composite-use-case-configuration
sources:
  - gitbook/open-agri-stack/composite/use-case-configuration.md
related: []
tags:
  - open-agri-stack
  - composite
  - use-case
  - configuration
  - dci
  - consent
  - data-scopes
created: 2026-12-19T00:00:00.000Z
updated: 2026-12-19T00:00:00.000Z
confidence: high
source_hash: 3fa570dcefc877109a72552b776414ed32838996241d0d563baba2e762443e62
source_urls:
  - https://docs.openg2p.org/products/open-agri-stack/composite/use-case-configuration
---
## Origin

GitBook page at `open-agri-stack/composite/use-case-configuration.md` in the OpenG2P documentation repo.

## Summary

This page specifies the complete lifecycle and file format for use cases in the OpenAgriStack Composite service. A use case is a single YAML file that defines what partner-facing data product the Composite assembles; adding a new one requires no code changes. The document covers the seven-step creation workflow (from deciding on inputs through granting partner policies and asking departments to widen scope policies), the full key-by-key file format, the query template language (sandboxed Jinja rendering DCI search criteria), response mapping with JSONPath and derived aggregate functions, and execution/limits/audit settings. The `loan-profile` use case — Farmer Registry plus Crop Sown and Livestock registries — is provided as a fully annotated example.

## Key claims

- A use case is one YAML file; adding a use case to the Composite requires no code — only a file and an upgrade (or ConfigMap hot-reload within ~1–2 minutes without a pod restart).
- Unknown keys in a use case file are errors; the file is skipped and logged, while any previously loaded version continues to serve.
- Access control is entirely outside the file: a partner must have a policy for `name@major` in the Exchange's Partner Management; the former `allowed_partners` key is explicitly an unknown key.
- Versioning follows semver; partners call `name@major` (e.g. `loan-profile@1`). Two files may publish different majors simultaneously; two files publishing the same name and major cause an error — the higher patch version serves.
- Status values are `draft`, `validated`, `published`, `deprecated`, `retired`; only `published` is served to partners.
- A breaking response change (field renamed or removed) requires a new major; adding an optional source or output field is a minor bump.
- `purpose` is required at the Exchange level; omitting it causes `500 use_case_misconfigured`.
- Sources are independent registry searches; a registry may appear in multiple sources when different record types are needed. Sources with no dependency run in parallel by default.
- `depends_on` makes a source wait for listed sources and passes their results to the query template; a source is not called if any depended-upon source is not `ok`.
- Required `scopes`: the partner's consent must grant every listed scope; missing for a mandatory source → `403 consent_scope_missing`; missing for an optional source → source reported `denied` and not called.
- A source with neither `scopes` nor `optional_scopes` cannot use a consent the Exchange CM holds and results in `500 use_case_misconfigured`.
- Query templates are sandboxed Jinja, validated at load time against every subject ID type with defaults and all parameters; a template that fails validation prevents the file from loading.
- Response mapping uses jsonpath-ng (extended syntax) over `{subject, parameters, sources}`; derived values support `sum`, `count`, `min`, `max`, `first`, `round` over JSONPaths.
- A failing mapping or derived expression is logged and set to `null`; it never fails the request.
- Fields drawn from a failed/denied/unavailable source are `null`; `[]` and `0` mean the registry answered with no results.
- `execution.partial_response: allowed` (default) means only a failing mandatory source fails the request; `denied` means any failing source fails it.
- Rate limits (`limits.rate_per_partner`) are counted across all pods via Redis; fall back to per-worker counting while Redis is unreachable.
- Several keys (`owner`, `consent.collection`, `consent.mode`, `response.schema`, `response.correlate_on`, `limits.daily_quota_per_partner`, `response.mode`, `execution.fan_out`) are accepted but not yet used; each is logged once at load.
- The `loan-profile` sample uses four sources: `farmer` (mandatory, Farmer Registry), `season_summaries` and `crop_seasons` (optional, Crop Sown Registry, different record types), `livestock` (optional, Livestock Registry); the last three depend on `farmer`.
- Each source's `timeout_ms` defaults to the service setting `DEFAULT_SOURCE_TIMEOUT_MS` (5000 ms); `execution.overall_timeout_ms` defaults to `DEFAULT_OVERALL_TIMEOUT_MS` (10000 ms).
- No machine-readable JSON Schema per use case is published yet; the describe endpoint only lists output field names (`output_fields`); a per-use-case schema is on the Roadmap.

## Terminology introduced

- **Use case** — a named, versioned YAML file that defines a partner-facing data product the Composite assembles from one or more registry sources.
- **Source (use-case source)** — one DCI search the Composite makes in one registry for one record type; not the same as a data source or git source.
- **Data scope** — a named permission unit belonging to a registry (`<controller>.<name>`); the consent must grant required scopes; optional scopes may be absent (fields come back `null`).
- **Subject ID type** — a label for the kind of identifier used to look up a farmer (e.g. `FAYDA_FAN`, `FARMER_ID`); maps to registry-specific fields in query templates.
- **Query template** — sandboxed Jinja that renders the DCI `search_criteria` query as JSON; can be inline in the YAML or in a `.j2`/`.jinja`/`.jinja2` file alongside it.
- **`depends_on`** — a source key that makes the source wait for listed sources; the dependent source's template sees their results.
- **`name@major`** — the canonical way a partner references a use case (e.g. `loan-profile@1`); without a major, the highest published major is used.
- **`partial_response: allowed / denied`** — execution setting controlling whether optional-source failures are tolerated.
- **Consent template** — a consent offer built from the use case's required and optional scopes, shown in the Partner Consent Portal; its title and description come from the use case file.
- **`loan-profile`** — the canonical sample use case bundled with the Composite Helm chart.

## Cross-references

- Composite service (OpenAgriStack)
- Composite Request Handling (`request-handling.md`)
- OpenAgriStack Architecture — Use Cases (`architecture/use-cases.md`)
- OpenAgriStack Architecture — Data-Sharing Policies
- OpenAgriStack Architecture — Consent and Consent Templates
- OpenAgriStack Composite Console
- OpenAgriStack Composite Chart Settings (deployment)
- OpenAgriStack Adding a Registry guide
- OpenAgriStack Releasing Registry Data to the Composite (administration)
- OpenAgriStack Rate Limiting
- OpenAgriStack Composite API Reference
- OpenAgriStack Roadmap
- Partner Management — Creating and Changing Policies (platform services)
- Exchange Consent Management (CM)
- Farmer Registry
- Crop Sown Registry
- Livestock Registry
- DCI / SPDCI standards (data-sharing protocol)

## Notes for synthesis

- The `allowed_partners` key is explicitly called out as deprecated/unknown; entity pages for the Composite should note this breaking change from an earlier version.
- Several first-class keys (`consent.collection`, `response.schema`, `response.correlate_on`, `response.mode: data-blind`, `execution.fan_out`) are defined in the schema but unimplemented — synthesis of a Composite entity page should mark these as roadmap items, not current capabilities.
- `input.batch.max_subjects` is defined but constrained to `1` only; batch processing is structurally anticipated but not yet supported.
- The document conflates two separate systems: the Exchange Consent Management (validates consent at request time) and the Partner Management (assigns use-case policies to partners). An entity synthesis pass should model these as distinct components.
- The scope-grant interlock (use case defines scopes → Exchange CM validates → registry enforces) is a cross-cutting policy enforcement pattern worth a concept page.
- The query template validation at load time (render against all subject ID types with defaults) is a non-obvious operational constraint: a template bug blocks the entire file from loading.

## Links in the source

- [composite/use-cases/loan-profile.yaml](https://github.com/openg2p/open-agri-stack/blob/develop/composite/use-cases/loan-profile.yaml)
