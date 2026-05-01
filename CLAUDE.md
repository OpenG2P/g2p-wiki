# g2p-wiki — schema and operating contract

This file is the contract for everything in this repository. It defines what each kind of file is, how new content is produced, and what the lint pass enforces. The G2P Advisor reads pages from `wiki/` and `lessons/` at runtime; this file describes how those pages get there.

The design follows Karpathy's LLM-Wiki principle: knowledge is **compiled once at ingest time** into a graph of markdown files, rather than rediscovered on every query via vector retrieval. The wiki is the durable artefact; the advisor on top is a viewer.

## Directory layout

```
g2p-wiki/
├── CLAUDE.md             # this file
├── README.md             # human-facing intro
├── raw/                  # immutable sources, never edited by hand
│   ├── MANIFEST.yaml     # source registry: what to ingest, allow/deny lists
│   ├── gitbook/          # mirror of OpenG2P documentation (excl _Archive)
│   ├── repos/            # extracted structural files from github.com/openg2p
│   └── sites/            # snapshot of www.openg2p.org
├── wiki/                 # LLM-built derivative pages
│   ├── concepts/         # abstract topics
│   ├── entities/         # concrete things (modules, products, services)
│   ├── sources/          # one-page summaries of ingested documents
│   ├── comparisons/      # cross-cutting analyses (clusters, contrasts)
│   ├── playbooks/        # procedural knowledge — phased implementation guides
│   ├── index.md          # auto-maintained catalog of every wiki page
│   ├── log.md            # append-only record of ingests, syntheses, lints
│   └── overview.md       # short hand-curated map of the knowledge graph
├── lessons/              # promoted, scrubbed digests from advisor sessions
│   └── proposed/         # admin queue (auto-redacted, not yet approved)
└── tools/                # ingest, synthesise, lint scripts
```

## Three layers, three rules

| Layer | Rule | Authored by |
|---|---|---|
| `raw/` | Immutable. Never edit by hand. Replaced wholesale by ingest jobs. | Ingest scripts |
| `wiki/` | LLM-generated. Regenerated when `raw/` changes. Edits get overwritten. | Synthesis scripts |
| `lessons/` | Admin-curated, anonymised. Promoted from advisor sessions; never raw. | Admin via PR |

Operational state (active sessions, message logs, working_case JSON) lives in the advisor's Postgres, **not here**. This repo holds only the durable knowledge artefact.

## Page conventions

Every file under `wiki/` has YAML frontmatter and a markdown body.

### Required frontmatter

```yaml
---
title: <human-readable title>
type: <concept | entity | source | comparison | playbook>
slug: <kebab-case-id>          # matches filename, used in [[wiki-links]]
sources: [<paths under raw/>]  # raw inputs this page is derived from
related: [<slugs>]             # other wiki pages this one cross-references
tags: [<tag>, ...]             # free-form, used for filtered views
created: YYYY-MM-DD
updated: YYYY-MM-DD
confidence: <high | medium | low | needs-review>
---
```

`confidence` is set by the synthesis pass. `needs-review` flags pages where the source was sparse, ambiguous, or contradicted other sources.

### Wiki-links

Cross-references between wiki pages use `[[slug]]`. The lint pass verifies every link resolves to an actual page; broken links fail CI. Slugs are kebab-case and match the filename without extension.

### Page types

#### concept
Abstract ideas that have meaning beyond a specific OpenG2P implementation. Example: `concept-eligibility.md`, `concept-identity-resolution.md`. A concept page links to the entities and playbooks where it is realised. Body schema:

- `## Definition` — what the concept means in OpenG2P. One paragraph.
- `## Where it appears` — bulleted list of entities and playbooks that realise this concept.
- `## Variants and decisions` — common choices implementers make around this concept, with tradeoffs.
- `## Related concepts` — bulleted list of [[wiki-links]] to related concepts.

#### entity
Concrete things: an OpenG2P module, an external system, a repository, a deployment artefact. Example: `entity-social-registry.md`, `entity-mosip.md`. Body schema:

