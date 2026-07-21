# Gap triage report

**4 gaps** — 🟥 2 source-fix · 🟧 2 synthesis-fix · 🟦 0 lesson · ⬜ 0 not-a-gap · ❓ 0 untriaged

## Proposed Documentation stories (source-fix)

Cluster below into stories under the **Documentation** epic — one story per area. Review before filing; nothing is filed automatically.

### [Documentation] registry-ops: document 2 operator topic(s)

- How do I look up a specific beneficiary in the registry? I have their national ID number.  → _GitBook operator guide: registry — search and view a beneficiary record by national ID_
- A beneficiary's phone number on file is wrong — how do I update it in the registry?  → _GitBook operator guide: registry staff portal — editing beneficiary records_

## Synthesis fixes (no ticket — prompt tweak + regenerate)

- **source-gitbook-products-registry-registry-design-record-level-permissions** — My colleague can only see beneficiaries from her own program — is there a way for her to look up a record from a different program, or does that need a different access level?  (The record-level-permissions page (score 0.02613) was ranked but never opened; the model produced generic RBAC theory from two lesser pages instead of the concrete cross-program access mechanism that page likely carries.)
- **source-gitbook-products-registry-registry-features-change-management-and-approval-workflow** — I corrected a beneficiary's address but the change still shows as pending — does someone need to approve it before it takes effect?  (The model opened only generic wiki pages (concept-approval-workflow, entity-awe, AWE platform spec) while the three highest-scoring registry-specific pages — change-management-and-approval-workflow (0.03202), multi-level-approval-workflow (0.03012), and registry-design-awe-integration (0.03002) — were all ranked but never fetched, yielding generic AWE theory instead of registry-specific approver identity and UI steps.)

## Lessons to capture (tacit knowledge)

_none_


