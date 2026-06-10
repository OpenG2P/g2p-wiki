# G2P Advisor — Program Plan

**Roadmap to a superhuman OpenG2P Registry deployment advisor.**

- **Status:** Draft v1
- **Last updated:** 2026-06-10
- **Scope:** spans both repos in this workspace — `g2p-wiki/` (the knowledge graph) and `g2p-advisor-v2/` (the runtime).
- **Companion doc:** [Knowledge Elicitation Engine — Design & Plan](elicitation/README.md)

---

## 1. Context

**OpenG2P** is an open-source platform that lets governments run social-protection / cash-transfer programs (register beneficiaries, determine eligibility, route payments). Standing up an OpenG2P **Registry** deployment for a specific country/program is normally a months-long, expert-led integration effort.

Two repositories work together to collapse that into a guided, AI-assisted pipeline:

- **`g2p-wiki`** — a *compile-once* knowledge graph about OpenG2P (Karpathy "LLM-Wiki" model). Three layers: `raw/` (immutable source mirrors), `wiki/` (LLM-synthesized pages with typed frontmatter, `[[wiki-links]]`, and `confidence` scores), `lessons/` (curated, scrubbed digests). It also holds a machine-readable Registry **implementation playbook**.
- **`g2p-advisor-v2`** — a Next.js/Postgres app that reads the wiki at runtime. Three modes today: **Chat** (grounded Q&A), **Project / Phase 1** (requirements interview), **Build / Phase 2** (generates a customized registry codebase). The playbook is its executable contract — its `### Activities` list literally sequences the build orchestrator.

**Current state (as of 2026-06-10):**
- The wiki was **rebuilt from scratch on 2026-06-10** against refreshed sources and a re-scoped corpus. `raw/` now holds **14 ingested repos** (down from the earlier 21) — the scope narrowed to Registry + core platform-services + deployment: `registry-platform` (the **consolidated** Registry base, replacing the split `openg2p-registry-gen2-*` repos), `farmer-registry`, `national-social-registry`, plus IAM, AWE, audit-manager, id-generator, postgres-init, keycloak-init, staff-portal-ui, and the deployment/helm/commons repos. PBMS/SPAR/G2P-Bridge are **now out of scope** (excluded from both the repo allow-list and the GitBook section filter).
- GitBook scope is now **Overview + Registry + Platform + Operations + Blogs + License** (~285 in-scope pages); the rebuild produced **~333 wiki pages**.
- `contradictions.md` **regenerates cleanly** (the earlier corruption is gone). The 2026-06-10 run flagged **3** contradictions; **2 are resolved** (the `openg2p-awe` Audit-Manager-vs-Approval-Workflow-Engine mislabel; the Celery broker — RabbitMQ→**Redis**), 1 open (Registry base API-surface count). Note: the Redis fix is a source-level issue in the `farmer-registry` repo README and will recur on re-synthesis until fixed upstream.
- The **knowledge elicitation engine is built and running** (`scan`/`guide`/`synthesise` + `--sharpen`); the taxonomy is 58 cells / 17 areas; **superhuman index now 68%** (up from the 66% baseline; post-rebuild scan: 0 gap / 38 partial / 20 covered). The `lessons/` flywheel is wired (synthesise emits `lessons/proposed/` drafts) but **no lessons are promoted yet** — so the index still reflects codified knowledge only.
- The Advisor's **deployment** phases (Phase 3 Sandbox, Phase 4 Pilot, Phase 5 Rollout) are **not built** — only Phase 2 (codebase generation) exists. Auth is mocked (Keycloak not wired).

## 2. North Star

> For a government client across the real deployment archetypes — **{cloud, on-prem, air-gapped} × {single, three, full-node} × {module set} × {national-ID system}** — the Advisor can:
> 1. **elicit** complete requirements,
> 2. **answer** deployment questions at senior-engineer depth with citations,
> 3. **produce** a correct hardware / software / config plan, and
> 4. **generate and verify** the deployment automation through a sandbox, with human-gated pilot and rollout —
>
> scoring **at or above a senior OpenG2P deployment engineer** on a held-out eval set, and staying there via the feedback loop.

