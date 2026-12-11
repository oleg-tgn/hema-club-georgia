import Typograf from "typograf";

// Applied when a page renders, never stored: editors can't type no-break
// spaces in the admin. Each language gets only the rules it needs.
function typograf(locale: string, rules: string[]) {
  const t = new Typograf({ locale: [locale], disableRule: "*" });
  t.enableRule(rules);
  return t;
}

const typografs: Record<string, Typograf> = {
  // No-break spaces after short words and before a dash; «» quotes.
  ru: typograf("ru", [
    "common/nbsp/afterShortWord",
    "common/nbsp/afterNumber",
    "ru/nbsp/beforeParticle",
    "ru/dash/main",
    "common/punctuation/quote",
  ]),
  // Curly quotes and apostrophes; a no-break space before a dash.
  en: typograf("en-US", [
    "common/punctuation/quote",
    "common/punctuation/apostrophe",
    "en-US/dash/main",
  ]),
  // No Georgian locale: only the dash, which needs no language.
  ka: typograf("en-US", ["en-US/dash/main"]),
};

export function typography(text: string, locale: string): string {
  return typografs[locale]?.execute(text) ?? text;
}

type LexicalNode = {
  type?: string;
  text?: string;
  children?: LexicalNode[];
};

// Inline elements continue the text around them.
const INLINE = new Set(["link", "autolink"]);

// A character no text has, to join a block's text nodes and split them again.
const JOIN = "";

// The typeset text of every text node, keyed by node. A block's text runs
// through the typograph whole, so a preposition before a link or bold word
// still binds to it, and quotes pair across formatting.
export function typesetTexts(
  root: LexicalNode,
  locale: string,
): Map<object, string> {
  const result = new Map<object, string>();
  if (!typografs[locale]) return result;

  const flush = (run: LexicalNode[]) => {
    if (run.length === 0) return;
    const parts = typography(
      run.map((node) => node.text).join(JOIN),
      locale,
    ).split(JOIN);
    // A rule that ate a join character: keep this block as typed.
    if (parts.length !== run.length) return;
    run.forEach((node, i) => result.set(node, parts[i]));
  };

  const walk = (node: LexicalNode, run: LexicalNode[]) => {
    for (const child of node.children ?? []) {
      if (typeof child.text === "string") run.push(child);
      else if (INLINE.has(child.type ?? "")) walk(child, run);
      else if (child.children) {
        const inner: LexicalNode[] = [];
        walk(child, inner);
        flush(inner);
      } else {
        // A line break or an upload ends the run.
        flush(run.splice(0));
      }
    }
  };

  const run: LexicalNode[] = [];
  walk(root, run);
  flush(run);
  return result;
}
