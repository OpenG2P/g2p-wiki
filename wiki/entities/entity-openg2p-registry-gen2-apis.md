---
title: OpenG2P Registry Gen 2 APIs
type: entity
slug: entity-openg2p-registry-gen2-apis
commit_sha: cab0a3af4061d5223bb42795706ccad7856b095b
sources:
  - raw/repos/openg2p-registry-gen2-apis/README.md
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json
  - raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/__init__.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/__init__.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_attribute_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_change_request_core_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_completion_score_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_data_model_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_document_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_configuration_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_ingestion_data_controller.py
  - raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/g2p_intake_form_data_controller.py
related: []
tags:
  - registry
  - gen2
  - api
  - fastapi
  - python
  - beneficiary-portal
  - staff-portal
  - partner
  - dci
  - ingestion
created: 2026-05-01
updated: 2026-05-01
confidence: medium
---

## Purpose

`openg2p-registry-gen2-apis` is a Python monorepo containing three FastAPI service packages that expose the HTTP API layer for the OpenG2P Registry Generation 2 platform. The three packages serve distinct audiences: the **Beneficiary Portal API** lets registered beneficiaries query registers and register sections via a self-service portal; the **Staff Portal API** provides the full administrative surface for registry staff — register data, change requests, intake forms, data models, ingestion configuration, outgestion configuration, scoring, documents, VC configuration, and UI helpers; the **Partner API** accepts bulk data ingestion from external partner systems and exposes a DCI-compliant synchronous registry search endpoint. All three packages delegate business logic to `openg2p-registry-core` controller services and enforce authentication and permission checks through the shared `openg2p-fastapi-auth` and `iam_core` libraries.

## Public surface

### Beneficiary Portal API (`/beneficiary_portal`)

| Method | Path | Handler |
|--------|------|---------|
| POST | `/beneficiary_portal/get_register` | `RegisterController.get_register` |
| POST | `/beneficiary_portal/get_all_registers` | `RegisterController.get_all_registers` |
| POST | `/beneficiary_portal/get_register_sections` | `RegisterController.get_register_sections` |

Application endpoints (`get_my_applications`, `get_application`, `submit_application`) are stubbed in `application_controller.py` but not yet implemented at this commit.

### Partner API (`/partner`, `/dci`, `/ping`)

| Method | Path | Handler |
|--------|------|---------|
| POST | `/partner/ingest_data` | `G2PIngestController.ingest_data` — accepts `?data_model=` query param |
| POST | `/dci/registry/sync/search` | DCI-envelope search; request/response schemas `DciSearchRequestEnvelope` / `DciSearchResponseEnvelope` |
| GET | `/ping` | Health check; returns `"pong"` |

### Staff Portal API

The staff portal exposes the following controller groups, each under its own prefix:

**Register metadata** (`/registry-config`)
- `POST /registry-config/create_registry_configuration`
- `POST /registry-config/get_registry_configuration`
- `POST /registry-config/update_registry_configuration`
- `POST /registry-config/get_number_of_requests_pending`

**Data models** (`/data-model`)
- `POST /data-model/create_data_model` — requires `dataModel:create`
- `POST /data-model/get_data_model` — requires `dataModel:view`
- `POST /data-model/get_all_data_models` — requires `dataModel:view`
- `POST /data-model/update_data_model` — requires `dataModel:edit`
- `POST /data-model/delete_data_model` — requires `dataModel:delete`

