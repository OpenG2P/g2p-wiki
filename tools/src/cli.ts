import { ingestGitbook } from "./ingest/gitbook.js";
import { ingestRepos } from "./ingest/repos.js";
import { ingestGitlabRepos } from "./ingest/gitlabRepos.js";
import { ingestSites } from "./ingest/sites.js";
import { ingestGdrive } from "./ingest/gdrive.js";
import { synthesiseSources } from "./synthesise/sources.js";
import { synthesiseEntities } from "./synthesise/entities.js";
import { synthesiseCross } from "./synthesise/cross.js";
import { lint } from "./lint.js";
import { rebuildIndex } from "./rebuildIndex.js";
import { backfillSourceHashes } from "./backfillSourceHashes.js";
import { backfillSourceUrls } from "./backfillSourceUrls.js";
import { backfillExternalRefs } from "./backfillExternalRefs.js";
import { backfillRelatedLinks } from "./backfillRelatedLinks.js";
import { discoverGdrive } from "./discoverGdrive.js";
import { mirrorPlaybooks } from "./mirror/playbooks.js";
import { elicitScan } from "./elicit/scan.js";
import { elicitGuide } from "./elicit/guide.js";
import { elicitSynthesise } from "./elicit/synthesise.js";
import { elicitPersonaGenerate } from "./elicit/persona.js";
import { elicitTriage } from "./elicit/triage.js";
import { summariseUsage } from "./usage.js";
import { error } from "./util/log.js";

const USAGE = `
Usage:
  wiki ingest <gitbook|repos|github-repos|gitlab-repos|sites|gdrive>   (repos = GitHub only)
  wiki synthesise <sources|entities|cross>
  wiki mirror <playbooks>
  wiki discover <gdrive>
  wiki index
  wiki elicit <scan|guide|synthesise>
  wiki lint
  wiki usage [--runs N | --run ID]  (claude calls, tokens, API-equivalent cost per run)
  wiki backfill-hashes              (one-shot — populate source_hash on legacy pages)
  wiki backfill-source-urls         (one-shot — populate source_urls deterministically; no LLM)
  wiki backfill-external-refs       (one-shot — populate external_refs from raw content; no LLM)
  wiki backfill-related-links       (one-shot — populate source-page \`related:\` arrays via alias matching; no LLM)

Examples:
  npx tsx src/cli.ts ingest gitbook
  npx tsx src/cli.ts ingest gdrive
  npx tsx src/cli.ts mirror playbooks
  npx tsx src/cli.ts synthesise entities
  npx tsx src/cli.ts discover gdrive
  npx tsx src/cli.ts backfill-hashes
  npx tsx src/cli.ts lint
`;

async function main(): Promise<void> {
  const [, , cmd, sub, arg3] = process.argv;

  if (!cmd) {
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "ingest") {
    if (sub === "gitbook") return await ingestGitbook();
    if (sub === "repos") {
      // All OpenG2P repos now live on GitHub (Dec 2026); the GitLab source was
      // removed from MANIFEST. `ingest gitlab-repos` still exists for ad-hoc
      // use but is no longer part of the default repos ingest.
      return await ingestRepos();
    }
    if (sub === "github-repos") return await ingestRepos();
    if (sub === "gitlab-repos") return await ingestGitlabRepos();
    if (sub === "sites") return await ingestSites();
    if (sub === "gdrive") return await ingestGdrive();
    error(`Unknown ingest target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "synthesise" || cmd === "synthesize") {
    if (sub === "sources") return await synthesiseSources();
    if (sub === "entities") return await synthesiseEntities(arg3);
    if (sub === "cross") return await synthesiseCross();
    error(`Unknown synthesise target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "usage") {
    return await summariseUsage(process.argv.slice(3));
  }

  if (cmd === "index") {
    return await rebuildIndex();
  }

  if (cmd === "discover") {
    if (sub === "gdrive") return await discoverGdrive();
    error(`Unknown discover target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "mirror") {
    if (sub === "playbooks") return await mirrorPlaybooks();
    error(`Unknown mirror target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "backfill-hashes") {
    return await backfillSourceHashes();
  }

  if (cmd === "backfill-source-urls") {
    return await backfillSourceUrls();
  }

  if (cmd === "backfill-external-refs") {
    return await backfillExternalRefs();
  }

  if (cmd === "backfill-related-links") {
    return await backfillRelatedLinks();
  }

  if (cmd === "elicit") {
    if (sub === "scan") return await elicitScan();
    if (sub === "guide") return await elicitGuide();
    if (sub === "synthesise" || sub === "synthesize") return await elicitSynthesise();
    if (sub === "persona-generate") return await elicitPersonaGenerate();
    if (sub === "triage") return await elicitTriage();
    error(`Unknown elicit target: ${sub}`);
    console.log(USAGE);
    process.exitCode = 1;
    return;
  }

  if (cmd === "lint") {
    return await lint();
  }

  error(`Unknown command: ${cmd}`);
  console.log(USAGE);
  process.exitCode = 1;
}

main().catch((e) => {
  error(e instanceof Error ? e.stack ?? e.message : String(e));
  process.exit(1);
});
