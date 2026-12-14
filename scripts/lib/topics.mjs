// Shared by build-index.mjs, build-site.mjs and propose-placement.mjs: load map/topics.yml,
// validate it, and answer questions about it (where a problem sits, which top-level area a
// form answer means, what the Mermaid mind map looks like).

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

export const TOPICS_FILE = "map/topics.yml";
export const UNSORTED = "unsorted";
export const NOT_SURE = "Not sure";

// The UN Sustainable Development Goals, in order (https://sdgs.un.org/goals). The top level of
// the map must be exactly these, then "unsorted". Short names as the UN writes them.
export const SDGS = [
  "No Poverty",
  "Zero Hunger",
  "Good Health and Well-being",
  "Quality Education",
  "Gender Equality",
  "Clean Water and Sanitation",
  "Affordable and Clean Energy",
  "Decent Work and Economic Growth",
  "Industry, Innovation and Infrastructure",
  "Reduced Inequalities",
  "Sustainable Cities and Communities",
  "Responsible Consumption and Production",
  "Climate Action",
  "Life Below Water",
  "Life on Land",
  "Peace, Justice and Strong Institutions",
  "Partnerships for the Goals",
];

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// The text a top-level node shows in the Problem form's Topic area dropdown.
export const formOption = (node) => (node.goal ? `Goal ${node.goal}: ${node.label}` : NOT_SURE);

// A short display name for a top-level node: "Goal 3 · Good Health and Well-being".
export const areaName = (node) => (node.goal ? `Goal ${node.goal} · ${node.label}` : node.label);

export function loadTopics(root) {
  const text = readFileSync(join(root, TOPICS_FILE), "utf8");
  return { text, tree: parse(text) ?? {} };
}

// Walk every node, depth first. visit(node, path) where path is the list of ancestors + node.
export function walk(nodes, visit, path = []) {
  for (const node of nodes ?? []) {
    const here = [...path, node];
    visit(node, here);
    walk(node.children, visit, here);
  }
}

// Validate the tree. Returns a list of error strings (empty when it's fine).
// problemIds: the set of ids that exist in problems/.
export function validateTopics(tree, problemIds) {
  const errors = [];
  const top = tree.topics;
  if (!Array.isArray(top)) return [`"topics" must be a list`];

  const expected = [...SDGS.map((label, i) => ({ goal: i + 1, label })), { goal: undefined, id: UNSORTED }];
  if (top.length !== expected.length) {
    errors.push(`the top level must be the 17 UN Sustainable Development Goals in order, then "${UNSORTED}" (found ${top.length} nodes)`);
  }
  expected.forEach((want, i) => {
    const got = top[i];
    if (!got) return;
    if (want.id === UNSORTED) {
      if (got.id !== UNSORTED || got.goal !== undefined) errors.push(`the last top-level node must be "${UNSORTED}" with no goal number`);
    } else if (got.goal !== want.goal || got.label !== want.label) {
      errors.push(`top-level node ${i + 1} must be goal ${want.goal}, "${want.label}" (got goal ${JSON.stringify(got.goal)}, ${JSON.stringify(got.label)})`);
    }
  });

  const seen = new Set();
  walk(top, (node, path) => {
    const where = path.map((n) => n.id ?? "?").join(" › ");
    if (typeof node.id !== "string" || !SLUG.test(node.id)) errors.push(`${where}: "id" must be a lowercase slug like healthcare-costs`);
    else if (seen.has(node.id)) errors.push(`${where}: id "${node.id}" is used more than once`);
    else seen.add(node.id);
    if (typeof node.label !== "string" || !node.label.trim()) errors.push(`${where}: "label" is required`);
    if (node.about !== undefined && typeof node.about !== "string") errors.push(`${where}: "about" must be one line of text`);
    if (path.length > 1 && node.goal !== undefined) errors.push(`${where}: only top-level nodes have a goal number`);
    if (node.children !== undefined && !Array.isArray(node.children)) errors.push(`${where}: "children" must be a list`);
    if (node.problems !== undefined) {
      if (!Array.isArray(node.problems)) errors.push(`${where}: "problems" must be a list like ["0001"]`);
      else {
        const here = new Set();
        for (const p of node.problems) {
          const id = String(p);
          if (typeof p !== "string" || !/^\d{4}$/.test(id)) errors.push(`${where}: problem ${JSON.stringify(p)} must be a quoted 4-digit id like "0001"`);
          else if (!problemIds.has(id)) errors.push(`${where}: problem "${id}" doesn't match any file in problems/`);
          if (here.has(id)) errors.push(`${where}: problem "${id}" is listed twice`);
          here.add(id);
        }
      }
    }
    for (const key of Object.keys(node)) {
      if (!["id", "goal", "label", "about", "children", "problems"].includes(key)) errors.push(`${where}: unknown key "${key}"`);
    }
  });
  return errors;
}

