<!-- purpose: The rules for AI coding assistants (and the people using them) working in this repository, condensed from CONTRIBUTING.md and SAFETY.md. -->

# Instructions for AI assistants

You're working in a public hub of problems and their solutions. A person is responsible for everything
you help them submit.

## Layout

- `problems/NNNN-slug.md`: one requirements doc per accepted problem. Frontmatter is validated.
- `solutions/NNNN-slug/SOLUTION.md`: one solution per folder. `NNNN` is the problem id. Code and other
  material for that solution sit in the same folder.
- `site/`: the landing page. `npm run site` builds it into `_site/` with a card for each problem; the
  `pages` workflow publishes it on every push to main.
- `map/topics.yml`: the map of problems by topic area. `map/README.md` is generated from it.
- `templates/`: copy these. Don't edit them as part of a problem or solution change.
- `problems/README.md` and `solutions/README.md`: the tables between the `index` markers are generated.
  Run `npm run index`; never edit them by hand.

## Rules

1. **Facts or blanks.** Never invent evidence, statistics, sources, or "how it works here" facts. If you
   don't have a source, write `[to confirm]` and add it to the Gaps or Open questions list.
2. **Roles, not names.** Never name or identify a private individual.
3. **Problem docs describe the problem only.** Don't add a solution to a problem doc.
4. **Follow the solution framework in order** (CONTRIBUTING.md): field, situation, users, access, steps,
   then around the steps. Don't skip to the steps.
5. **No money, no secrets, no real personal data**, including in test fixtures. See SAFETY.md.
6. **Stay in your folder.** A change to a solution touches only that solution's folder, plus the
   regenerated index.
7. **Never place a problem on the map as part of a problem pull request.** Placements land only in a
   "Place problem NNNN on the map" pull request, which the bot opens. In `map/topics.yml` the top level
   is fixed (the 17 UN Sustainable Development Goals, then `unsorted`), and topic ids are permanent:
   change a label, never an id. Run `npm run index` after editing it.
8. **Target ids are permanent.** In a problem doc's Targets and indicators table, never renumber or
   reuse an id (`0001.1`, `0001.a`); add new ones at the end. Numbered targets are outcomes for people,
   lettered targets are what has to exist for them.
9. **Progress is append-only.** Add dated, sourced entries at the bottom of a problem's Progress section.
   Never edit or delete an earlier entry, and never record progress you can't source.
10. **Run `npm run check` before proposing a pull request**, and leave it failing rather than weakening a
   check to make it pass.
