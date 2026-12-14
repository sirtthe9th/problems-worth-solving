#!/usr/bin/env node
// Builds the landing page into _site/ for GitHub Pages: copies site/, draws the map of problems
// (between the map markers in site/index.html) from map/topics.yml, and fills the problem cards
// (between the problems markers) from each problem doc, with their topic chips and area filters.
//
//   node scripts/build-site.mjs

import { readFileSync, writeFileSync, readdirSync, mkdirSync, cpSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { splitFrontmatter } from "./lib/frontmatter.mjs";
import { loadTopics, placements, countProblems, areaName } from "./lib/topics.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_site");
const REPO = "https://github.com/sirtthe9th/problems-worth-solving";
const START = "<!-- problems:start -->";
const END = "<!-- problems:end -->";
const MAP_START = "<!-- map:start -->";
const MAP_END = "<!-- map:end -->";
const LINE_COLOURS = ["#e6261f", "#0a5cff", "#ffb400", "#00a05a"]; // the page's four line colours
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

// ---------- the map ----------
const { tree } = loadTopics(ROOT);
const live = new Set(problems.map((p) => String(p.fm.id)));
const byId = new Map(problems.map((p) => [String(p.fm.id), p]));
// Only areas that hold a live (not archived) problem are drawn, so a new visitor isn't met by 17
// empty goals.
const prune = (node) => {
  const children = (node.children ?? []).map(prune).filter(Boolean);
  const probs = (node.problems ?? []).map(String).filter((id) => live.has(id));
  return children.length || probs.length ? { ...node, children, problems: probs } : null;
};
const areas = tree.topics.map(prune).filter(Boolean);
const where = placements({ topics: areas });
const docUrl = (file) => `${REPO}/blob/main/problems/${file}`;
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// markmap's node tree: { content (HTML), children, payload }.
function mmNode(node, depth, colour) {
  const label = depth === 1 ? areaName(node) : node.label;
  return {
    content: `${esc(label)} <span class="mm-n">${countProblems(node)}</span>`,
    payload: { c: colour },
    children: [
      ...node.children.map((c) => mmNode(c, depth + 1, colour)),
      ...node.problems.map((id) => {
        const p = byId.get(id);
        return { content: `<a href="${esc(docUrl(p.file))}" title="${esc(p.fm.title)}">${esc(id)} · ${esc(short(p.fm.title, 56))}</a>`, payload: { c: colour }, children: [] };
      }),
    ],
  };
}
const mmData = {
  content: "Problems Worth Solving",
  payload: { c: "#111111" },
  children: areas.map((a, i) => mmNode(a, 1, LINE_COLOURS[i % LINE_COLOURS.length])),
};

// The same tree as nested lists: what shows without JavaScript, and for screen readers.
function listItem(node, depth) {
  const label = depth === 1 ? areaName(node) : node.label;
  const about = node.about ? ` <span class="about">${esc(node.about)}</span>` : "";
  const kids = [
    ...node.children.map((c) => listItem(c, depth + 1)),
    ...node.problems.map((id) => {
      const p = byId.get(id);
      const others = (where.get(id) ?? []).filter((path) => path.at(-1).id !== node.id).map((path) => path.map((x, i) => (i === 0 ? areaName(x) : x.label)).join(" › "));
      const also = others.length ? ` <span class="also">Also under: ${esc(others.join("; "))}</span>` : "";
      return `<li class="leaf"><a href="${esc(docUrl(p.file))}">${esc(id)}: ${esc(p.fm.title)}</a>${also}</li>`;
    }),
  ];
  return `<li><b>${esc(label)}</b> <span class="count">(${countProblems(node)})</span>${about}${kids.length ? `<ul>${kids.join("")}</ul>` : ""}</li>`;
}

const mapHtml = areas.length
  ? `<div class="mindmap" hidden><svg id="mindmap" aria-hidden="true"></svg><p class="small">Click a topic to open or close it. Click a problem to read it.</p></div>
<details class="maplist" open><summary>The map as a list</summary><ul class="tree">${areas.map((a) => listItem(a, 1)).join("")}</ul></details>
<script type="application/json" id="map-data">${JSON.stringify(mmData).replace(/</g, "\\u003c")}</script>`
  : `<p>The map fills in as problems are accepted.</p>`;

// Top-level areas each problem sits under, for its chips and the filters.
const areasOf = (id) => [...new Map((where.get(id) ?? []).map((path) => [path[0].id, path[0]])).values()];

const card = ({ file, fm, summary }) => {
  const [typeLabel, colours] = TYPES[fm.type] ?? TYPES.unsure;
  const mine = areasOf(String(fm.id));
  const chips = mine.length ? `<ul class="chips">${mine.map((a) => `<li>${esc(areaName(a))}</li>`).join("")}</ul>` : "";
  const dots = colours.map((c) => `<span class="dot" style="background:var(${c})"></span>`).join("");
  return `<li class="card" data-areas="${esc(mine.map((a) => a.id).join(" "))}">
    <div class="meta"><span class="id">${esc(fm.id)}</span><span>${dots}${esc(typeLabel)}</span><span>· ${esc(fm.status)}</span></div>
    <h3>${esc(fm.title)}</h3>
    <p>${esc(summary)}</p>
    ${chips}
    <div class="links"><a href="${REPO}/blob/main/problems/${esc(file)}">Read the requirements</a><a href="${esc(fm.issue)}">Discuss</a></div>
  </li>`;
};

const filters = areas.length > 1
  ? `<div class="filters" role="group" aria-label="Show problems in one area" hidden><button type="button" aria-pressed="true" data-area="">All areas</button>${areas.map((a) => `<button type="button" aria-pressed="false" data-area="${esc(a.id)}">${esc(areaName(a))}</button>`).join("")}</div>\n`
  : "";
let html = problems.length
  ? `${filters}<ul class="cards">\n${problems.map(card).join("\n")}\n</ul>`
  : `<p>No problems have been accepted yet. <a href="${REPO}/issues/new?template=1-problem.yml">Be the first to submit one.</a></p>`;
if (problems.length < EARLY_UNTIL) {
  html += `\n<div class="early"><p><b>Early days.</b> The list is short because the hub is new. If you've noticed a problem worth solving, <a href="${REPO}/issues/new?template=1-problem.yml">submit it</a> or <a href="${REPO}/issues/new?template=3-quick-idea.yml">jot down a quick idea</a>.</p></div>`;
}

const fill = (page, start, end, inner) => {
  const a = page.indexOf(start);
  const b = page.indexOf(end);
  if (a === -1 || b < a) throw new Error(`site/index.html is missing the ${start} … ${end} markers`);
  return `${page.slice(0, a + start.length)}\n${inner}\n${page.slice(b)}`;
};
let page = readFileSync(join(ROOT, "site", "index.html"), "utf8");
page = fill(page, MAP_START, MAP_END, mapHtml);
page = fill(page, START, END, html);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "site"), OUT, { recursive: true });
writeFileSync(join(OUT, "index.html"), page);
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`✓ _site/ built with ${problems.length} problem(s) in ${areas.length} area(s) on the map`);
