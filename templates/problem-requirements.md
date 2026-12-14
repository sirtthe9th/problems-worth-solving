---
# Copy this file to problems/NNNN-short-slug.md (NNNN = the next free 4-digit number).
# A maintainer usually does this when promoting an accepted issue. Delete these comment lines.
id: "0000"
title: Short name of the problem, not of a solution
type: unsure # social | technical | hybrid | unsure
status: accepted # accepted | claimed | in-progress | shipped | archived
tags: []
submitted: 2026-01-01
last_reviewed: 2026-01-01
issue: https://github.com/sirtthe9th/problems-worth-solving/issues/0
purpose: One sentence naming who has this problem and what this doc decides, e.g. "Requirements for getting groceries to housebound seniors in small towns without a delivery service."
---

# Problem NNNN: Title

> **Describe the problem, not a solution.** A good problem doc leaves room for a volunteer group, an app,
> and a change in process to all compete. If you already have a solution in mind, write it up separately
> with `templates/solution-proposal.md`.
>
> **Facts or blanks.** Every claim either cites a source (a link, a report, "I've seen this at…") or is
> marked `[to confirm]`. **Roles, not names**: describe groups of people, never a named private person.

## Summary

One sentence: who is affected, and what goes wrong for them.

## The headline number

One line that makes the size of the problem real to someone outside the field, with its source and year:
"About 1 in 4 renters in [place] spend more than half their income on rent (source, 2025)." If there's no
number yet, write `[to confirm]`. A maintainer can fill this in during triage; submitters don't have to.

## Who is affected

The group of people who live with this problem. How many, roughly, and where? Is it one town, one
kind of workplace, everywhere?

## The problem, as observed

What actually happens today, step by step, from the point of view of the people affected. Where does it
break down?

## How we know

Evidence: links, data, news, research, or first-hand experience (say whose, by role: "as a parent of a
child in…"). Mark anything unverified `[to confirm]`.

**Baseline.** The best starting figure for the problem today: the number, where it comes from, and the
year. Progress is measured against this, so it's worth getting right. `[to confirm]` is fine at first.

| Measure | Figure | Source | Year |
|---|---|---|---|
| | | | |

## What exists today

Services, apps, programs or workarounds that already try to solve this, and why they fall short.
**Search before you submit.** If something good already exists, the best "solution" may be pointing
people to it.

## Scale and impact

What it costs the people affected: time, money, health, safety, dignity. How often does it happen?

## Who might be left out

The people who have this problem but are least likely to report it, find a fix, or use one: people
without a computer or a reliable connection, people who work during the day, people who don't read
English well, people outside cities, people with disabilities. Name the groups this problem's fix could
miss, so solutions can plan for them from the start.

## Constraints

Anything a solution has to respect: cost, privacy, accessibility, language, legal rules, geography,
technology people do or don't have.

## Targets and indicators

How we would know the problem is being solved. Two kinds of target:

- **Numbered targets (`NNNN.1`, `NNNN.2`)** are outcomes for the people affected: what changes in their
  lives.
- **Lettered targets (`NNNN.a`, `NNNN.b`)** are what has to exist for those outcomes to happen: a data
  source, a partner, a tool, a trained volunteer. They let a solution show real progress before the
  outcome moves.

Each target gets one **indicator**: the thing you'd count, and where the count would come from.

| Target | What it means | Indicator |
|---|---|---|
| NNNN.1 | "A housebound person can get groceries within 48 hours of asking" | Median hours from request to delivery, from the solution's own log |
| NNNN.a | | |

## Requirements

Give each one an ID so solutions can show which ones they meet.

| ID | Priority | Requirement |
|---|---|---|
| R1 | Must | |
| R2 | Should | |
| R3 | Could | |

## Out of scope

What this problem doc deliberately does not cover.

## How this could be misused or cause harm

Required. Who could exploit a solution to this, and how? Scams, data harvesting, access to vulnerable
people, surveillance, harassment. Solutions must answer this section.

## Open questions

- [ ] Anything still `[to confirm]`, repeated here.

## Progress

Dated entries only, newest at the bottom, and never rewritten: each line says what moved, against which
target, and the source. This is how people who came by once can see that something happened.

- YYYY-MM: Accepted. Baseline recorded as `[to confirm]`.
