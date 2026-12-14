---
id: "0001"
title: "People can't find out what their healthcare will cost them until after they get the bill"
type: hybrid
status: accepted
tags: [healthcare, cost-transparency, personal-finance]
submitted: 2026-12-14
last_reviewed: 2026-12-14
issue: https://github.com/sirtthe9th/problems-worth-solving/issues/3
purpose: "Requirements for letting people see what their healthcare will cost them, under each plan they are weighing, before they get care or make a job decision."
---

# Problem 0001: People can't find out what their healthcare will cost them until after they get the bill

## Summary

People choosing a health plan, a provider or a job can't find out in advance what their care will actually cost them, so they can't budget for it or weigh it in big decisions.

## The headline number

[to confirm: a sourced figure for how many people get a medical bill they didn't expect, or carry medical debt, with the year.]

## Who is affected

- Anyone in the US who pays for healthcare: people on employer plans, marketplace plans, or no insurance at all.
- The people hit hardest are those making a decision where health costs swing the outcome:
  - choosing between plans at open enrollment
  - changing jobs or going self-employed, and so losing an employer plan
  - planning a known procedure or managing an ongoing condition
- Roughly how many: [to confirm]. Everywhere in the US, not one region.

## The problem, as observed

1. A person needs to decide something: which plan, which provider, or whether they can afford to change jobs.
2. To decide, they need three numbers:
   - what a service costs at a given provider
   - what their plan will pay
   - what's left for them to pay, across a whole year of expected care
3. **The price is hard to get.** Providers rarely quote one up front. Published price files exist but are hard to read. The billed amount, the negotiated rate and the cash price are all different numbers.
4. **Coverage is hard to apply.** Deductibles, coinsurance, copays, out-of-pocket maximums, networks and prior authorization all interact. A plan summary doesn't tell you what *your* year will cost.
5. **The budget link is missing.** Even with both numbers, nothing turns "my expected care this year" into a monthly cost that sits beside rent and groceries.
6. So people decide on premium alone, or on guesswork. They find out the real cost when the bills arrive, which is too late to choose differently.

## How we know

- **First-hand:** as someone comparing plans ahead of a move away from employer coverage. Getting a full-year cost for one household meant listing every service, possible event and network status by hand, plan by plan. It took many hours across many sources.
- The federal government has passed rules to make prices public. Their existence is evidence the problem is recognized; whether they've fixed it is the open question:
  - the Hospital Price Transparency rule [to confirm: link]
  - the Transparency in Coverage rule for insurers [to confirm: link]
  - the No Surprises Act's Good Faith Estimates for uninsured and self-pay patients [to confirm: link]
- Healthcare costs as a share of household financial strain, and medical debt: [to confirm: a survey source, e.g. KFF].

**Baseline.**

| Measure | Figure | Source | Year |
|---|---|---|---|
| People who received an unexpected medical bill | [to confirm] | [to confirm] | [to confirm] |
| Time to build a full-year cost estimate for one household, by hand | Many hours across many sources | First-hand, above | 2026 |

## What exists today

- **Hospital price files and insurer cost estimators,** required by the rules above. They fall short because of the format and coverage [to confirm], and they price one service, not a year.
- **Price-comparison sites** for procedures. These show a typical price, not what *your* plan leaves you to pay [to confirm: which ones, and their limits].
- **The marketplace plan finder** (HealthCare.gov and state exchanges). It estimates yearly costs from a rough usage level, not from a list of the care you expect [to confirm].
- **Insurance brokers and navigators** help pick a plan. The help varies, and brokers can be paid by the plans they recommend [to confirm].
- **Spreadsheets by hand.** This is what actually works today, and it's very time-consuming.

## Scale and impact

- **Money:** surprise bills, medical debt, and picking the wrong plan for the care you actually need.
- **Career and life decisions:** people stay in jobs they'd otherwise leave, or don't start a business, because they can't price the cost of losing employer coverage. Size of this effect: [to confirm].
- **Stress:** the uncertainty itself is a cost, and it comes on top of being unwell.
- **How often:** every open enrollment, every job change, and every planned procedure.

## Who might be left out

- People with no insurance vocabulary, or who read English less well, who are the least able to use plan documents today.
- People without a computer, who would be doing this on a phone.
- People already managing an illness, who have the least time and energy for a long comparison.
- People who are uninsured, for whom "what my plan pays" doesn't apply, and who need the self-pay price.

## Constraints

- **Health data is sensitive.** A solution must work without collecting a person's medical history, or must store it only on their own device.
- **Prices and plans vary** by state, network and year. Anything built has to show how current its data is.
- **Not medical or insurance advice.** Show the numbers and the method. Don't tell anyone which plan to buy.
- **Plain language** for people with no insurance vocabulary. Usable on a phone.
- **Free to the person using it.**

## Targets and indicators

| Target | What it means | Indicator |
|---|---|---|
| 0001.1 | A person can list their expected care for a year (known visits, prescriptions, possible events) and see, for each plan they're considering, an estimated yearly and monthly cost they'd pay, with every line item shown. | Share of test users who reach a per-plan yearly estimate, from a solution's usability tests |
| 0001.2 | They can do that in under an hour, without an insurance background. | Median minutes to a finished estimate, from the same tests |
| 0001.3 | They can carry the monthly figure into a budget, or into a "can I afford this job change?" comparison. | Share of users who export or copy the monthly figure, from the solution's own counts |
| 0001.a | A source of prices and plan rules that a solution can use, with its date. | A documented data source in the solution's `SOLUTION.md` |
| 0001.b | A plain-words glossary of the insurance terms the estimate uses. | The glossary exists and is linked from the estimate |

## Requirements

| ID | Priority | Requirement |
|---|---|---|
| R1 | Must | Turn a list of expected care into an estimated yearly out-of-pocket cost for a given plan, applying the deductible, coinsurance, copays and out-of-pocket maximum. |
| R2 | Must | Show every line item and the math behind the total, not a single number. |
| R3 | Must | Separate known costs (premiums, regular care) from possible ones (an ER visit, a surgery), and show both. |
| R4 | Must | Say where each price came from and how old it is. |
| R5 | Should | Compare two or more plans side by side, including "my employer plan" vs. "marketplace or self-employed." |
| R6 | Should | Explain each insurance term in plain words where it's used. |
| R7 | Should | Account for whether a provider is in-network for each plan. |
| R8 | Could | Export a monthly figure to a budget. |
| R9 | Could | A guided version for volunteers (navigators, financial coaches) to use with someone. |

## Out of scope

- Prescribing a specific solution. Different approaches are welcome to compete.

## How this could be misused or cause harm

- **Health data harvesting:** a tool that collects conditions and prescriptions could sell or leak them.
- **Steering:** a tool funded by an insurer or broker could quietly favour their plans.
- **False confidence:** an estimate presented as a quote could lead someone into a plan that doesn't cover them, then a large bill. Estimates must be labelled as estimates.
- **Scams:** fake "plan comparison" sites already exist to collect leads and sell junk insurance [to confirm]. A solution shouldn't look like one or lead people to one.

## Open questions

- [ ] Links for the three federal transparency rules, and how well each works in practice
- [ ] A source for how many people stay in a job for its health coverage
- [ ] A source for medical debt and healthcare costs as a share of household strain
- [ ] Which existing tools come closest, and exactly where they stop
- [ ] A sourced headline number and a baseline figure for unexpected medical bills

## Progress

- 2026-12: Accepted ([issue #3](https://github.com/sirtthe9th/problems-worth-solving/issues/3)). Baseline not yet sourced.
