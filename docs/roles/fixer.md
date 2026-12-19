# fixer

Fixes a precise list of review findings in a fresh context and reruns the tests that cover them, then the unit step of each package it changed, once.

**Edits:** code and tests named by the findings · **Default model:** sonnet · **Tools:** Read, Grep, Glob, Edit, Write, Bash

## When to use it
- Every fix round after a review.
- Use it instead of sending the findings back to the original builder.
- Not for new features or for findings that were not written down.
- When a hook or guard refuses a command or an edit, it stops and reports; it does not take the alternative the refusal suggests.
- It runs tests with failures in full and passing tests as a count, the full log in a file.

## What it gets
- A findings file and a report path.
- The files each finding names, and the project's `AGENTS.md`.
- It must not be given the builder's reasoning. It starts fresh and has not seen it.

## What it returns
- A report with one entry per finding:
- **Fixed**, with the test that proves it and its pasted output.
- **Not fixed**, with the reason. A finding it disagrees with gets a written reason, never a silent skip.
- **Assumptions** and **Noticed**, as the builder reports them.
- Writes its report by the same claim-and-evidence rules as the builder.

## Example

```
Use the ai-dev-guild:fixer agent with the findings file .work/tasks/T-12/findings.md. Write your report to .work/tasks/T-12/fix-report.md.
```

## Why it exists
A resumed builder tends to defend its first answer. A fresh fixer reads only the findings, adds a test that fails without each fix, and runs the tests that cover the change, plus the project's guard tests, which a fix can break without any covering test noticing, then the whole unit step of each package it changed, once, before it hands back. The heavy steps run once, later, before merge.

Origin: field-tested — this role ran in a production project's workflow before it was made generic.
