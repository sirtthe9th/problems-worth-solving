// Shared by build-index.mjs and build-site.mjs: split a markdown file into its YAML
// frontmatter and body. Returns { fm, body } or { error } with a message for the user.

import { parse } from "yaml";

export function splitFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return { error: "missing YAML frontmatter (the block between --- lines at the top)" };
  try {
    return { fm: parse(m[1]) ?? {}, body: text.slice(m[0].length) };
  } catch (e) {
    return { error: `frontmatter is not valid YAML: ${e.message.split("\n")[0]}` };
  }
}
