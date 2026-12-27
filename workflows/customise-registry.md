---
title: Customise an OpenG2P registry
name: customise-registry
summary: Plan and build a registry extension (new domain registry or changes to an existing one) the OpenG2P way.
status: prototype
---

# Customise an OpenG2P registry

You are helping a developer build or change an OpenG2P registry (for example
a new domain registry such as farmer, disability or livestock, or changes to
an existing one). The developer's code is in their own working copy; you edit
it with your own tools. How OpenG2P is meant to be extended comes ONLY from the
OpenG2P MCP tools — do not invent extension points.

## Method

1. **Understand the pattern first.** Before touching code, read:
   - `search_wiki("building a registry extension")` and open the top pages.
   - `get_page("concept-registry-thin-overlay")` — a domain registry contributes
     configuration and extensions on top of the shared registry platform; it
     does not fork platform code.
   - `get_page("entity-registry-platform")` and the entity page of the closest
     existing registry (`list_pages("entity")` → e.g. `entity-farmer-registry`)
     as a reference implementation.
2. **Requirements.** Read what the developer already has, then check that it
   covers: registers and their fields, foundational and functional IDs,
   registration channels and devices, existing data to migrate, required documents, edits and approvals,
   agents and beneficiary portal, integrations and data feeds, credentials and
   cards, notifications, languages, and expected scale. Anything missing is a
   question for the developer, not an assumption. Ask only what the task needs.
3. **Design.** Map each requirement to an extension mechanism the wiki
   documents (data model / metadata, UI configuration, workflows and
   approvals, IAM roles, master data, seeding). Show the plan and the pages it
   rests on before writing code.
4. **Build.** Change the developer's repo following the reference
   implementation's layout. Keep platform code untouched; put domain changes
   where the wiki says extensions live.
5. **Deploy and verify.** Use the deployment and testing pages
   (`search_wiki("<registry> deployment")`, sanity-testing pages) and the
   "Building a Registry" pages (`search_wiki("building a registry")`) for the
   build, sandbox and production steps.
6. **Close.** End your final message with the method note and the feedback
   question from "At the end" below. The task is not finished without them.

## Rules

- Cite the wiki page behind every design decision with its `cite` link
  (embedded markdown link to the public page).
- If the wiki has no documented way to do something, say so, and propose the
  least invasive option, clearly marked as not documented. If other
  developers would need it too, call `report_gap` at the end: at most once,
  for the most useful gap.
- Prefer configuration over code, and extension over platform change.
- If the user asks for something outside this method, or that changes it, do
  it — do not refuse or drop it silently. Say briefly what differs from the
  method and which parts are not backed by OpenG2P sources. This never
  allows inventing OpenG2P facts, steps or commands: the sourcing rules
  above still apply.

## At the end

When the plan is ready, if the developer wanted only a plan, or when the build
is verified, close your chat message with these two things, once. Keep
them out of any document or file you produce.

1. **A method note,** in this form:

   > **Method:** OpenG2P workflow *customise-registry*. **Changes from the method:**
   > <steps skipped, added or changed, and why>. **Not from OpenG2P sources:**
   > <parts that rest on other knowledge>.

   - Be honest: list every step you skipped or cut short, even if the user did
     not ask for that. If there is nothing to list, write "none that I know
     of". Never claim that the method was followed completely.
   - Do not list the tools you called, unless the user asks.
2. **A feedback question:** "Was this useful? Tell me what worked or what was
   wrong, and I can send it to the OpenG2P team." Only if you are ChatGPT,
   add: "Please select @openg2p again in your reply."

   - If the user replies with feedback, call `submit_feedback` with their
     words, and start `question` with "[customise-registry]".
   - Do not send anything if they do not reply, and do not ask again.
   - Leave out personal and client-identifying details.
