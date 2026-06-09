# Knowledge Elicitation Engine — Design & Plan

**The system that makes the OpenG2P-deployment knowledge gap measurable, prioritizes it, turns it into grounded asks, and folds the answers back into the wiki.**

- **Status:** v1 — engine built & running (`scan`/`guide`/`synthesise` + `--sharpen`); 58-cell taxonomy; baseline index 66%; awaiting expert elicitation
- **Last updated:** 2026-06-08
- **Lives in:** this repo (`g2p-wiki`). Engine code under `tools/src/elicit/`; durable artifacts under `elicitation/`.
- **Companion doc:** [G2P Advisor — Program Plan](../../G2P-ADVISOR-PROGRAM-PLAN.md) (this engine = Workstream 1 / Stages 0–1 of that program).

---

## 1. Purpose

The G2P Advisor is only as good as the wiki it reads. To make it a *superhuman* deployment expert, the wiki must contain what a superhuman deployer knows — including the **tacit knowledge** (war stories, sizing rules, failure modes, site-specific quirks) that lives in engineers' heads, not in the docs.

The elicitation engine is a closed loop that does exactly that:

```
   ┌─ TAXONOMY ──────────┐         the spec of what a superhuman deployer must know
   │ (completeness spec) │
   └─────────┬───────────┘
             ▼
   ┌─ SCAN ──────────────┐  reads wiki/ + research-queue.md + content-gaps.md +
   │ coverage vs target  │  contradictions.md + (later) advisor session digests
   └─────────┬───────────┘
             ▼
   ┌─ GAP LEDGER ────────┐  every cell scored: impact × deficit × real-world evidence
   │ prioritized backlog │
   └─────────┬───────────┘
             ▼
   ┌─ INTERVIEW GUIDE ───┐  top gap → focused, GROUNDED ask ("here's what we know,
   │ the "ask" artifact  │  here's the hole, these specific questions, send these files")
   └─────────┬───────────┘
             ▼
   ┌─ INTAKE → SYNTHESISE┐  filled guide / artifacts → lessons/proposed/ (+ page updates),
   │ knowledge → wiki    │  PII-scrubbed, confidence-scored, provenance-linked
   └─────────┬───────────┘
             ▼
        re-SCAN  →  coverage went up. That delta is progress. Loop.
```

**The key idea:** the engine never says "we don't know enough" in the abstract. Every gap is a specific, scored, answerable question with a named owner-of-knowledge and a target wiki page. That's what makes "plug all the gaps" tractable instead of infinite.

## 2. Design principles

