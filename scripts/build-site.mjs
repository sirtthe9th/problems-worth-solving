#!/usr/bin/env node
// Builds the landing page into _site/ for GitHub Pages: copies site/ and fills the problem
// cards (between the problems markers in site/index.html) from each problem doc.
//
//   node scripts/build-site.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { splitFrontmatter } from "./lib/frontmatter.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_site");
const REPO = "https://github.com/sirtthe9th/problems-worth-solving";
const START = "<!-- problems:start -->";
const END = "<!-- problems:end -->";
const EARLY_UNTIL = 6; // show the "early days" note while there are fewer problems than this

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const TYPES = {
  social: ["Social", ["--blue"]],
  technical: ["Technical", ["--amber"]],
  hybrid: ["Social and technical", ["--blue", "--amber"]],
  unsure: ["Type not yet known", []],
};

// The first paragraph under "## Summary", as plain text.
function summary(body) {
  const m = body.match(/^## Summary\s*\n+([\s\S]*?)(?=\n\s*\n|\n## |$)/m);
  return m ? m[1].replace(/\s+/g, " ").replace(/[*_`]/g, "").trim() : "";
}

const problems = readdirSync(join(ROOT, "problems"))
  .filter((f) => /^\d{4}-.+\.md$/.test(f))
  .sort()
  .map((file) => {
    const { fm, body, error } = splitFrontmatter(readFileSync(join(ROOT, "problems", file), "utf8"));
    if (error) throw new Error(`problems/${file}: ${error}. Run npm run check.`);
    return { file, fm, summary: summary(body) };
  })
  .filter((p) => p.fm.status !== "archived");

const card = ({ file, fm, summary }) => {
  const [typeLabel, colours] = TYPES[fm.type] ?? TYPES.unsure;
  const dots = colours.map((c) => `<span class="dot" style="background:var(${c})"></span>`).join("");
  return `<li class="card">
    <div class="meta"><span class="id">${esc(fm.id)}</span><span>${dots}${esc(typeLabel)}</span><span>· ${esc(fm.status)}</span></div>
    <h3>${esc(fm.title)}</h3>
    <p>${esc(summary)}</p>
    <div class="links"><a href="${REPO}/blob/main/problems/${esc(file)}">Read the requirements</a><a href="${esc(fm.issue)}">Discuss</a></div>
  </li>`;
};

let html = problems.length
  ? `<ul class="cards">\n${problems.map(card).join("\n")}\n</ul>`
  : `<p>No problems have been accepted yet. <a href="${REPO}/issues/new?template=1-problem.yml">Be the first to submit one.</a></p>`;
if (problems.length < EARLY_UNTIL) {
  html += `\n<div class="early"><p><b>Early days.</b> The list is short because the hub is new. If you've noticed a problem worth solving, <a href="${REPO}/issues/new?template=1-problem.yml">submit it</a> or <a href="${REPO}/issues/new?template=3-quick-idea.yml">jot down a quick idea</a>.</p></div>`;
}

const page = readFileSync(join(ROOT, "site", "index.html"), "utf8");
const a = page.indexOf(START);
const b = page.indexOf(END);
if (a === -1 || b < a) throw new Error(`site/index.html is missing the ${START} … ${END} markers`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "site"), OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), `${page.slice(0, a + START.length)}\n${html}\n${page.slice(b)}`);
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`✓ _site/ built with ${problems.length} problem(s)`);