// Map of problem id -> list of paths (each path = list of nodes from top level down).
export function placements(tree) {
  const out = new Map();
  walk(tree.topics, (node, path) => {
    for (const p of node.problems ?? []) {
      const id = String(p);
      if (!out.has(id)) out.set(id, []);
      out.get(id).push(path);
    }
  });
  return out;
}

// How many distinct problems sit in this node or anywhere under it.
export function countProblems(node) {
  const ids = new Set();
  walk([node], (n) => (n.problems ?? []).forEach((p) => ids.add(String(p))));
  return ids.size;
}

// The top-level node a Topic area answer from the form points at. Anything unrecognised,
// "Not sure" or a blank answer goes to unsorted.
export function areaForAnswer(tree, answer) {
  const a = String(answer ?? "").trim();
  return tree.topics.find((n) => n.goal && formOption(n) === a) ?? tree.topics.find((n) => n.id === UNSORTED);
}

// The "### Topic area" answer from an issue body written by the Problem form.
export function topicAnswerFromIssue(body) {
  const m = String(body ?? "").match(/^###\s+Topic area\s*\n+([\s\S]*?)(?=\n###\s|$)/m);
  const answer = m ? m[1].trim() : "";
  return answer && answer !== "_No response_" ? answer : "";
}

// ---------- map/README.md ----------

// Mermaid mindmap text can't hold brackets, quotes or parentheses safely.
const mm = (s) => String(s).replace(/["()[\]{}<>`]/g, "").replace(/\s+/g, " ").trim();
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// Generated body for map/README.md (between the index markers). problems: Map id -> { title, file }.
export function mapMarkdown(tree, problems) {
  const shown = tree.topics.filter((n) => countProblems(n) > 0);
  if (shown.length === 0) return "_No problems are on the map yet._";
  const where = placements(tree);

  let k = 0;
  const lines = ["```mermaid", "mindmap", "  root((Problems Worth Solving))"];
  const draw = (node, depth) => {
    if (countProblems(node) === 0) return;
    const pad = "  ".repeat(depth);
    lines.push(`${pad}n${++k}[${mm(depth === 2 ? areaName(node) : node.label)}]`);
    for (const c of node.children ?? []) draw(c, depth + 1);
    for (const p of node.problems ?? []) {
      const title = problems.get(String(p))?.title ?? "";
      lines.push(`${pad}  n${++k}(${mm(`${p}: ${short(title, 48)}`)})`);
    }
  };
  shown.forEach((n) => draw(n, 2));
  lines.push("```");

  const list = [];
  const item = (node, depth) => {
    const n = countProblems(node);
    if (n === 0) return;
    const pad = "  ".repeat(depth);
    list.push(`${pad}- **${depth === 0 ? areaName(node) : node.label}** (${n})`);
    for (const c of node.children ?? []) item(c, depth + 1);
    for (const p of node.problems ?? []) {
      const id = String(p);
      const prob = problems.get(id);
      const others = (where.get(id) ?? []).filter((path) => path.at(-1) !== node).map((path) => path.map((x, i) => (i === 0 ? areaName(x) : x.label)).join(" › "));
      const also = others.length ? ` Also under: ${others.join("; ")}.` : "";
      list.push(`${pad}  - [${id}: ${prob?.title ?? id}](../problems/${prob?.file ?? ""})${also}`);
    }
  };
  shown.forEach((n) => item(n, 0));

  return [...lines, "", "The same map as a list:", "", ...list].join("\n");
}