- `## Purpose` — one paragraph describing what this thing is. Derive from sources; do not speculate.
- `## Public surface` — what the entity exposes: HTTP endpoints (paths and methods), events published or consumed, CLI commands, UI surfaces. Signatures only — no handler bodies.
- `## Data model` — key entities, tables, or schemas the thing defines. Reference migration files or schema files where the model is canonically defined.
- `## Dependencies` — internal (other OpenG2P entities) and external (databases, message brokers, identity providers).
- `## Deployment shape` — how it runs in production. Pull from helm charts, Dockerfile, docker-compose. Number of services, data stores, config surface size.
- `## Where to read deeper` — pointers to the most informative source files. Use rel_paths under `raw/`.

Entity-page frontmatter additionally requires `commit_sha` (the SHA of the source commit, when applicable).

#### source
A summary of one ingested document. Example: `source-registry-use-case-implementation.md`. Used as a transparency layer — readers can trace any wiki claim back to the source it came from. Body schema:

- `## Origin` — one sentence stating where this source came from (gitbook page path, repo file, website URL).
- `## Summary` — a tight paragraph (3-6 sentences) capturing what the source says.
- `## Key claims` — bulleted list. Each item is a claim the source makes that future readers should be able to cite. No invention.
- `## Terminology introduced` — bulleted list of terms or names this source defines or uses with specific OpenG2P meaning. Empty list if none.
- `## Cross-references` — bulleted list of other OpenG2P things this source references (modules, products, concepts). Use prose names — do NOT invent wiki-links here. The cross-repo synthesis pass resolves them.
- `## Notes for synthesis` — anything the entity/concept synthesis pass should know — ambiguities, gaps, places the source contradicts itself or other known facts. Empty if none.

#### comparison
Cross-cutting analyses that span multiple entities or concepts. Example: `comparison-spar-architecture.md` (which repos make up SPAR and how they fit). These are produced by the cross-repo synthesis pass. Body schema:

- `## Purpose` — what this comparison answers.
- `## Cluster` — bulleted list of entities in scope, with one-line description each.
- `## How they fit together` — architectural relationships, data flow, control flow.
- `## Distinctions` — what distinguishes each entity from the others.
- `## Open questions` — anything unclear from the source entities.

#### research-queue
A single durable file (`wiki/research-queue.md`) that tracks unresolved questions and gaps surfaced during querying. Not regenerated by synthesis; updated only via the interactive "Track this" workflow or by hand. Entries have an H3 heading with a kebab-case id, plus the fields `Question`, `Surfaced`, `Where to look`, and `Status` (`open`, `in-progress`, `resolved`, `not-applicable`). Resolved entries move to a `## Resolved` section with the resolving page linked.

#### playbook
Procedural knowledge — phased guides like Registry use-case implementation. Each playbook page describes one phase. Body schema:

- **Purpose**
- **Enter / Exit**
- **Discovery items** — each with `Ask`, `Why`, `Required`, `Type`, optional `Affects`/`Follow-ups`/`Validation`/`Examples`
- **Activities** — named, each with a paragraph body
- **References**
- **Gap analysis** — declarative state checks
- **Output** — report spec
- **Common pitfalls**

The advisor walks playbook pages section by section. The Discovery item schema is the contract; lint enforces it.

## Sources currently ingested

The single source of truth for what gets ingested is `raw/MANIFEST.yaml`. As of this writing, three sources are configured:

1. **OpenG2P documentation** (GitBook) — local clone of the `openg2p-documentation` repo. Skip any path containing `_Archive` (case-insensitive).
2. **OpenG2P repositories** — all public, non-archived repos under `github.com/openg2p`. Per repo, extract structural files: README, CHANGELOG, docs/, OpenAPI specs, DB migrations, helm charts, Dockerfile, .env.example, controllers/routes (signature-only), package metadata.
3. **OpenG2P website** — snapshot of `www.openg2p.org`.

To add a source, edit `raw/MANIFEST.yaml` and run the matching ingest command.

## Workflows

The wiki has two operating modes: **programmatic** (CLI tools running ingest/synthesis/lint as scheduled or on-demand jobs) and **interactive** (you, in a `claude` session inside this repo, asking questions or making one-off changes). Both modes follow the same schema; the programmatic side is for bulk and automation, the interactive side is for ad-hoc work and validation.

