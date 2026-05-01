---
title: Social Registry Group APIs
type: source
slug: source-gitbook-group-apis
sources:
  - gitbook/products/registry/registry/social-registry/developer-zone/api/group-apis.md
related: []
tags:
  - social-registry
  - api
  - group
  - registry
  - crud
  - odoo
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Origin

GitBook page at `gitbook/products/registry/registry/social-registry/developer-zone/api/group-apis.md`, part of the OpenG2P Social Registry developer documentation for Group APIs.

## Summary

The Group APIs are REST CRUD endpoints that allow external systems to create, read, and search group registrant records in the OpenG2P Social Registry. Three endpoints are exposed under `/api/v1/registry/group`: POST to create a group, GET by `{_id}` to retrieve a group by internal ID, and GET without an ID path to search by ID or name. Delete is explicitly unsupported and must be performed by an administrator. Authentication uses Odoo's session-based mechanism, requiring callers to first obtain a session ID via `/web/session/authenticate` and pass it in subsequent request headers. The full API specification is published on Stoplight under the `openg2p-social-registry` project.

## Key claims

- The Group APIs support Create, Read, and Update operations only; Delete is not available through the API.
- Authentication is session-based via Odoo: callers must POST credentials to `/web/session/authenticate` to obtain a `session_id` cookie, which is then passed in all subsequent requests.
- Three endpoints exist: `POST /api/v1/registry/group` (create), `GET /api/v1/registry/group/{_id}` (retrieve by ID), `GET /api/v1/registry/group` (search by ID or name).
- A group record contains: name, IDs (id_type, value, expiry_date), registration_date, phone_numbers, email, address, bank_ids, is_group flag, members array, kind, and is_partial_group flag.
- Each member within a group carries its own full registrant profile: name fields (given, additional, family), IDs, phone numbers, email, address, gender, birthdate, birth_place, bank_ids, and a kind array.
- The `is_group` field defaults to `true` for group records and `false` for individual members nested within a group.
- The 200 response for group creation and retrieval returns `group_membership_ids` as an array, `create_date` and `write_date` timestamps, and a sanitized phone field `phone_sanitized`.
- The search endpoint's 200 response body is marked as Work In Progress in the source.
- The canonical API specification is hosted at `openg2p.stoplight.io/docs/openg2p-social-registry` under the `openg2p-crud-apis` entry.
- Validation errors from all endpoints return HTTP 422 with a structured `detail` array containing `loc`, `msg`, and `type` fields.

## Terminology introduced

- **Group registry** — a registrant record representing a household or other collective unit, as opposed to an individual registrant.
- **is_partial_group** — a boolean field on a group record whose semantics are not defined in this source.
- **kind** — a classification label assignable to both groups and individual members; represented as an array of name strings for members and a single string for the group.
- **group_membership_ids** — an array field in group responses that links a group to its member relationships; contents not detailed in this source.
- **session_id** — the Odoo session token obtained via `/web/session/authenticate`, used as the authentication credential for all Group API calls.

## Cross-references

- OpenG2P Social Registry (the module exposing these APIs)
- Odoo (the underlying platform providing session-based authentication)
- Stoplight (external API documentation host for the `openg2p-crud-apis` specification)
- Individual Registry APIs (implied peer API set for non-group registrants)

## Notes for synthesis

- The `is_partial_group` field appears in both the request body (marked Mandatory) and the response, but the source provides no description of its meaning or valid values. The entity synthesis pass should seek a definition from other sources.
- The search endpoint (`GET /registry/group`) 200 response is explicitly marked `<WIP>` in the source; the response schema is unknown. This is a gap.
- The `kind` field is typed differently for groups (single string, Mandatory) versus members (array of `{name}` objects); this asymmetry should be verified against the Stoplight spec or implementation.
- `birth_place` is documented with `Data Type: Date Format: YYYY-MM-DD`, which appears to be a copy-paste error from adjacent fields — it should likely be a String (place name). Flag for review.
- The source does not document an Update endpoint despite the introduction claiming Update is supported. No `PUT` or `PATCH` endpoint is listed in either the endpoint table or the detailed sections. This is a contradiction within the source.