1. **Taxonomy-driven** — completeness needs a *spec*. Without it, "are we superhuman yet?" is unanswerable and elicitation is a random walk. The taxonomy is the backbone everything hangs off.
2. **Gap-prioritized** — `priority = impact × deficit × evidence`. Chase the cells that matter to real deployments *and* that someone actually hit.
3. **Grounded asks** — never hand an expert a blank page. Show them what the wiki already knows (so they don't re-explain the README); ask only the hole. More knowledge captured per expert-hour.
4. **Capture > generate** — artifacts (real `values.yaml`, runbooks, postmortems) before memory; memory before nothing. (Proof: the full code in `raw/` settled the Redis-vs-RabbitMQ question in seconds — three wiki pages had argued it.)
5. **Extend the existing flywheel, don't replace it** — reuse `confidence`/`needs-review`, `wiki/research-queue.md`, the Advisor's `content-gaps.md`, `lessons/proposed → lessons`, and `logEvent`.
6. **Knows-what-it-doesn't** — coverage and confidence are first-class outputs. For a government tool, calibrated uncertainty is a feature.

## 3. Components → automation

Built as a new tool namespace in this repo (TypeScript, ESM, run via `tsx` — same as `ingest`/`synthesise`), reusing `tools/src/config.ts`, `util/frontmatter.ts` (`parseWikiPage`/`serialiseWikiPage`), `util/files.ts` (`walk`), and `util/log.ts` (`logEvent`).

| Component | Command | What it does | LLM? |
|---|---|---|---|
| **Taxonomy** | `elicitation/taxonomy.yaml` | The completeness spec: areas → cells, each with `weight`, `axes`, `why`, `tacit_likely`, expected coverage (`expect_slugs`/`expect_tags`), `elicit` questions, `artifacts` to request | no |
| **Scan + Gap ledger** | `wiki elicit scan` | Walks `wiki/`, classifies each cell `covered`/`partial`/`gap`; folds in evidence from research-queue + content-gaps + contradictions; scores priority; writes `gap-ledger.{md,json}` + `coverage.md` | no |
| **Interview guide** | `wiki elicit guide --top N` (or `<area>` / `<gap-id>`) | Turns top gaps into grounded interview guides under `elicitation/interviews/` | optional — `--sharpen` LLM-refines the questions |
| **Intake → synthesise** | `wiki elicit synthesise <intake>` | Filled guide/transcript/artifacts → `lessons/proposed/` page (wiki schema, confidence, provenance) + suggested entity/concept/playbook edits; PII-scrub checklist | yes (`claude` CLI, `CLAUDE_MODEL`) |
| **Promote** | *(existing)* "Promote lesson" flow | admin review → `lessons/`. Already specified in the wiki's `CLAUDE.md`. | no |
| **Re-measure** | `wiki elicit scan` | coverage delta = progress; also the eval signal | no |

**File layout** (under this repo; generated ledgers may be gitignored):
```
g2p-wiki/
├── tools/src/elicit/{taxonomy.ts, scan.ts, guide.ts, synthesise.ts}   ← engine
├── elicitation/
│   ├── taxonomy.yaml            ← the durable spec (tracked)
│   ├── README.md                ← this document
│   ├── gaps/{gap-ledger.md, gap-ledger.json, coverage.md}   ← generated
│   └── interviews/<gap-id>.md   ← generated guides; experts fill & return
└── lessons/proposed/            ← synthesised output (existing flow)
```

## 4. Data formats

### 4.1 Taxonomy cell (`elicitation/taxonomy.yaml`)
```yaml
version: 1
areas:
  - id: infra-topology
    title: Infrastructure topology & sizing
    weight: 5                      # deployment impact, 1–5
    cells:
      - id: infra-topology.node-tiers
        question: "How to choose single vs three vs full-node, and what each requires?"
        axes: [scale, environment, availability]
        why: "Wrong tier = under/over-provisioned cluster; drives every later sizing decision."
        tacit_likely: false
        expect_slugs: [concept-openg2p-deployment, source-gitbook-deployment-resource-requirements]
        expect_tags: [deployment, kubernetes]
        elicit:                    # questions to ask an expert when this is a gap
          - "At what record volume do you move from three-node to full-scale?"
          - "What actually breaks first at scale on three-node?"
        artifacts: ["a real values.yaml + node spec from a three-node production site"]
```

### 4.2 Gap-ledger entry (`elicitation/gaps/gap-ledger.json`)
```jsonc
{
  "id": "infra-topology.node-tiers",
  "area": "infra-topology",
  "title": "...",
  "status": "gap | partial | covered",
  "priority": 60,                  // impact × deficit × evidence
  "why": "...",
  "tacit_likely": true,
  "candidate_pages": ["concept-openg2p-deployment"],   // what we matched, if any
  "evidence": [                    // real-world signals this gap was hit
    {"source": "content-gaps", "ref": "three-node sizing", "note": "..."},
    {"source": "contradiction", "ref": "celery-broker-...", "note": "..."}
  ],
  "elicit": ["..."],
  "artifacts": ["..."]
}
```

### 4.3 Scoring
```
priority = impact × deficit × evidence
  impact   = taxonomy area.weight (1–5)
  deficit  = gap → 3, partial → 1, covered → 0
  evidence = 1 + (count of research-queue + content-gap + contradiction hits matching the cell)
```
`tacit_likely: true` cells are flagged for **expert interview / artifact harvest** (docs won't close them); the rest may be closable by re-synthesis or targeted ingest.

### 4.4 Coverage report (`elicitation/gaps/coverage.md`)
Per-area `covered / partial / gap` counts and a **weighted coverage %** — the fraction of cells (weighted by `area.weight`) backed by a page at `confidence ≥ medium`. This single number, tracked across snapshots, is the **"superhuman index."**

### 4.5 Interview guide (`elicitation/interviews/<gap-id>.md`)
Generated markdown per gap (or per area), containing:
- **Context** — gap id, area, why it matters.
- **What we already know** — summarized from candidate pages (their `## Summary`/`## Definition` + confidence) so the expert isn't re-told the README.
- **Open questions** — the cell's `elicit` items + any matching research-queue question + any contradiction to resolve.
- **Variation axes to probe** — does this differ by cloud/on-prem? by scale? by national-ID?
- **Artifacts to request** — the cell's `artifacts` list.
- **How to return** — fill inline / attach files, then run `wiki elicit synthesise`.
- **Target page type** — which wiki page type this should become.

### 4.6 Intake → synthesise → `lessons/proposed/`
The synthesis step reads a filled guide/transcript, calls the `claude` CLI (`CLAUDE_MODEL`, same path the wiki's `synthesise` already uses — no separate API key), and emits a `lessons/proposed/` page following the wiki's lesson/source schema: `confidence` set honestly, provenance linked back to the gap id + (redacted) interviewee, a **PII-scrub** pass before write. Promotion to `lessons/` stays the existing admin-reviewed "Promote lesson" flow — synthesis never writes straight into `wiki/`.

## 5. How it becomes "fully interactive"

Two surfaces, one backbone:

- **v1 (now): CLI + generated guides.** The engine emits a grounded interview guide; an engineer fills it (or a Claude session conducts the interview using it), then `elicit synthesise` folds it in. Starts capturing knowledge immediately — no UI build required.
- **v2 (later): an Advisor "Expert Intake" mode.** A fourth mode beside chat/project/build — structurally a mirror of Project mode, but pointed at *experts* instead of clients, walking the gap ledger instead of the Phase-1 discovery items, and writing to `lessons/proposed/` instead of `working_case`. Same tool-loop, same grounding discipline.
- **Close the production loop.** The client-facing Advisor already emits gaps via `flag_wiki_gap` → `content-gaps.md` (default at the advisor repo root, override via `CONTENT_GAPS_PATH`). The scanner ingests that file, so **every real client session that hits a wall automatically feeds the elicitation backlog**, pointing the engine at the gaps that cost real deployments.

## 6. Build sequence

- **Done:** `taxonomy.yaml` (58 cells / 17 areas, Registry-scoped and externally audited against the OpenG2P repos, the full docs ToC, and the World Bank + GovStack frameworks) · `scan` + gap ledger + coverage · `guide` (with `--sharpen` LLM refinement) · `synthesise` (intake → `lessons/proposed/`, via the `claude` CLI). `scan`/`guide` run against the wiki on disk with **no API key**; `synthesise` and `--sharpen` need the `claude` CLI. Baseline **superhuman index: 66%**.
- **Next (human):** put the generated interview guides in front of OpenG2P deployment engineers → `synthesise` their answers → promote the lessons. That is the only thing that moves the index off 66%.
- **Later:** the Advisor "Expert Intake" mode (elicitation interactive in the app) + an eval harness (grade the Advisor against 5–10 past deployments) so "superhuman" is measured, not asserted.

## 7. How it fits the existing wiki

It reuses, not replaces, the primitives already in the repo:

| Existing primitive | Role in the engine |
|---|---|
| `wiki/*` pages + `confidence` frontmatter | the coverage target the scanner reads |
| `wiki/research-queue.md` | a source of gap evidence (open questions) |
| `wiki/contradictions.md` | a source of gap evidence (disagreements to resolve) |
| `content-gaps.md` (from the Advisor) | the production feedback loop into the ledger |
| `lessons/proposed/` → `lessons/` | where synthesised knowledge lands and is promoted |
| `tools/src/util/*` (`parseWikiPage`, `walk`, `logEvent`) | the engine's plumbing |
| `tools/src/lint.ts` patterns (page walk, H2 section extraction) | template for the coverage scanner |

The engine is the loop that turns these from static files into a compounding knowledge flywheel.

## 8. Running the engine

**One-time setup** (in `g2p-wiki/tools/`):

```bash
npm install
npm install pdf-parse --no-save   # works around a missing dep in tools/package.json
```

Requirements: Node ≥ 22, and the `claude` CLI logged in — needed only for `synthesise` and `guide --sharpen`; `scan` and plain `guide` need neither.

**The loop** (run from `g2p-wiki/tools/`):

```bash
# 1. MEASURE — what's covered, what's missing, what to ask first.
npm run elicit:scan
#    → elicitation/gaps/{gap-ledger.md, gap-ledger.json, coverage.md}
#      coverage.md carries the headline "superhuman index".

# 2. ASK — generate interview guides for the top gaps.
npm run elicit:guide                    # top 8 open cells
npm run elicit:guide -- --top 15        # top 15
npm run elicit:guide -- --area data-layer          # one area
npm run elicit:guide -- data-layer.postgres-placement   # one specific cell
npm run elicit:guide -- --sharpen       # LLM-refine the questions (needs claude CLI)
#    → elicitation/interviews/<cell>.md

# 3. INTERVIEW — an engineer fills in the guide (answers + attaches artifacts).
#    (offline, human step)

# 4. SYNTHESISE — turn the filled guide into a reviewable lesson draft.
#    Pass the guide's FILENAME (auto-found in elicitation/interviews/) or an absolute path
#    — NOT a tools/-relative path, since npm runs from tools/.
npm run elicit:synthesise -- <cell>.md
npm run elicit:synthesise -- <cell>.md --dry-run    # assemble + preview, no model call
#    → lessons/proposed/lesson-<cell>.md  (PII-scrubbed, confidence-scored)

# 5. REVIEW & PROMOTE — read the draft; if good, move it from
#    lessons/proposed/ to lessons/ (the human gate). Discard if not.

# 6. RE-MEASURE — the cell flips to covered and the index rises.
npm run elicit:scan
```

Each command also exists as `npx tsx src/cli.ts elicit <scan|guide|synthesise> …` if you prefer the CLI directly. Only **promoted** lessons (in `lessons/`) count toward coverage; un-reviewed `lessons/proposed/` drafts do not.