**Ingestion configuration** (`/ingestion-config`)
- `POST /ingestion-config/create_incoming_key_path` — requires `ingestKeyPath:create`
- `POST /ingestion-config/get_incoming_key_path` — requires `ingestKeyPath:view`
- `POST /ingestion-config/get_all_incoming_key_paths` — requires `ingestKeyPath:view`
- `POST /ingestion-config/update_incoming_key_path` — requires `ingestKeyPath:edit` (inferred)
- `POST /ingestion-config/delete_incoming_key_path`
- `POST /ingestion-config/create_semantic_pattern`
- `POST /ingestion-config/get_semantic_pattern`
- `POST /ingestion-config/update_semantic_pattern`
- `POST /ingestion-config/get_all_semantic_patterns`
- `POST /ingestion-config/delete_semantic_pattern`
- `POST /ingestion-config/create_template`
- `POST /ingestion-config/get_template`
- `POST /ingestion-config/get_all_templates`
- `POST /ingestion-config/update_template`
- `POST /ingestion-config/delete_template`
- `POST /ingestion-config/create_subscription_activity_log`
- `POST /ingestion-config/get_subscription_activity_logs_by_partner`
- `POST /ingestion-config/get_all_subscription_activity_logs`

**Ingestion data** (`/ingestion-data`)
- `POST /ingestion-data/get_ingestion_summary_data`
- `POST /ingestion-data/search_in_ingestion_data` — requires `incomingMessage:view`
- `POST /ingestion-data/get_raw_payload` — requires `incomingMessage:view`
- `POST /ingestion-data/get_enriched_and_transformed_payload` — requires `incomingMessage:view`

**Documents** (`/documents`)
- `POST /documents/upload_documents` — multipart; requires `changeRequest:create`
- `POST /documents/get_section_documents` — requires `register:view`
- `POST /documents/get_change_request_documents` — requires `changeRequest:view`
- `POST /documents/get_file_url` — requires `changeRequest:view`

**Change requests — core data** (`/change-requests-core-data`)
- `POST /change-requests-core-data/create_change_request_for_core_data` — requires `changeRequest:create`
- `POST /change-requests-core-data/approve_change_request_for_core_data` — requires `changeRequest:approve`
- `POST /change-requests-core-data/reject_change_request_for_core_data` — requires `changeRequest:approve`

**Completion score** (`/completion-score`)
- `POST /completion-score/get_ideal_completion_score_for_register` — requires `completionScore:view`
- `POST /completion-score/get_ideal_completion_score_for_section` — requires `completionScore:view`
- `POST /completion-score/get_computed_completion_score_for_section` — requires `completionScore:view`
- `POST /completion-score/get_computed_completion_score_for_record` — requires `completionScore:view`

**Attributes** (`/attributes`)
- `POST /attributes/get_g2p_attribute_values` — requires `referenceData:view`

**Intake form data** (`/intake-form-data`)
- `POST /intake-form-data/save_intake_form_submission` — requires `intakeForm:create`
- `POST /intake-form-data/finalize_intake_form_submission` — requires `intakeForm:create`
- `POST /intake-form-data/delete_intake_form_submission` — requires `intakeForm:create`
- `POST /intake-form-data/approve_intake_form_submission` — requires `intakeForm:approve`
- `POST /intake-form-data/reject_intake_form_submission` — requires `intakeForm:approve`
- `POST /intake-form-data/get_intake_form_submission`
- `POST /intake-form-data/search_in_intake_form_submissions`
- `POST /intake-form-data/get_tab_records`
- `POST /intake-form-data/get_deduplication_intake_form_register_results`
- `POST /intake-form-data/get_deduplication_intake_form_intake_form_results`
- `POST /intake-form-data/get_intake_form_submissions_summary`

Additional controller groups visible in `__init__.py` but not fully extractable from provided truncated files: `G2PRegisterDataController`, `G2PRegisterChangerequestController`, `G2PRegisterMetadataController`, `G2PRegisterTabMetadataController`, `G2PRegisterSectionMetadataController`, `G2POutgestionConfigurationController`, `G2PTemplateFileController`, `G2PRegistryThemeController`, `G2PRegistryLanguageController`, `G2PRegisterVCConfigurationController`, `G2PUIHelperController`, `G2PVerificationController`, `G2PIntakeFormMetadataController`, `G2PScoreController`.

## Data model

This repository defines no database schema of its own; it is a pure API layer. All persistent schemas are owned by `openg2p-registry-core`. The key schema types consumed from `openg2p_registry_core.schemas` include:

- **Register / section**: `RegisterData`, `RegisterSectionData`, `RegisterBenePortalResponse`
- **Ingestion**: `IngestDataPayload`, `IngestDataRequest`, `IngestDataResponse`, `IncomingModelKeyPath`, `IncomingModelSemanticPattern`, `IncomingTemplate`, `SubscriptionActivityLog`
- **Ingestion data**: `IngestionSummaryData`, `IngestionDataPayload`
- **Data models**: `DataModelRequest`, `DataModelResponse`
- **Change requests**: `ChangeRequestRequest`, `ChangeRequestResponse`, `ChangeRequestResponsePayload`
- **Documents**: `UploadDocumentsResponse`, `SectionDocumentsResponse`, `ChangeRequestDocumentsResponse`, `FileUrlResponse`
- **Intake forms**: `SubmissionResponse`, `SubmissionResponsePayload`, `IntakeFormSubmissionsSummaryData`
- **Scoring**: `IdealRegisterScoreResponse`, `IdealSectionScoreResponse`, `SectionCompletionScoreResponse`, `RecordCompletionScoreResponse`
- **DCI search**: `DciSearchRequestEnvelope`, `DciSearchResponseEnvelope`, `DciAuthorize`, `DciPurpose`
- **Attributes**: `GetG2PAttributeValuesRequest`, `GetG2PAttributeValuesResponse`, `G2PAttributeValueData`

## Dependencies

**Internal (other OpenG2P components):**
- `openg2p-registry-core` — all controller services (`G2PRegisterMetadataControllerService`, `G2PIngestControllerService`, `G2PDataModelControllerService`, `G2PIngestionConfigurationControllerService`, `G2PDocumentControllerService`, `G2PChangeRequestCoreControllerService`, `G2PCompletionScoreControllerService`, `G2PIngestionDataControllerService`, `G2PIntakeFormDataControllerService`, `G2PAttributeControllerService`, etc.) and all schema types are sourced from this package.
- `openg2p-fastapi-common` — base `BaseController`, `G2PResponse`, `G2PResponseHeader`, `G2PResponseStatus`, `G2PPaginationResponse` framework types.
- `openg2p-fastapi-auth` / `openg2p-fastapi-auth-models` — `AuthFactory`, `AuthCredentials` for authentication.

**External:**
- `iam_core` — `require_permissions` decorator enforcing fine-grained permission checks (e.g., `changeRequest:create`, `dataModel:edit`, `completionScore:view`).
- MinIO (or compatible object storage) — referenced indirectly via document upload controller (`upload_documents` stores files; `get_file_url` retrieves pre-signed URLs).

## Deployment shape

The repository is a Python monorepo containing three independently deployable FastAPI services:

1. `openg2p-registry-bene-portal-api` — Beneficiary Portal API
2. `openg2p-registry-staff-portal-api` — Staff Portal API
3. `openg2p-registry-partner-api` — Partner / DCI API

No Dockerfile, helm charts, or docker-compose files were present in the extracted structural files, so deployment topology details are not available from this commit. Each service is a standard Python FastAPI application built on `openg2p-fastapi-common`; they are expected to run as separate containers in production, each connecting to the same `openg2p-registry-core` backend.

## Where to read deeper

- `raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-partner.json` — full OpenAPI 3.1 spec for Partner and DCI endpoints, including all request/response schemas.
- `raw/repos/openg2p-registry-gen2-apis/docs/openapi/openapi-staff-portal.json` — full OpenAPI 3.1 spec for Staff Portal endpoints, including registry configuration schemas.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-staff-portal-api/src/openg2p_registry_staff_portal_api/controllers/__init__.py` — canonical list of all staff portal controllers.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-partner-api/src/openg2p_registry_partner_api/ingestion/controllers/g2p_ingest_controller.py` — partner ingestion entry point with `data_model` dispatch logic.
- `raw/repos/openg2p-registry-gen2-apis/openg2p-registry-bene-portal-api/src/openg2p_registry_bene_portal_api/controllers/register_controller.py` — beneficiary portal register browsing surface.
