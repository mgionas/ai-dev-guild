---
name: review-panel
description: "Choose who reviews a change, size the panel to the risk, and brief each reviewer with the change and the rules — never the builder's reasoning. Use after a build report arrives."
---

**The builder never reviews their own change.** A reviewer who reads the builder's reasoning tends
to repeat the builder's mistake. Give reviewers the diff, the brief, the project rules and the spec.
They read the report's **Assumptions** after their own first pass.

## Who reviews what

| The change touches | Reviewers |
| --- | --- |
| Any code, however small | `domain-guardian` + `qa-tester` |
| A docs-only change | one combined Sonnet reviewer (domain + QA) |
| A public interface, contract, event or folder structure | add `architect` |
| A migration | `db-migrations` (if not the builder) + `architect` |
| Login, permissions, personal data, uploads, webhooks | add `security-reviewer` |
| High-stakes logic (money, access control, data that cannot be recovered) | a human expert (the product owner or a named expert), plus `security-reviewer` for access |
| A new or changed screen or flow | `ux-researcher` (`research-review`), `design-checker` (`design-review`), `domain-guardian` (add `architect` if it adds a route, a shared layout or navigation structure) |
| A high-risk change | a second, independent model as well (a different model family, if one is available), to reduce shared blind spots |

One combined reviewer is for docs-only changes. Code always gets the panel. If no second model or
no human is available, go ahead with the panel you have and say so in the merge report.

## What each role can deliver

A role can hand back only what its `tools:` line allows. Read the line in the role's file before
you ask for a file or a command.

| Role | Tools | Hands back |
| --- | --- | --- |
| `domain-guardian` | Read, Grep, Glob | findings in its hand-back message; you save them |
| `architect`, `security-reviewer` | Read, Grep, Glob, Bash | findings in its hand-back message; it can run commands |
| `design-checker` | Read, Grep, Glob, Write | its report file; it cannot run anything |
| `qa-tester`, `docs-keeper`, `builder`, `fixer`, `db-migrations` | Read, Grep, Glob, Edit, Write, Bash | a report file and changes |
| `designer`, `copywriter` | Read, Grep, Glob, Edit, Write | a file; it cannot run anything |
| `ux-researcher` | Read, Grep, Glob, Edit, Write, WebSearch, WebFetch | a file; it cannot run anything |
| `stack-advisor` | Read, Grep, Glob, Write, WebSearch, WebFetch | its advice file; it cannot run anything |
| `status-keeper` | Read, Grep, Glob, Bash, Edit, Write | a report file and corrections to the roadmap; it can run commands |
| `token-optimizer` | Read, Grep, Glob, Bash, Write | its report file; it can run commands |
| board roles | Read, Grep, Glob, WebSearch, WebFetch | its case in its hand-back message |

A role without Write returns its findings in the hand-back, and the controller saves them to the
findings file. A role without Bash is never asked to run anything: no tests, no scripts, no
`git`. If the project's copy of a role changes its `tools:`, its row changes with it.

## Rules for the panel

- Findings use one scale: **critical, high, medium, low**. Older words map to it: blocker is
  critical, should-fix is medium, note is low. A question is not a finding: it goes to the owner
  in the decision batch.
- Block only on correctness and on stated requirements. Low findings go to the carried list, not
  into a fix round; security and high-stakes findings of medium and above are always fixed.
- `qa-tester` runs in panel mode here: it edits nothing and reports each missing test as a finding.
- Run reviewers in parallel, each with its own scope. Two reviewers never answer the same question.
- A reviewer does not rerun tests the builder already ran and pasted, unless they doubt the output.
- Ask each for findings with a severity and `file:line`. Merge them into one findings file for the
  `fix-round` skill, with duplicates removed and disagreements between reviewers shown, not hidden.
- Product questions in the findings go to the owner as one batch (`decision-batch`), not to a fixer.

## A branch too big for one reviewer

When a merge brings in a long-lived branch of many tasks (tens of thousands of changed lines), one
final reviewer cannot read it well. Split the final review by area, one reviewer each, in
parallel: for example domain and database, API and background jobs, and screens. Give each the
carried list for its area, to sort into must fix, cheap to fix now, or carry. After the fix round,
resume the same reviewers, where you can, for the confirm-only re-check (the `fix-round` skill).