## 3. Thesis

**This is a knowledge problem with an AI delivery layer, not an AI problem.** The LLM is a commodity (four providers already drop into the Advisor by swapping a base URL). The moat is the knowledge corpus and the loop that maintains it.

> **You don't reach "superhuman" by loading in everything once. You reach it by building a system that (a) knows precisely what it knows and what it doesn't, and (b) captures knowledge from every deployment it touches faster than that knowledge decays.** Superhuman is an emergent property of the *loop*.

## 4. Three kinds of knowledge

1. **Codified** — docs, READMEs, OpenAPI, Helm charts, source code. Largely captured (full code now in `raw/`). "What the system *is*."
2. **Procedural** — the ordered steps / the playbook. Partially captured: Phases 1–2 are real; the deployment phases (3–5) are not.
3. **Tacit / experiential** — the war stories: what breaks at scale, why a config matters, on-prem-vs-air-gapped gotchas, site-specific national-ID quirks. **This is the gap, and it's the difference between a competent junior and a superhuman senior.** It lives in engineers' heads, in past-deployment artifacts, and in support threads — not in the docs.

Almost all program effort targets #2 and #3.

## 5. Workstreams (parallel tracks)

| WS | Track | Delivers | Status today |
|---|---|---|---|
| **WS1** | **Knowledge (the brain)** | Ground-truth re-synthesis · **the elicitation engine** · artifact harvest · the lessons flywheel | engine **built** (scan/guide/synthesise + `--sharpen`); taxonomy 58 cells/17 areas; wiki **rebuilt from scratch 2026-06-10**, 14 repos ingested (re-scoped), index **68%**; lessons pipeline wired, none promoted yet |
| **WS2** | **Advising (requirements & Q&A)** | Deepened Phase-1 deployment requirements · resource/architecture recommendation · grounded Chat | Phase 1 exists (functional-heavy); deployment-infra requirements thin |
| **WS3** | **Automation (the "do it" half)** | The **unbuilt Advisor Phases 3–5** — generate → verify → gated promote, for cloud & on-prem | only Phase 2 (codebase gen) exists |
| **WS4** | **Trust, verification & evals** | Cite-or-abstain · generate→verify · human gates · PII/secrets governance · the **eval harness** | grounding strong in Chat; no eval set yet |
| **WS5** | **Product & ops** | Modes/UI · Keycloak auth · multi-tenant · freshness/re-ingest cadence · org process | auth mocked; `update.sh` exists |

**The elicitation engine is the heart of WS1 — and the unlock for WS2 and WS3**, both of which depend on knowledge it captures (sizing rules, requirements→config mappings, failure modes, verification/rollback know-how).

## 6. Staged roadmap

> "Stage" = program milestone. "Phase" = the Advisor's own playbook phase (Requirements → Build → Sandbox → Pilot → Rollout).

**Progress (2026-06-10):** Stage 0's **elicitation-engine foundation is complete** (taxonomy + scan + gap ledger + coverage). The wiki was **rebuilt from scratch** against refreshed GitBook docs + a re-scoped 14-repo set (Registry consolidated into `registry-platform`), and `contradictions.md` is fixed (regenerates cleanly; 2 of 3 resolved). Post-rebuild **superhuman index = 68%** (0 gap / 38 partial / 20 covered). **Stage 1 is prepared but not executed** — the top interview guides are generated and `--sharpen`ed, but no expert has filled one yet, so no lesson is promoted and the index reflects codified knowledge only. **Still outstanding from Stage 0:** stand up the eval harness, and collect the first 3–5 past-deployment test cases.

### Stage 0 — Ground truth & instrumentation *(fast, foundational)*
- **Goal:** know exactly what we know and don't.
- **Work:** re-synthesize entities/concepts from the now-complete `raw/` code; resolve the open contradictions; fix the corrupted `contradictions.md`. **Stand up the elicitation engine foundation** (taxonomy + scan + gap ledger + coverage). Skeleton eval harness + collect first 3–5 past deployments as test cases.
- **Exit:** a prioritized gap ledger + a baseline coverage number; contradictions resolved; a measurable starting line.

