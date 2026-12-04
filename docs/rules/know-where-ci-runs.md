# Know where CI runs

Each project keeps one page saying what its CI runs on: hosted or self-hosted, operating system,
cores, memory, how many jobs run at once and what else uses the machine. Briefs that touch CI,
build config, test timeouts or heavy tests link it, and the local check imitates the smallest
runner's limits.

**Why:** Builds and tests that passed on a developer machine ran out of memory, or timed out, on a
runner with half the cores and memory. Agents raised test timeouts before anyone
looked at the machine, because nothing in their briefs said CI was smaller.

**How to apply:**

- Write the page from the [template](../../plugin/skills/local-ci/ci-environment-template.md) and
  link it from `AGENTS.md`. Change it in the same pull request as any runner change.
- Run the local check with CI's heap cap, core count, time zone and locale.
- More test workers than CI has is the owner's choice. Imitating the smallest runner stays the
  default. The owner may run a heavy step faster locally, for example the suites one after another
  with more workers, and accept that the step no longer imitates the runner. Cap the number by the
  machine's cores (for example `min(<the number chosen>, os.availableParallelism())`, Node 18.14+),
  because CI often runs the same command. Do it only for a step remote CI also runs on the real
  runner, so a test that needs the small machine's limits still fails somewhere before merge. Write
  the choice on the "where CI runs" page. The figures are in the
  [local-ci skill](../../plugin/skills/local-ci/SKILL.md).
- A test that times out only on CI is a question about the machine first. Do not raise the timeout
  until you know why it is slow there.
- A self-hosted runner gets its own user account, never runs fork pull requests and never serves a
  public repository.

**Where it lives:** the `local-ci`, `setup` and `write-brief` skills; [Where CI runs](../where-ci-runs.md).

Origin: field-tested.
