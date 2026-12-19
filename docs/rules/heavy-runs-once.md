# Run the heavy checks once, and only where the change reaches

Builders and fixers run the tests that cover their change while they work, and the whole unit
step of every package they changed once before they hand back. The heavy checks (integration,
end-to-end, mutation, the full local check) run a single time, in the strict local check just
before merging, and only on what the change can reach. The one exception is a heavy step the
brief names for a change to routes, contracts or background jobs (its integration tests): the
builder runs it once before its report, and a fixer does not repeat it.

**Why:** Rerunning a twenty-minute suite after every small fix on unchanged code was a large share
of the time spent. Running every suite for a change that reaches none of them is the same waste,
and on a machine shared by several agents it starves everyone else's runs. The unit step is cheap
(minutes) and catches a break in neighbouring code that no covering test reaches, so it is run
once by the builder instead of being found by a strict check that takes an hour. One set of
finished tasks needed nine full strict checks before one passed; several of the failures were
breaks a unit run by the builder would have shown.

**How to apply:**

- Briefs name the covering tests, and say which heavy steps the change needs and why.
- Before hand-back, a builder or fixer runs the full unit step of each package its change touched,
  once. It is not a heavy step: it stays in minutes. Integration, end-to-end and the other heavy
  steps are not part of it, except the one the brief names (see above).
- Before a heavy run, write down which packages or areas the change can reach and which steps
  cover them. Let the build tool decide what is affected; never keep a hand-written map.
- Run the full suite when the change reaches everything (CI files, the check itself, root config,
  a lockfile change that alters existing lines), when the base cannot be found, and before any
  merge that no remote CI checks.
- A file read across package lines is declared as an input of the task that reads it, in the
  build tool's config, and a guard test enforces that. A changed file nobody has classified runs
  everything.
- Every report says, step by step, what ran, what was skipped and why. A skip never reads as a pass.
- Count the places the suite runs (git hooks, the local check, remote CI on the pull request, remote
  CI on main) and give each one full run, no more. A git hook holds fast checks only.
- When several finished tasks go into one pull request, the strict check runs on the set's head as
  it stood when the check started. Tasks that finish meanwhile join the next set; adding one
  restarts the check, and a set that never stops growing never passes.
- Never run two heavy suites at once on a shared machine. If several agents or a self-hosted
  runner share it, check before each run, and hold any push that starts remote CI: see
  [Several agents on one machine](../several-agents-one-machine.md).

**Where it lives:** the `local-ci`, `write-brief`, `fix-round` and `run-task` skills, and the `builder` and `fixer` roles.

Origin: field-tested.
