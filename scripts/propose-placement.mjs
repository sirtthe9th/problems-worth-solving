#!/usr/bin/env node
// Opens a "Place problem NNNN on the map" pull request for every accepted problem that isn't on
// the map yet. Run by .github/workflows/map-propose.yml after a push to main; safe to re-run.
//
// For each unplaced problem it:
//   1. reads the Topic area answer from the problem's issue
//   2. adds the problem id under that area in map/topics.yml (or under "unsorted")
//   3. regenerates map/README.md and runs the check
//   4. pushes map/place-NNNN and opens the pull request
//   5. dispatches the validate workflow on the branch (pull requests opened with the built-in
//      token don't trigger other workflows on their own)
//   6. asks Claude for an advisory placement review, if it's available. If not, it posts a note
//      and carries on: the review never blocks the pull request.
//
// It skips any problem that already has an open map pull request, so running it twice opens
// nothing new. Needs git, gh (with GH_TOKEN) and a clean checkout of main.
//
//   node scripts/propose-placement.mjs [--dry-run]

import { readFileSync, writeFileSync, readdirSync, mkdtempSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { parseDocument } from "yaml";
import { splitFrontmatter } from "./lib/frontmatter.mjs";
import { TOPICS_FILE, UNSORTED, loadTopics, placements, walk, areaForAnswer, areaName, topicAnswerFromIssue, countProblems } from "./lib/topics.mjs";
import { reviewPlacement } from "./review-placement.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DRY = process.argv.includes("--dry-run");
const BASE = "main";
const REPO_URL = process.env.GITHUB_REPOSITORY
  ? `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${process.env.GITHUB_REPOSITORY}`
  : "https://github.com/sirtthe9th/problems-worth-solving";

const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
const git = (...args) => run("git", args);
const gh = (...args) => run("gh", args);

function summaryOf(body) {
  const m = body.match(/^## Summary\s*\n+([\s\S]*?)(?=\n\s*\n|\n## |$)/m);
  return m ? m[1].replace(/\s+/g, " ").trim() : "";
}

// Problems in problems/ that aren't archived and aren't anywhere on the map.
function unplaced() {
  const placed = placements(loadTopics(ROOT).tree);
  return readdirSync(join(ROOT, "problems"))
    .filter((f) => /^\d{4}-.+\.md$/.test(f))
    .sort()
    .map((file) => ({ file, ...splitFrontmatter(readFileSync(join(ROOT, "problems", file), "utf8")) }))
    .filter(({ fm, error }) => !error && fm.status !== "archived" && !placed.has(String(fm.id)));
}

// The path of indexes in the YAML document leading to the node with this id.
function yamlPath(tree, id) {
  let found = null;
  const go = (nodes, path) =>
    (nodes ?? []).forEach((n, i) => {
      const here = [...path, i];
      if (n.id === id) found = here;
      go(n.children, [...here, "children"]);
    });
  go(tree.topics, ["topics"]);
  return found;
}

function addToMap(tree, nodeId, problemId) {
  const doc = parseDocument(readFileSync(join(ROOT, TOPICS_FILE), "utf8"));
  const path = yamlPath(tree, nodeId);
  const list = doc.getIn([...path, "problems"], true);
  if (list) list.add(doc.createNode(problemId));
  else {
    const seq = doc.createNode([problemId], { flow: true });
    seq.flow = true;
    doc.setIn([...path, "problems"], seq);
  }
  // Keep the ids quoted so they stay text, like the rest of the file.
  doc.getIn([...path, "problems"], true).items.forEach((s) => (s.type = "QUOTE_DOUBLE"));
  writeFileSync(join(ROOT, TOPICS_FILE), doc.toString({ lineWidth: 0, flowCollectionPadding: false }));
}

// What the reviewer needs to judge fit: the area's current branches and problems.
function areaOutline(area, titles) {
  if (countProblems(area) === 0 && !(area.children ?? []).length) return "_Nothing here yet. This would be the first problem in this area._";
  const lines = [];
  walk([area], (node, path) => {
    const pad = "  ".repeat(path.length - 1);
    lines.push(`${pad}- **${path.length === 1 ? areaName(node) : node.label}** (\`${node.id}\`)`);
    for (const p of node.problems ?? []) lines.push(`${pad}  - ${p}: ${titles.get(String(p)) ?? ""}`);
  });
  return lines.join("\n");
}

function prBody({ id, file, fm, summary, answer, area, outline }) {
  return `Places problem ${id} on the map. Opened by the map bot after the problem was accepted.

## The problem

**[${id}: ${fm.title}](${REPO_URL}/blob/${BASE}/problems/${file})** (from ${fm.issue})

> ${summary || "_No summary found._"}

## Where it's placed

- **The submitter picked:** ${answer ? `"${answer}"` : "_no answer (submitted before the form asked)_"}
- **So it's placed under:** ${areaName(area)} (\`${area.id}\`)${area.id === UNSORTED ? ". Please move it to a goal before merging." : ""}

## What's already in that area

${outline}

## Review for fit

Before merging, check that this is the best place for it. In this pull request you can:

- move it to a deeper sub-topic, or add a new one under the goal
- list it in a second place too, if people browsing that area would expect to find it
- move it to a different goal

Edit \`${TOPICS_FILE}\`, then run \`npm run index\` so \`map/README.md\` matches. Claude's placement review, if it ran, is in the comments. It's advisory only.
`;
}

async function main() {
  if (!DRY) {
    const dirty = git("status", "--porcelain");
    if (dirty) throw new Error(`the working tree isn't clean:\n${dirty}`);
    git("fetch", "--quiet", "origin", BASE);
  }
  const todo = unplaced();
  if (todo.length === 0) {
    console.log("Every problem is on the map. Nothing to do.");
    return;
  }

  const titles = new Map(
    readdirSync(join(ROOT, "problems"))
      .filter((f) => /^\d{4}-.+\.md$/.test(f))
      .map((f) => [f.slice(0, 4), splitFrontmatter(readFileSync(join(ROOT, "problems", f), "utf8")).fm?.title ?? ""]),
  );

  for (const { file, fm, body } of todo) {
    const id = String(fm.id);
    const branch = `map/place-${id}`;

    const open = DRY ? "" : gh("pr", "list", "--state", "open", "--head", branch, "--json", "number", "--jq", ".[].number");
    if (open) {
      console.log(`${id}: already has an open map pull request (#${open}). Skipping.`);
      continue;
    }

    const issue = String(fm.issue ?? "").match(/\/issues\/(\d+)$/)?.[1];
    let answer = "";
    if (issue && !DRY) {
      try {
        answer = topicAnswerFromIssue(gh("issue", "view", issue, "--json", "body", "--jq", ".body"));
      } catch {
        console.warn(`${id}: couldn't read issue #${issue}; placing it under "${UNSORTED}".`);
      }
    }

    const { tree } = loadTopics(ROOT);
    const area = areaForAnswer(tree, answer);
    const outline = areaOutline(area, titles);
    const summary = summaryOf(body);
    console.log(`${id}: picked "${answer || "(none)"}" → ${area.id}`);
    if (DRY) continue;

    git("checkout", "-B", branch, `origin/${BASE}`);
    addToMap(tree, area.id, id);
    run("node", ["scripts/build-index.mjs"]);
    run("node", ["scripts/build-index.mjs", "--check"]);
    git("add", TOPICS_FILE, "map/README.md");
    git("-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com", "commit", "-m", `Place problem ${id} on the map under ${area.id}`);
    git("push", "--force", "origin", branch);

    const bodyFile = join(mkdtempSync(join(tmpdir(), "map-")), "body.md");
    writeFileSync(bodyFile, prBody({ id, file, fm, summary, answer, area, outline }));
    const url = gh("pr", "create", "--base", BASE, "--head", branch, "--title", `Place problem ${id} on the map`, "--body-file", bodyFile);
    const pr = url.match(/\/pull\/(\d+)/)?.[1];
    console.log(`${id}: opened ${url}`);

    try {
      gh("workflow", "run", "validate.yml", "--ref", branch);
    } catch {
      console.warn(`${id}: couldn't dispatch the validate workflow. Run it by hand on ${branch}.`);
    }

    // Claude's review reads the map as it was before this placement, plus the submitter's pick.
    git("checkout", "--quiet", `origin/${BASE}`, "--", TOPICS_FILE);
    console.log(`${id}: review ${await reviewPlacement({ pr, problemId: id, pick: answer, root: ROOT })}`);
    git("checkout", "--quiet", BASE);
    git("reset", "--quiet", "--hard", `origin/${BASE}`);
  }
}

main().catch((e) => {
  console.error(`propose-placement: ${e.message}`);
  process.exit(1);
});