### Stage 1 — Knowledge build-out *(elicitation engine in anger)*
- **Goal:** plug the gaps that matter.
- **Work:** run the loop — top gaps → grounded interview guides → **expert sessions + artifact harvest** → `lessons/` → re-scan. Wire the flywheel (lessons promote; close the `content-gaps.md` → ledger loop). Deepen Phase-1 deployment requirements + the resource-recommendation output (WS2).
- **Exit:** weighted coverage of high-impact deployment cells crosses a threshold (target ~70% at confidence ≥ medium); experts rate the Advisor's *plan* (advising Phases 1–2) as sound.

### Stage 2 — Deployment automation *(build Advisor Phases 3–5)*
- **Goal:** turn knowledge into action.
- **Work:** build **Phase 3 (Sandbox)** generate→verify on real targets (cloud + on-prem reference paths: RKE2/Rancher, Istio, Keycloak-init, DNS/TLS, Postgres, backups), then **Phase 4 (Pilot)**, then **Phase 5 (Rollout)** with backup/DR + runbooks. Reuse the Phase-2 pattern: parameterize reference IaC → generate → **verify in sandbox** → gated promotion.
- **Exit:** Advisor takes a requirements set → produces + **verifies** a sandbox deployment end-to-end; pilot/rollout with human gates.

### Stage 3 — Harden to superhuman + scale
- **Goal:** match/beat a senior engineer, sustainably.
- **Work:** production feedback loop (real client `flag_wiki_gap` → ledger); eval scores rise to expert parity across archetypes. Productionize: Keycloak auth, multi-tenant, freshness cadence, org process.
- **Exit:** Advisor ≥ senior deployment engineer on the held-out eval set across archetypes; self-sustains via the loop.

## 7. Critical path & dependencies

- **Evals start in Stage 0, not Stage 3.** No yardstick → no "good enough"; it's also the regression net for everything after. Collecting past deployments early doubles as artifact harvest for WS1.
- **WS3 is gated by WS1.** Don't automate deployment until the knowledge that parameterizes it exists — otherwise you automate guesses. This is *why the elicitation engine comes first.*
- **WS2 and WS1 co-evolve.** Better elicitation surfaces new gaps; new knowledge sharpens recommendations. Run them together in Stage 1.
- **Generate→verify is non-negotiable throughout** — the safety mechanism that lets automated output be trusted in a government context. The existing Phase-2 sandbox/smoke-test is the template to extend.

## 8. Measurement

1. **Superhuman index** — weighted % of taxonomy cells backed by a wiki page at `confidence ≥ medium` (from the elicitation engine's `coverage.md`). Tracked across snapshots; the gap ledger is the burn-down.
2. **Eval score** — Advisor graded against held-out past deployments (requirements in → known-good plan/config/automation out), plus an expert-review rubric. The real proof.
3. **Loop velocity** — gaps closed per cycle, and (the production signal) client sessions that *stop* hitting `flag_wiki_gap`.

## 9. Risks & governance (gov-grade)

- **Confident-wrong is the cardinal sin** → cite-or-abstain; surface confidence; escalate gracefully.
- **Don't auto-do the irreversible** → production rollout touching live beneficiary data stays human-gated. Superhuman ≠ autonomous.
- **Secrets & PII** → generated configs carry secrets; lessons carry site details. PII-scrub on lessons and careful secret handling in IaC generation are governance requirements, not nice-to-haves.
- **Decay** → OpenG2P releases move (v4.x already shifted things); freshness/re-ingest cadence is designed in (WS5), not bolted on.
- **Tacit knowledge has a floor** → some only transfers by *doing*; plan to capture-by-doing on the next live deployment. Position the Advisor as a force-multiplier for the OpenG2P deployment team before a replacement.

## 10. Where the elicitation engine fits

WS1 / Stages 0–1. It is the foundation the rest of the program stands on: it makes ignorance measurable, prioritizes it, turns it into grounded asks, and folds the answers back into the wiki the Advisor reads. Full design and build plan: **[elicitation/README.md](elicitation/README.md)**.
