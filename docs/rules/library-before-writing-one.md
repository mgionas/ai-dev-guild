# Use the framework or a library before writing one

Before writing your own version of something, check whether the framework you use or a well-known, actively maintained open-source package already does it. Use the framework's own feature the way its current docs recommend. Depend on a package at an exact version. Spend your own code on the rules that are specific to this project.

**Why:** Hand-written versions of solved problems carry bugs the library fixed years ago. A hand-made copy of a framework feature also loses what the framework does around it. A plain link in an app with client-side navigation reloads the whole page, so scroll, focus and running requests reset, and no test or screenshot notices.

**How to apply:**

- Framework features first: navigation, shared layouts, loading and error states, images, forms, metadata and routing. In the Next.js App Router, for example, that means `Link`, `layout.tsx`, `loading.tsx`, `error.tsx`, `next/image`, `next/form` for forms that navigate (forms that save use Server Actions) and the Metadata API.
- Read the installed version's docs before you choose ([Check the installed version](check-installed-version.md)). Recommended features change between major versions.
- The brief names the framework features the task must use, or none. On a review panel the `qa-tester` asks whether the change uses them and runs the guard test, and the `architect` checks it when a change adds a route, a shared layout or navigation structure. A hand-made copy needs a stated reason, in the builder's report under **Assumptions**.
- Where the framework allows a hand-made version that silently loses behaviour, add a guard test for it ([Turn a repeated mistake into a check](rules-as-checks.md)). First check whether the framework ships a lint rule for it, and turn that on (Next.js has `@next/next/no-html-link-for-pages` in its ESLint config; read what the installed version covers). Write a test only for what no lint rule covers. For example, a test that reads the app's source files and refuses an `<a>` with an internal `href`, including `href={…}` expressions that start with `/`, and any assignment to `window.location` with an internal path, with a short allow-list for files that need one (a download, a link that must reload the page). See the test fail on a planted anchor before you trust it.
- Check shared components too. A shared breadcrumb or tab component whose link part defaults to a plain `<a>` passes the guard while every caller happens to pass the framework's link. Make the framework's link the default, or make the link part required.
- Permissive licences only (MIT, Apache-2.0, BSD, ISC).
- Anything that needs a paid licence is the product owner's decision.

**Where it lives:** the project brief, the `write-brief` template, the `builder`, `qa-tester`, `fixer`, `architect` and `design-checker` agents, and the `review-panel` and `design-review` skills; the design checklist carries the click-through check.

Origin: field-tested.
