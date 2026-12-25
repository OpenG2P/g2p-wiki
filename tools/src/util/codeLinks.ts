/**
 * GitHub links in wiki pages. AI clients that see only a path build a link and
 * guess the branch, so every link we can state exactly is written into the page:
 *   - links in the source docs are carried over as written (release links too);
 *   - ingested repo files get their link from the repo's manifest.
 * Nothing is guessed. A path with no such link, or with several, stays plain
 * text, and links already in a page are never changed.
 */
const LINKS_HEADING = "## Links in the source";
/** Links to ingested repo files: the only kind added to entity pages. */
const FILE_LINK = /\[(`[^`\n]+`)\]\(https:\/\/github\.com\/OpenG2P\/[^/\s)]+\/blob\/[^/\s)]+\/[^)\s]+\)/g;

export interface RepoFiles {
  repo: string; // directory under raw/repos/
  fullName: string; // OpenG2P/<repo>
  branch: string; // default branch
  files: string[]; // ingested files
}

export interface DocLink {
  label: string;
  url: string;
}

/** Page text without added links, so they never make an unchanged page look changed. */
export function stripCodeLinks(text: string): string {
  return stripLinksSection(text).replace(FILE_LINK, "$1");
}

function stripLinksSection(body: string): string {
  const i = body.lastIndexOf(`\n${LINKS_HEADING}\n`);
  return i < 0 ? body : `${body.slice(0, i).trimEnd()}\n`;
}

/** OpenG2P GitHub links in a docs page, in order, one entry per URL. */
export function docLinks(raw: string): DocLink[] {
  const text = raw.replace(/^```[\s\S]*?^```[^\n]*$/gm, "");
  const out = new Map<string, DocLink>();
  const add = (label: string, url: string) => {
    const clean = label.replace(/[*`\\]/g, "").trim();
    if (!/[<>{}$]/.test(url) && !out.has(url)) out.set(url, { label: clean || url, url });
  };
  const MD = /\[((?:[^[\]\n]|\[[^\]\n]*\])*)\]\(<?(https:\/\/github\.com\/openg2p\/[^)\s>]+)>?(?:\s+"[^"]*")?\)/gi;
  for (const m of text.matchAll(MD)) add(m[1], m[2]);
  for (const m of text.replace(MD, "").matchAll(/https:\/\/github\.com\/openg2p\/[^\s)<>"'`|\]*]+/gi)) {
    const url = m[0].replace(/[.,;:]+$/, "");
    add(url.replace("https://github.com/", ""), url);
  }
  return [...out.values()];
}

/** The file or folder a GitHub blob/tree URL points to, or null. */
function urlPath(url: string): string | null {
  const m = url.match(/^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:blob|tree)\/[^/]+\/([^#?]+)/);
  try {
    return m ? decodeURIComponent(m[1]).replace(/\\/g, "") : null;
  } catch {
    return null;
  }
}

function fileUrl(r: RepoFiles, path: string): string {
  // encodeURIComponent leaves parentheses alone; they would end the markdown link early.
  const enc = path
    .split("/")
    .map((s) => encodeURIComponent(s).replace(/\(/g, "%28").replace(/\)/g, "%29"))
    .join("/");
  return `https://github.com/${r.fullName}/blob/${r.branch}/${enc}`;
}

const only = (urls: string[]): string | null => {
  const u = [...new Set(urls)];
  return u.length === 1 ? u[0] : null;
};

function urlFor(token: string, links: DocLink[], context: RepoFiles[], all: Map<string, RepoFiles>): string | null {
  const raw = token.match(/^(?:raw\/)?repos\/([^/]+)\/(.+)$/);
  if (raw) {
    const r = all.get(raw[1]);
    return r?.files.includes(raw[2]) ? fileUrl(r, raw[2]) : null;
  }
  const path = token.replace(/^\.\//, "");
  if (!/[/.]/.test(path)) return null;
  const same = (p: string | null) => p !== null && (p === path || p.endsWith(`/${path}`));
  const fromDocs = links.filter((l) => l.label === token || same(urlPath(l.url)));
  if (fromDocs.length > 0) return only(fromDocs.map((l) => l.url));
  if (!path.includes("/")) return null; // a bare name like values.yaml says too little
  const exact = context.flatMap((r) => r.files.filter((f) => f === path).map((f) => fileUrl(r, f)));
  return only(exact.length > 0 ? exact : context.flatMap((r) => r.files.filter(same).map((f) => fileUrl(r, f))));
}

/**
 * Link code paths in a page body and list the source's remaining links at the
 * end. Idempotent; headings, code blocks and existing links are left alone.
 */
export function addCodeLinks(body: string, links: DocLink[], context: RepoFiles[], all: Map<string, RepoFiles>): string {
  const parts = stripLinksSection(body).split(/(^```[\s\S]*?^```[^\n]*$|^#[^\n]*$|\[[^\]\n]*\]\([^)\n]*\))/m);
  const linked = parts
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part.replace(/(?<!`)`([\w.@+/-]+)`(?!`)/g, (whole, token: string) => {
            const url = urlFor(token, links, context, all);
            return url ? `[\`${token}\`](${url})` : whole;
          }),
    )
    .join("");
  const rest = links.filter((l) => !linked.includes(`(${l.url})`));
  if (rest.length === 0) return linked;
  const list = rest.map((l) => `- [${l.label.replace(/[[\]]/g, "")}](${l.url})`).join("\n");
  return `${linked.trimEnd()}\n\n${LINKS_HEADING}\n\n${list}\n`;
}
