# Mistakes that keep happening

AI agents (and people) make the same few mistakes again and again. Every item below is a kind of
bug that review kept catching. Each comes with a tiny reproduction, so you can spot it, and a fix.

Copy the ones that fit into your project's `AGENTS.md`. Then add your own: whenever review finds
the same kind of bug a second time, write it down with its reproduction. A written-down mistake
with an example is far less likely to come back.

**In the code:**
[Failing open](#failing-open) ·
[A key from outside indexes a plain object](#a-key-from-outside-indexes-a-plain-object) ·
[A secret riding inside an error](#a-secret-riding-inside-an-error) ·
[A control that becomes the outage](#a-control-that-becomes-the-outage) ·
[A table nobody deletes from](#a-table-nobody-deletes-from) ·
[No timeout on the slow path](#no-timeout-on-the-slow-path) ·
[Assuming one country](#assuming-one-country) ·
[A hand-made version of a feature the framework already has](#a-hand-made-version-of-a-feature-the-framework-already-has)

**In the tests and checks:**
[A test that cannot fail](#a-test-that-cannot-fail) ·
[A check that never runs](#a-check-that-never-runs) ·
[A measurement something else can move](#a-measurement-something-else-can-move) ·
[Evidence gathered where something repairs the bug](#evidence-gathered-where-something-repairs-the-bug) ·
[Testing everything for a change that reaches nothing](#testing-everything-for-a-change-that-reaches-nothing) ·
[A hand-kept list of what reads what](#a-hand-kept-list-of-what-reads-what) ·
[Believing the label instead of the artifact](#believing-the-label-instead-of-the-artifact) ·
[CI is a smaller machine](#ci-is-a-smaller-machine) ·
[Raising a timeout to hide a starved machine](#raising-a-timeout-to-hide-a-starved-machine) ·
[A timed-out scan that keeps running](#a-timed-out-scan-that-keeps-running) ·
[A flaky test carried instead of fixed](#a-flaky-test-carried-instead-of-fixed)

**In the way agents work:**
[Editing the decision to match the code](#editing-the-decision-to-match-the-code) ·
[Killing processes by pattern](#killing-processes-by-pattern) ·
[Test workers left running after an agent stops](#test-workers-left-running-after-an-agent-stops) ·
[A commit that sweeps in someone else's staged files](#a-commit-that-sweeps-in-someone-elses-staged-files) ·
[Resuming the builder to fix its own findings](#resuming-the-builder-to-fix-its-own-findings) ·
[History where the reason should be](#history-where-the-reason-should-be) ·
[A deferred part of a copied pattern](#a-deferred-part-of-a-copied-pattern) ·
[Internal references in public API text](#internal-references-in-public-api-text) ·
[A merge step that carried on](#a-merge-step-that-carried-on) ·
[A designer reviewed its own frames](#a-designer-reviewed-its-own-frames) ·
[Intent-to-add on a whole folder](#intent-to-add-on-a-whole-folder) ·
[A branch merged before its review](#a-branch-merged-before-its-review)

**In the designs:**
[Padding placed by hand instead of a stack layout](#padding-placed-by-hand-instead-of-a-stack-layout) ·
[Typed glyphs instead of icon components](#typed-glyphs-instead-of-icon-components) ·
[An empty state under real rows](#an-empty-state-under-real-rows) ·
[A feature with no way in](#a-feature-with-no-way-in)

---

## Failing open

An input the code did not expect ends up on the "allow" side of a comparison.

```js
const PLANS = ["enterprise", "team", "free"]; // most powerful first
const canExport = (plan) => PLANS.indexOf(plan) <= PLANS.indexOf("team");

canExport("free"); // false, as intended
canExport("Free"); // indexOf → -1, and -1 <= 1 → true
```

One wrong capital letter, and the weakest plan gets more than the strongest.

**Fix:** decide what an unknown value means, and make it mean "no". Turn outside input into a
closed set of known values at the edge, and treat "not found" as its own case.

## A key from outside indexes a plain object

```js
const REGION_URL = {
  eu: "https://eu.example.com",
  us: "https://us.example.com",
};
const url = REGION_URL[req.query.region]; // ?region=toString → a function
```

Every plain object inherits `toString`, `constructor`, `__proto__` and more. TypeScript says the
value is a string; at run time it can be anything those names hold.

**Fix:** use a `Map`, check `Object.hasOwn(record, key)` first, or create the record with
`Object.create(null)`.

## A secret riding inside an error

```js
try {
  await sendSms(phone, `Your code is ${code}`);
} catch (error) {
  logger.warn(`SMS failed: ${error.message}`); // the client library quotes the request body
}
```

Database drivers, HTTP clients and SDKs often put their inputs into the error message. One failure
is enough to copy a phone number or a one-time code into your logs and your error tracker.

**Fix:** treat every error you did not create as if it holds its inputs. Log your own short message
and an error code; keep the raw error out of anywhere personal data may not go.

## A control that becomes the outage

```js
// "Protect the SMS bill": at most 1,000 verification texts per day, for everyone.
if ((await countToday("sms")) >= 1000) return refuse();
```

An attacker who requests 1,000 codes, even for numbers that do not exist, has now locked every real
user out until midnight. The limit meant to stop abuse is the abuse.

**Fix:** for each limit, ask whom it refuses once an attacker has used it up. Limit per account,
per number or per address first; make anything global far larger than one attacker can reach. And
do the sum: write down how many requests it takes to hit the limit and what they cost the attacker.

## A table nobody deletes from

An `events` or `attempts` table that only ever grows is fast in the first month. Later, the query
that counts "attempts in the last hour" scans millions of rows, and if it runs while holding a lock,
every request behind it waits.

**Fix:** a new table comes with its retention in the same change: what deletes old rows, and when.
Check the queries that read it with `EXPLAIN` on realistic data.

## No timeout on the slow path

```js
await db.transaction(async (tx) => {
  await tx.lock("account", id);
  await paymentProvider.charge(card); // no timeout; the provider hangs
});
```

Each waiting request now holds a database connection. When the small pool is used up, pages that
have nothing to do with payments fail too.

**Fix:** many fast refusals are survivable; a few stuck requests are not. Every call that can wait
gets a timeout, and nothing waits on the network while holding a lock or a pooled connection.

## Assuming one country

For products that serve more than one country, currency or language.

```js
const cents = Math.round(price * 100); // wrong for currencies with 0 or 3 decimals
const due = new Date();
due.setDate(due.getDate() + 30); // the server's time zone, not the user's
const label = `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`; // one country's date order
```

Each line works where it was written and fails somewhere else: an amount off by a factor of 100 or
10, a due date a day early for users east or west of the server, a date read the wrong way round.

**Fix:** keep money with its currency code and read the minor unit from it; store UTC and convert
with an IANA time zone; format with the user's locale. See
[Assume no country](rules/international-by-default.md).

## A hand-made version of a feature the framework already has

```tsx
// A Next.js App Router page with tabs
<a href="/projects/42/settings">Settings</a>   // a full page load
<Link href="/projects/42/settings">Settings</Link>   // client-side navigation
```

One app had over 150 plain internal links and only a handful of files using the framework's
`Link`. Its tabbed sections had no shared layout, and its side panels were full pages. Every tab
change and every panel close reloaded the whole page: the app's frame restarted, and scroll, focus
and polling reset. Builders, fixers, code reviewers, design reviewers and the strict check passed
it through dozens of tasks. Screenshots are still, so a reload never shows in them. Code review
checks a change against its brief, and no brief said "use the framework's navigation". No test
looked for plain links.

**Fix:** use the framework's own feature the way its current docs recommend (navigation, shared
layouts, loading and error states, images, forms, metadata), and do not hand-roll a copy without a
stated reason. The brief names the features a task must use, the `qa-tester` asks whether the change
uses them, whoever takes the screenshots clicks through a built screen and writes notes on any full
reload, the `design-checker` reads those notes (missing notes are blocking), and a guard test
refuses plain internal links. See
[Use the framework or a library before writing one](rules/library-before-writing-one.md).

---

## A test that cannot fail

```js
const token = createToken({ userId: 42 });
expect(token).toBeTruthy(); // true for any non-empty string, valid or not
```

**Fix:** once the test passes, break the code it covers on purpose (return a wrong value, skip a
check) and run it again. If it still passes, it tests nothing, and it is worse than no test because
it looks like coverage.

## A check that never runs

```json
{ "scripts": { "lint": "eslint src" } }
```

The package has unit tests and a test config, but no `test` script, so the monorepo's
`run test` silently skips it. In the same way, a lint or architecture rule whose file pattern
matches nothing reports "0 problems" forever.

A CI step placed after one that keeps failing is the same: for as long as the early step stays
red, the later one never runs, and it breaks without anyone seeing.

**Fix:** never trust a check you have not seen fail. When you add one, make a change it should
catch and confirm it goes red. Put independent checks in separate CI jobs, or run every step and
report each, so one red step cannot hide the rest.

## A measurement something else can move

```js
const before = await readCounter("cache_misses"); // shared by every process
await loadDashboard();
expect((await readCounter("cache_misses")) - before).toBe(0);
```

Another test, a background job or the test's own setup can move a shared, cumulative counter
inside the window. The test then fails now and then, and mostly when the whole suite runs.

**Fix:** measure the thing itself, not a side effect others share. For a database query, run
`EXPLAIN` on the exact statement; for a cache, assert on that one call's result.

A count can also depend on the connection that takes it. A test counted the locks one query takes.
A pooled connection that had run the query before reused its cached plan, which locks only the
indexes that plan reads; a fresh connection locks every index on the table. The bound held on some
runs only. Take such a count on a fresh connection, or the bound is pinned to a number nobody can
repeat.

## Evidence gathered where something repairs the bug

A test compares a generated file with the committed one. On the author's machine the editor
reformats the file on save, so the test always passes there. In CI nothing reformats it, and it
always fails. The author's pasted "passing" output was true and still proved nothing.

**Fix:** run a check the way CI does before you trust it: a clean build, no editor or watcher
running, no local caches or secrets. (The [`local-ci`](../plugin/skills/local-ci/SKILL.md) skill.)

## Testing everything for a change that reaches nothing

```text
changed:  scripts/dev-server.sh, docs/setup.md, two added lines in the lockfile
ran:      every package's unit tests, every database suite in containers — 25 minutes
loaded:   none of the changed files
```

The rule said "run the full local check before every merge", so the agent did. The machine's load
went past three times its core count, and another agent's pre-push hook timed out three times while
it waited. The run proved nothing about the change: no test it ran could load a file the change
touched.

The opposite mistake is as bad: a narrowed run whose skipped steps print nothing, so a reader takes
"3 steps passed" for "everything passed".

**Fix:** before a heavy run, write down what the change can reach and which steps cover it. Let the
build tool pick the affected packages from the merge base; run the full suite when the change
reaches everything or the base is unknown; report each step as ran, skipped (why) or escalated; and
never run two heavy suites at once on a shared machine. (The
[`local-ci`](../plugin/skills/local-ci/SKILL.md) skill.)

The same waste comes from places that each run the suite for one change. One pull request ran its
unit tests four times on one machine: a local full run, the pre-push hook, remote CI on a runner on
that machine, and remote CI on main. Two failures on one day were load, not defects, and a
module-boundary check in the hook failed while another session's integration run was going. Count
the places the suite runs and give each one run; keep git hooks to fast checks; before a heavy run,
check for other sessions' runs and, when CI runs on the same machine, for a CI run in progress.

## A wait that waits on itself

```sh
wait-quiet.sh && run-mutation-tests   # one shell command
```

Every session's busy check looked for test tool names in `ps`. This shell's own command line named
the tool, so every loop saw "busy" and none ever started. Elsewhere a loop counted any container not
named after the project as busy, and another project's always-on container kept it waiting for over
nine hours.

Running each wait as its own command fixed one waiter, but not four. Every waiter still ran as
`wait && run`, so each waiting shell named the tool in its command line, each saw the others as
busy, and four agents waited over twenty minutes for one another. Once that was fixed, waiters
released at the same moment started their heavy runs together.

**Fix:** run the wait as its own command, then the heavy run. Count only named busy signals: CI
runs, test tools matched by the program that runs them rather than by command line, and the
containers those tools start. Call the machine quiet after two checks in a row about 30 seconds
apart, and give the loop a time limit. Put several heavy runs in one queue the controller runs one
after another, instead of each agent waiting on its own. (The
[`local-ci`](../plugin/skills/local-ci/SKILL.md) skill.)

Count containers by label, not by name or image. A gate that counted every container with a random
name also counted any container somebody started without a name, and a loop that matched the
database image never ended, because the always-on project databases use that image too.
Testcontainers puts `org.testcontainers=true` on every container it starts: count with
`docker ps --filter label=org.testcontainers=true`, after checking the label in the installed
version. The reaper carries the label too and lingers a few seconds, and a reused container keeps
it for ever: leave those out, or expect the time limit. As above, the machine is quiet when two
counts 30 seconds apart are both empty, and the loop has a time limit.

## Believing the label instead of the artifact

A package's README says it is tree-shaken; the bundle still contains all of it. A config comment
says a feature flag is off; the code reads a different flag. A file is called `latin.woff2` and
holds four scripts.

**Fix:** look at the real thing: open the file, measure the bundle, run the query, read the
installed version. A label is a claim to check, not evidence.

---

## A hand-kept list of what reads what

```js
// in the local check: files outside the packages that some test reads
const OUTSIDE_READS = ["docs/api/openapi.json"];
```

The narrowed check kept its own list of files that tests read from outside their packages. It
missed three: a glossary a lint rule checks, a generated map a documentation test reads and a
compose file an API test starts. A change to any of them selected no package, every suite was
skipped, and the run said PASS.

**Fix:** declare each outside read next to its reader, as an input of the task that reads it in the
build tool's own config, and add a guard test that fails when a package reads an outside path no
declaration covers. Treat any changed file nobody has classified as reaching everything. (The
[`local-ci`](../plugin/skills/local-ci/SKILL.md) skill.)

## CI is a smaller machine

```text
laptop:  16 GB memory → Node's default heap about 4 GB → type-aware lint passes
runner:   7 GB memory → Node's default heap about 2 GB → the same lint runs out of memory
```

Node sizes its default heap from the machine's memory, and test runners start a worker per core.
The agent's evidence was real, and came from a machine twice the size of CI's. To reproduce
locally: `NODE_OPTIONS=--max-old-space-size=2048 npm run lint`.

**Fix:** write down [where CI runs](where-ci-runs.md), and run the local check with the smallest
runner's heap cap and core count.

## Raising a timeout to hide a starved machine

```js
test("renders the monthly report", async () => {
  // …
}, 20_000); // was 5_000: "flaky on CI"
```

Three different tests got longer timeouts in one week, each in its own fix. The cause was one: the
task runner ran four packages at once, each starting a test worker per core, on a two-core runner.
About eight busy processes shared two cores, and a test that takes one second alone took six.

**Fix:** a timeout that fails only on CI is a question about the machine. Count the processes per
core first. Run fewer packages at once, or give heavy packages their own CI jobs, and the original
timeouts hold.

## A timed-out scan that keeps running

```js
// one document for every test in the file (one jsdom, or one page reused across tests)
test("home page has no accessibility violations", async () => {
  expect(await runAxe(document.body)).toEqual([]); // limit: 5 s
});
```

With the whole suite running, one accessibility scan took longer than the test's 5 s limit. The test
failed, but the scan went on in the document the tests share. The next five tests started their own
scans there and failed with "Axe is already running". One slow scan looked like six broken pages.
This happens only when the tests share one document, because the scan's running flag lives on one
axe object per document.

**Fix:** make the helper wait for an earlier scan to finish before it starts one, and run one scan
per test. Give a slow file a longer limit in that file only, never globally, which would hide every
slow test, and only after the check in the entry above shows the machine is not starved.

## A flaky test carried instead of fixed

```js
render(<Form />);
fireEvent.click(screen.getByText("Save"));   // fires at once; the button is still disabled while the form validates
expect(await screen.findByText("Saved")).toBeVisible();   // passes only when validation is quick
```

A set of finished tasks went through the strict check nine times, about two hours, before one run
passed. Three of the failures were flaky tests that had been seen before. Each had been written
down as "flaky, open task" and left for later. A flaky test that passes its retry costs nothing; it
cost a full check each time it failed its retry too, or stood beside a real failure, where nothing
is retried. A retry tells flaky from broken; it does not make the test sound.

**Fix:** keep the single retry and the `PASS-on-retry` label, and send each flaky test to a fixer
the same day it shows. The usual cause is a test that acts before the page is ready. Wait for the
control's real state (a find-by query, or a wait until the control is enabled), never a longer
timeout, which only makes the slow run slower. A flaky test on a carried list is a failure waiting
for the next set. Related: keep the checked set's head frozen while its strict check runs, so
tasks that finish meanwhile do not restart it (the [`local-ci`](../plugin/skills/local-ci/SKILL.md)
skill).

## Editing the decision to match the code

The spec says the team will use library X. X is not installed yet, because the milestone that adds
it has not started. A tidy-up pass sees that X is missing and "fixes" the spec to say the project
does not use X.

The pass has quietly reversed a decision. **An empty spot in the code can mean "not done yet" or
"decided against", and only the decision log knows which.**

**Fix:** specs, decision logs and board records belong to the product owner. If the code and a
decision disagree, the code is the unfinished side. Report the mismatch; never rewrite the
decision. And a package's own README cannot overrule a decision made above it.

## Killing processes by pattern

```bash
pkill -f jest   # "my test run is stuck"
```

When several agents share one machine, this stops every test run on it, including the other
agents' work and the full check before merge. Runs that die with exit code 143 (SIGTERM) for no
clear reason are often this.

**Fix:** stop only a process you started, by its PID. The `bash-guard` hook refuses `pkill`,
`killall` and `kill $(pgrep …)`.

## Test workers left running after an agent stops

```bash
timeout 600 pnpm test   # the call is cut short; the runner's workers are not
ps -Ao pid,ppid,etime,command | grep vitest   # ppid 1, hours old, each at 100% CPU
```

An agent's run ends early (a Bash timeout, a stopped agent) and the test runner's worker
processes lose their parent. Nothing stops them. In one project eleven workers kept a core each
busy for about ten hours, slowing every other run on the machine.

**Fix:** the `orphan-check` hook in the guards plugin refuses an agent's stop once and lists
Node processes from the project whose parent is gone, so the agent stops each by its own number.
It stops nothing itself. As a second layer, the house rules tell every agent to check before it
hands back that each process it started has stopped (`ps -o pid=,command= -p <pids>`). The
controller runs the same check after every hand-back, stopped agent and heavy run, and decides
itself, without asking the owner
(`run-task`, "Leftover processes").

## A commit that sweeps in someone else's staged files

```bash
git add README.md && git commit -m "docs: update README"
```

`git commit` commits everything in the index, not just the file you added. If another agent has
staged half-finished changes in the same checkout, they go into your commit, and anything that
deploys from the branch breaks.

**Fix:** in a shared checkout, commit by path: `git commit -m "…" -- README.md`. Then look at
`git show --stat HEAD`.

## Resuming the builder to fix its own findings

Sending review findings back into the builder's long-running session is slow and expensive: the
whole long context is read again on every turn. It also keeps the line of thinking that caused the
mistakes.

**Fix:** each fix round goes to a new `fixer` agent with a findings file (the
[`fix-round`](../plugin/skills/fix-round/SKILL.md) skill).

## History where the reason should be

```ts
// Task 14 adds the retry; fix round 2 moved it here (owner answer 367).
```

A comment like this tells a newcomer nothing they can use. Folder guides fill up the same way,
with milestone stories and deploy notes. One project with a sound structure (boundary rules
enforced, no violations) still felt too complex to read: about a third of its source lines were
comments, much of it plan history, and its folder guides reached 24,000 lines that every agent
loaded.

**Fix:** a lint rule or CI step that refuses new source lines naming a task, fix round or answer
number, seen failing once on an example. A comment then gives the reason and links the decision,
and a guide holds only current rules ([comments explain why](rules/comments-explain-why.md),
[folder guides hold current rules](rules/guides-hold-current-rules.md)). Old references go when a
change edits their line, or in a cleanup task of their own.

## A deferred part of a copied pattern

```text
plan.md: Copy the reference renderer from the sibling project. Tags and groups: later, only one route exists.
```

One project copied another's way of generating its API reference while it had a single route, and
left out the tags for later. Nothing scheduled them and no check asked for them. A hundred and
twenty operations later the reference had no tags, no groups and summaries in the wrong style.

**Fix:** when you copy a pattern and put part of it off, write that part as a task with the event
that triggers it ("when the second route lands"), in the plan or the carried list. Better still,
copy the pattern's check with it, so the gap fails the build the day it appears.

## Internal references in public API text

```yaml
summary: Cancel a booking
description: Allowed up to 24 hours before the start (design §5, decision 412).
```

The people who read an API reference cannot open the design or the decision log, so the pointer
tells them nothing, and it shows the outside world how the work was organised. One project found
about 960 such pointers across its generated reference.

**Fix:** state the rule in words ("Allowed up to 24 hours before the start."), link only public
user documentation, and add a guard test that renders the document and refuses internal pointers
(the [`new-endpoint`](../examples/skills/new-endpoint/SKILL.md) example has a sketch). Code
comments may keep their decision links; see
[History where the reason should be](#history-where-the-reason-should-be) for what those need.

## A merge step that carried on

```bash
git merge origin/main
npm run build && npm test
```

One project's automated CI queue merged the main branch into each branch before checking it. Two
files conflicted, the script (which had no `set -e`) ignored the merge's exit code, and the build
and the full suite ran over conflict markers. Only the format step, which happened to read those
files, failed.

**Fix:** stop when the merge fails, and say why. `set -e` alone would stop the script, but say
nothing. The `git merge --abort` line is for branches that share one checkout, so the next branch
starts clean; with one worktree per branch, drop it and leave the conflict for someone to resolve.

```bash
git fetch origin
if ! git merge origin/main; then
  git diff --name-only --diff-filter=U   # empty: the merge failed for another reason, see above
  git merge --abort
  exit 1
fi
```

The same goes for any step whose failure leaves the tree in a state the next steps were not
written for ([`local-ci`](../plugin/skills/local-ci/SKILL.md)).

## A designer reviewed its own frames

```text
designer: drew six frames, looked at each screenshot → "all ready"
owner:    toolbar controls off one line, uneven padding, an empty state under real rows
```

The designer saw what they meant to draw. Every problem the owner found was on the screenshots the
designer had just looked at, so the owner became the first real reviewer, as with a builder who
reviews their own code.

**Fix:** split the role. The `designer` draws and never calls its work ready; a separate
`design-checker` checks the frames against written rules and a checklist, and only frames it calls
ready reach the owner (the [`design-loop`](../plugin/skills/design-loop/SKILL.md) skill).

## Intent-to-add on a whole folder

```bash
git add -N .
```

`-N` (`--intent-to-add`) records every untracked file as added with no content. An agent used it
to see a diff of its new files and registered about two hundred untracked files, build output and
other agents' scratch among them. The next `git commit -a` would have committed all of them, and
`git status` no longer showed which were new.

**Fix:** name the files you mean: `git add <path>`, and commit by path
(`git commit -m "…" -- <paths>`). The `bash-guard` hook in the optional guards plugin refuses
`git add -N` and asks before `git add .`, `git add -A` and `git commit -a`.

## A branch merged before its review

```text
task folder:  brief.md, report.md        (no findings file, no re-check)
controller:   "strict check is green" → merge
```

The strict check proves the tests pass, not that someone else read the change. A branch was
merged with no review on file, so whatever a reviewer would have found went into the main branch
unread.

**Fix:** before a merge, the task folder holds `findings-<n>.md` (or a note that the panel found
nothing) and, if there were findings, `recheck-<n>.md`. If either is missing, the controller writes down why before merging (the
[`run-task`](../plugin/skills/run-task/SKILL.md) checklist).

## Padding placed by hand instead of a stack layout

```text
Card            group, no layout
  Title         x 16, y 16
  Row 1         x 16, y 48
  Row 2         x 16, y 88    ← Row 1's text wraps to two lines and runs into Row 2
```

Each child sat where it was dragged. It looked right with short text. A longer name, a hidden part
or a second line of text broke it, and every sibling frame needed the same fix by hand. Spacing also
drifted: 16 here, 14 there.

**Fix:** every container is a stack (auto layout) with padding and gaps from the spacing scale, so
it sizes to its content. Never place a child of a stack by hand; change the stack's padding, gap or
alignment instead ([`design-system`](../plugin/skills/design-system/SKILL.md)).

## Typed glyphs instead of icon components

```text
Row             text "Open ›"
Button          text "✓ Done"
Stepper         text "–"  and  "+"
```

A character typed into a text layer takes the text's font, size and baseline. It sits a little off
centre, changes weight between fonts, and cannot be swapped or recoloured with the icons around it.

**Fix:** use icon components from the project's icon set for chevrons, checks, plus, minus and
close, sized and coloured like the label beside them. The checker treats a typed glyph as a
blocking finding.

## An empty state under real rows

```text
Members card
  Row     Member 1
  Row     Member 2
  Empty   "No members yet."  [Add a member]
```

The empty state was drawn once and kept when rows were added. The card now says it is empty while
showing two rows, and repeats the page's main button a second time.

**Fix:** an empty state only for a truly empty list. A list with a few rows gets the rows and, at
most, one quiet hint line. Draw empty, few and many as separate states.

## A feature with no way in

```text
Frames drawn:   "Settings, edit a role"   "Settings, role removed"
Opened from:    (nothing drawn)
```

The new frames looked finished, but no button, link or menu item on any drawn screen opened them.
The owner asked how a person gets there, and the builder would have had to invent the entry.

**Fix:** every new screen, dialog or state has a drawn way in, and every button, link, "See all",
menu item and "+ Create" has a drawn destination. A picker that can be empty offers "+ Create" in
place. The handover lists each frame with "opened from: …", and the checker refuses a frame
without one.