## Programmatic workflows

### Ingest workflow

For each source kind:

1. Fetch the source into `raw/<kind>/`. Preserve directory structure where it carries meaning. Pin to a commit SHA or fetch timestamp.
2. Write a per-source manifest (`raw/<kind>/<source-id>/manifest.yaml`) capturing url, sha, pulled_at, license.
3. Append an entry to `wiki/log.md` with date, kind, source, and result.

Ingest does not produce wiki pages directly — that is the synthesis pass's job. Ingest only mirrors and pins.

### Synthesis workflow

Two passes, each LLM-driven:

**Per-source pass** — for each new or changed source under `raw/`:

1. Read the source.
2. Decide which wiki page(s) it belongs to. New entity? Update an existing one? Spawn a new concept?
3. Write or update the wiki page following the page-type schema. Add `[[wiki-links]]` to related pages. Set `confidence` honestly — `needs-review` if the source was sparse or contradictory.
4. Update `wiki/index.md`.
5. Append to `wiki/log.md`.

**Cross-repo pass** — after a batch of per-source passes:

1. Read `wiki/index.md` and the entity pages it lists.
2. Detect clusters (e.g., all `spar-*` repos).
3. Produce or update concept and comparison pages that synthesise across the cluster.
4. Update `wiki/index.md` and `wiki/log.md`.

Synthesis is the only place LLM calls are made. Ingest is purely mechanical. Lint is purely deterministic.

### Lint workflow

Run before every commit and on schedule. Lint does not call an LLM; it is a deterministic check pass.

- **Frontmatter completeness** — every wiki page has all required frontmatter fields.
- **Link integrity** — every `[[slug]]` resolves to a wiki page.
- **Source integrity** — every `sources:` entry exists under `raw/`.
- **Section conformance** — entity and playbook pages have all required body sections.
- **Discovery item schema** — every Discovery item in a playbook has `Ask`, `Why`, `Required`, `Type`.
- **Orphan detection** — wiki pages with no inbound links from any other page (warning, not error).
- **Index drift** — `wiki/index.md` lists every wiki page exactly once.
- **Stale frontmatter** — `updated:` timestamp is not in the future and not before `created:`.

Lint failures block commits. Warnings are reported but do not block.

### Lessons workflow

Lessons originate from advisor sessions, not from `raw/`. Flow:

1. A session ends. The advisor produces a digest.
2. An automated PII scrub (Presidio + LLM pass) produces a redacted draft.
3. The draft lands in `lessons/proposed/` with a redaction log.
4. An admin reviews the draft alongside the redaction log. On approval, it moves to `lessons/`.
5. The advisor reads `lessons/` alongside `wiki/` at runtime.

Lessons are never produced or modified by synthesis or ingest scripts.

## Interactive workflows

When you (the human) start an interactive `claude` session inside this repo (`cd g2p-wiki && claude`), the following triggers apply. They are conversational, single-source-at-a-time, and complement — not replace — the programmatic CLI tools.

### "Ingest [path]" or "Ingest [URL]"

When asked to ingest one source ad hoc:

1. Read the source — a file already under `raw/`, or fetch a URL and save it to the appropriate `raw/<kind>/` location.
2. Briefly summarise key takeaways and confirm understanding before writing anything.
3. Create or update the summary page in `wiki/sources/`, following the source-page schema in this file.
4. Update `wiki/index.md` to list the new or changed page.
5. Identify which concept or entity pages this source affects. Update them, preserving content the source confirms; flag contradictions explicitly rather than silently overwriting.
6. Append an entry to `wiki/log.md`.
7. Show the diff before committing. Commit only on explicit confirmation.

This is the *one-off* path. Bulk ingest goes through `npm run ingest:*`.

### Any general question

When asked a question about OpenG2P, the wiki, or implementation details:

1. Read `wiki/index.md` to find candidate pages.
2. Drill into the relevant pages — sources, entities, concepts, comparisons, playbooks.
3. Synthesise an answer, citing every load-bearing claim with a `[[wiki-link]]`. Do not invent facts; if the wiki does not support a claim, say so.
4. If the answer is non-trivial and reusable, offer: *"Should I file this as `wiki/comparisons/<slug>.md`?"* or the appropriate type. File only with explicit confirmation, following the page-type schema.

### "Lint"

When asked to lint, run a *semantic* pass that the deterministic CLI linter cannot:

1. Read across pages and flag contradictions — claims in one page that conflict with another.
2. Identify concepts or entities mentioned across multiple pages but lacking their own dedicated page.
3. Spot stale claims that newer sources have superseded.
4. Surface orphan pages worth either deleting or wiring into the graph.
5. Suggest two or three specific questions worth investigating next.

Report findings as a list. Do not fix anything without explicit instruction.

`npm run lint` runs the structural checks (frontmatter completeness, broken `[[wiki-links]]`, missing required sections). The interactive lint is its semantic complement — they cover different failure modes.

### "Track this" / "Save this gap" / "File open question"

When asked to track a gap, open question, or unresolved ambiguity surfaced during a query:

1. Append an entry to `wiki/research-queue.md` under `## Open`.
2. Each entry uses an H3 heading with a kebab-case id derived from the question, plus four bulleted fields:
   - **Question** — the unresolved question, in one or two sentences.
   - **Surfaced** — date and brief context (e.g., "during a REPL query about X").
   - **Where to look** — `[[wiki-links]]` to candidate sources and entities, plus paths under `raw/` worth checking.
   - **Status** — start as `open`.
3. Do not modify other files. Show the diff and ask for confirmation before writing.
4. When a later ingest or query resolves a queue entry, move it to `## Resolved` with a link to the resolving wiki page or commit, and add a `Resolved:` field with the date.

The research queue is durable — it persists across sessions and survives wiki regeneration.

### "Promote lesson [path]"

When asked to promote a draft from `lessons/proposed/`:

1. Read the proposed lesson and its redaction log.
2. Review the redactions for completeness — any remaining PII or customer-identifying content?
3. Confirm with the human before moving anything.
4. On approval, move the file from `lessons/proposed/` to `lessons/` and append a `lesson-promoted` entry to `wiki/log.md`.

## File naming

- Wiki pages: `<type-prefix>-<slug>.md` — e.g., `entity-social-registry.md`, `concept-eligibility.md`, `playbook-registry-use-case-implementation.md`.
- Source pages: `source-<source-kind>-<slug>.md` — e.g., `source-gitbook-registry-overview.md`.
- Per-phase playbook pages may be flattened: `playbook-registry-phase-1-requirements.md`, etc., or grouped under a subdirectory `wiki/playbooks/registry/`. Synthesis decides based on the source structure.

## Confidence settings — when to use which

- **high** — claim is directly supported by an unambiguous source.
- **medium** — claim is supported but required minor inference or composition across sources.
- **low** — claim required substantial inference, OR the source was a single sparse mention.
- **needs-review** — sources contradict each other, or the LLM was unable to resolve ambiguity. An admin should look.

Lint surfaces every `needs-review` page in a report.

## What synthesis must not do

- Invent facts not supported by `raw/`.
- Mirror source code into wiki pages — entity pages summarise structure and link to code at a pinned SHA.
- Auto-merge content from `lessons/` into entity or concept pages. Lessons are surfaced alongside, never folded in silently.
- Write to `raw/`. Synthesis only reads from `raw/` and writes to `wiki/`.

## Operating order

A clean run from empty state:

```
tools/ ingest gitbook       # populate raw/gitbook/
tools/ ingest repos         # populate raw/repos/
tools/ ingest sites         # populate raw/sites/
tools/ synthesise sources   # raw/ → wiki/sources/
tools/ synthesise entities  # raw/repos/ → wiki/entities/
tools/ synthesise cross     # entities → wiki/concepts/, wiki/comparisons/
tools/ lint                 # fail loudly if anything is broken
```

Subsequent runs are incremental — ingest detects unchanged sources and skips; synthesis re-runs only on changed inputs.
