# AGENTS.md

This file provides guidance to AI coding agents when working with code in this repository.

## Project Overview

Source of https://lavrins.com, a personal website. It's a static site built with Astro, React, TypeScript and Sass: a main page, a 404 page and one standalone page. There is no backend. React only renders HTML at build time and never reaches the browser. The site doesn't use MobX or any other state library, because it has no state.

- **This repository is public.** Never put private or work-related information into code, docs, commits or PR text.
- **Merging to `master` deploys to production.** There is no staging, so everything has to be verified before the merge.

## Development Commands

Use the Node.js version from `.nvmrc`.

```bash
npm ci                   # Install dependencies
npm run dev              # Development server
npm run build            # Production build into dist/
npm run preview          # Serve dist/
npm run storybook        # Storybook at http://localhost:6006
npm run build-storybook  # Static Storybook into storybook-static/
npm run check:types      # Type check all parts of the project, including .astro files
npm run lint             # ESLint and Stylelint. lint:scripts and lint:styles run one of them
npm run format           # Fix what linters can fix, then format everything. Ignores errors left for you, lint shows them
npm run format:check     # Only check formatting
npm test                 # Type check, build, then run Vitest on the build, except for the email test
npm run test:email       # The email link by mouse, touch, keyboard and in print, on the existing dist/. Needs Chromium, see below
npx vitest run           # All tests, on the existing dist/
```

Prefer existing npm scripts from `package.json` instead of running tools directly.

### Parity Scripts

They compare two builds and exit with 1 when something differs. Run them after any change of markup, styles or scripts. A difference can be intentional, but every one has to be explained in the PR.

```bash
npx playwright install chromium                    # Once. The email test needs it too
gh run list --branch master --status success       # Find the CI run to compare with
gh run download <run-id> -n build -D <baseDir>     # Its build, which is what production serves

node scripts/parity/visual.ts <baseDir> dist       # Pixels, on both sides of every breakpoint
node scripts/parity/html.ts <baseDir> dist         # Parsed HTML, including the order of elements and classes
```

- Given two builds of Storybook, `visual.ts` compares stories instead of pages. CI keeps its build as the `storybook` artifact.
- Both scripts list added pages, and `visual.ts` lists added stories, but only missing and different ones fail.
- The bar is 0 different pixels. Don't raise the threshold or drop a page or a width to pass.
- Don't use the live HTML as the base: the CDN rewrites email links in it.
- The scripts use Chromium, block web fonts and don't cover hover or focus. Check those by hand, also in Safari and Firefox.

## Code Guidelines

### Always Do

- Read files before modifying them - understand existing code first
- Use `zod` for runtime validation of unknown input, including files which other tools generate, like the index of Storybook in `visual.ts`
- Mark temporary solutions with `@todo` comments explaining why
- Add a comment explaining the reason for every `preventDefault()` or `stopPropagation()` call

### When Removing Code

Check if removed functions, constants, styles or files are used elsewhere and clean them up if not. Recursively check if cleaned-up code can also be removed. Files in `public/` are public URLs: something outside of the repository may use them even when nothing inside does.

### When Renaming

Keep one term per concept everywhere: data key, component prop, CSS class. TypeScript does not read `.scss` files, class names in markup, or strings in scripts, so a rename that stops at the type-checked files compiles and then fails at runtime. Grep the raw string across every file type before calling the rename done.

### Never Do

- Open security holes. The risky places here are `set:html`, inline scripts, secrets in CI, and scripts which read or serve files by a path they were given
- Skip TypeScript types or use `any` without justification
- Commit `.env` files or secrets
- Push directly to `master`
- Edit `public/cdn-vampires/index.html`. It's a self-contained page that is served verbatim, and a test checks its hash
- Put the plain email address into static HTML, where spam bots collect it
- Stage or commit changes of `AGENTS.md` unless asked to do so

### Prefer

- **Proper HTML elements** - Elements with a meaning, like `<a>`, `<ul>` or `<section>`, over divs
- **Early returns** - Use early returns instead of `else if` chains for cleaner control flow
- **Inline until extraction pays** - A function, constant, component, or file exists because several places need the same behavior and should change together, or because it is substantial enough to read on its own. Code that only looks alike stays separate, because it usually diverges. A unit test or a shorter file alone is no reason to extract
- **Plain constructs** - Model mutually exclusive modes as one union, not as overlapping booleans. Use a direct expression rather than a generic helper that callers have to unpack

### Comments

- Code is the primary way to express intent — prefer a clearer name or type over a comment, and default to none.
- A comment earns its place only by telling the reader what the code can't:

  - a non-obvious _why_ or deliberate choice
  - a gotcha, requirement, or invariant a maintainer could silently break
  - what a sentinel or magic value means (e.g. `0` = unsupported, `null` = unset)
  - a `@todo` or `@deprecated`/back-compat marker — and the condition to remove it

  Otherwise drop it — don't restate or narrate mechanics.

- Prefer JSDoc for comments on elements IDEs can refer to: variables, properties, functions, etc.
- Indent multiline comments correctly:

  ```ts
  /**
   * Some example
   *
   * @note This is a multiline example
   *       to show indentation
   */
  ```

- Section dividers are fine in long, multi-section files where grouping aids readability. Style them as markdown headers:

  ```ts
  // Section
  // =======

  // Subsection
  // ----------
  ```

- Link to an issue or a page in a comment only when it points somewhere useful (a `@todo`'s issue, a fix's rationale), never a bare ID.
- If a comment you touch contradicts the code, fix or remove it.

### TypeScript

- **TypeScript everywhere** - Config files and scripts are `.ts` too. Node.js runs them directly by removing types, so they can't use enums or other syntax which needs compiling, and they import files with the extension.
- **Avoid type casting** - Don't use `as Type` casting unless absolutely necessary. Fix the types properly. Casting should be the last resort. `as const` and `satisfies` are fine.
- **Avoid unnecessary type aliases** - Don't create type aliases for simple unions like `string | null`.
- **Handle every member of a closed union** - A `switch` over a union of strings ends with `satisfies never`, so adding a member fails type checks until it's handled. The page still has to render something, so return a fallback too:

  ```ts
  switch (variant) {
    case 'headline':
      return 'large'
    case 'default':
      return 'normal'
    default:
      void (variant satisfies never)
      return 'normal'
  }
  ```

- **`const` arrow functions** - Write `const foo = () => {}`, not `function foo() {}`. Use `function` only where an arrow can't work (own `this`, generators, overloads).

### Naming

- **Booleans** - Prefix boolean values with `is`, `has`, `can`, `should` or similar: `isActive`, not `active`. Props that mirror a native HTML attribute keep its name.
- **Functions** - Start function names with a verb, so they don't read as values: `formatDate`, not `formattedDate`. Names with a well-known form of their own are fine, like `WorkCard` for a component, `onClick` for a callback or `toJSON`.
- **Constants** - Fixed module-level values such as settings and lookup tables are `SCREAMING_SNAKE_CASE`. Functions and computed values stay camelCase, although all are declared with `const`.

### Error Handling

- Name the variable `error`, not `err` or `e`. Messages name the condition: `Server has no port`.
- **One place handles an error** - Printing it counts as handling, so code which prints an error doesn't throw it further. Code which does throw it further says what it was doing, and keeps the original in `cause`.
- **Every promise is awaited, returned or caught** - `void` in front of a promise only hides its failure, so ESLint rejects it.

### Components

- **`.tsx` for components, `.astro` for pages and layouts** - Everything visible is a React component. Astro files hold only what React can't: routes, the document shell and head tags (`Seo`).
- **Function components with typed props** - Write `export const WorkCard = ({ title, image }: WorkCardProps) => …` with an `interface WorkCardProps` above it. To accept native attributes, extend `ComponentProps<'a'>` instead of listing them.
- **No `client:*` directives** - Components render once, at build time, so state, effects and event handlers do nothing. Browser behavior goes to `<Component>.script.ts` next to the component, and the page loads it with Astro's `<script>`. Scripts must not import components, because that would ship React to visitors; code shared by both lives in the script.
- **Listeners have an owner** - Whoever adds a listener or a timer decides how long it lives, and removes it when its element or interaction is gone. Listeners of the whole document stay with it, but have to survive a repeated call, like in `Email.script.ts`.
- **Compose in React, not in Astro** - Children passed from an `.astro` file to a React component get wrapped into an extra `<astro-static-slot>` element, which breaks layout. Make a component for the whole block instead, like `Works`.
- **Spaces between inline elements** - JSX drops line breaks between elements. Where the space is visible, add it explicitly with `{' '}`.
- **Wrap `<img>` into `<picture>`** - Otherwise React adds a preload link for every image.
- **Do not leak external details into component properties** - Components should not know _why_ they're in a certain state, only _that_ they are. Prefer generic prop names (`isLarge`) over names of the place that uses the component (`isInFooter`). This improves reusability and reduces coupling.

### Stories

- Stories of a component are in `<Component>.stories.tsx` next to it. Don't set `title`, it comes from the file name.
- Use the CSF 4 format, `preview.meta()` and `meta.story()`, like in `Icon.stories.tsx`. Storybook is going to remove the older formats.
- Give a component in its stories what the page gives it on the site: call its script at the top of the file, like in `Email.stories.tsx`, and add what it takes from its parents with a decorator, like the centered text in `Button.stories.tsx`.
- `.storybook/` repeats what the site gets from `src/layouts/Base.astro`: the global stylesheet and the web font. Change them together.
- Storybook doesn't read `astro.config.ts`, so Vite settings from there don't apply to stories. Plugins which components need, like the one for SVG files, are in `.storybook/main.ts` too. `.astro` components can't have stories.

### Accessibility

- `role='presentation'`, `aria-hidden`, or `alt=''` on decorative elements
- `Icon` hides itself from screen readers, so links and buttons with only an icon need an `aria-label`
- Long transitions only inside of `@media (prefers-reduced-motion: no-preference)`
- Everything interactive that reacts to hover also has to react to keyboard focus. Give both the same style with `&:hover, &:focus`, and keep the browser's focus outline. If an outline ever has to be custom, use `:focus-visible`

### Styling

- Styles of a component belong to its own SCSS module, `<Component>.module.scss`, next to the component. The module has everything the component needs, so that it can be read and changed without looking elsewhere.
- Repeating a few declarations in several modules is fine. Extract only what is important and has to stay the same everywhere, like brand colors, breakpoints or the spacing unit, not everything that happens to look alike.
- `src/styles/` has only what the whole site shares: `global.scss` with styles of elements and of the page itself, and `_tokens.scss` with constants for modules. Classes belong to modules.
- A drawing which never changes is an `.svg` file in the folder of its component, so that image editors can open it. Don't write its markup or paths into `.tsx` files, however small it is. `Icon.tsx` shows how to import it. For a color which follows the text, use `currentColor` in the file.
- Lines of larger text take whole lines of the base text. Get their `line-height` from `get-line-height()` in `_tokens.scss` instead of writing a number. Longer text can use `$lineHeight` instead, which is more comfortable to read.
- **`.root` is the class of the top element** of a component, whatever the element is, like `<a>` of `Button`. Elements inside are named by their role, and variants are separate classes which `clsx` adds to `.root`. A top element without styles of its own gets no `.root`, like in `Hero`, and neither does one which only a variant styles, like in `Email`.
- **Order of modules isn't guaranteed**, and neither is their order with `global.scss`, so nothing can rely on it:

  - A variant is a property of the component. Its class is in the component's own module, after the class it overrides, like `variant` of `Button`.
  - `className` which a parent passes can only add what the component doesn't set, like a margin. To override something, add a variant.
  - No selector in `global.scss` is exactly as strong as a single class.
  - A class which sets the color of a link also sets it in `&:hover, &:focus`. Otherwise `a:hover` from `global.scss` wins and changes it.

- `global.scss` prints all text in black with `!important`. Text which has to keep its color in print needs the `accent-text` mixin. Modules don't need `!important` for anything else.
- Tablet styles are for `screen`, so that the printed page keeps the narrow layout.

### SCSS Guidelines

- Keep selectors simple and flat, avoid deep nesting
- Use mobile-first media queries (`min-width`, not `max-width`)
- Use variables or comments for magic numbers
- Prefer unitless (relative) `line-height` (e.g. `line-height: 1.5`, not `24px`) so it scales with font size
- Use `background-color` (not the `background` shorthand) when setting only a solid color
- Avoid wildcard selector (`> *`) - Use specific class selectors instead for better maintainability and performance
- Don't add CSS properties without clear purpose (e.g., redundant `overflow: hidden` when `overflow-y: scroll` is present)
- Keep all styles of an element in its own class, including the ones which depend on a parent: write `.card:hover &` inside of `.image`, not `.image` inside of `.card:hover`

### Linting

- Warnings fail too, so a rule is either on or off.
- Fix the code rather than turn a rule off. Every turned off rule and every `eslint-disable` or `stylelint-disable` needs a comment with the reason.
- If a rule asks for a change of markup, styles or behavior of the site, don't make it in passing. Turn the rule off with a `@todo`, or make the change in a separate PR.
- ESLint and Prettier skip everything in `.gitignore`. Stylelint has its own list in `stylelint.config.ts`.
- ESLint rules which need types don't cover `.astro` files. Type checks do.

## Testing

- Vitest checks the finished build in `dist/`: which URLs exist and what crawlers and browsers get from them. How pages look is covered by the parity scripts.
- Tests find pages in the build and check each of them, so a new page needs no edit of tests. Don't repeat texts of the site in them: an edit of a text must not fail a test.
- Test each decision where it is made, once. Do not test that React or Astro rendered a prop, that a library does its own job, or that a constant equals its literal.
- When a component changes, check stories of the components which contain it too, not only its own.
- There are no mocks today, because tests read the real build. If one is ever needed, it has to reject everything the real thing rejects, or tests will pass on code which fails on the site.

## Git & PR Workflow

### Branch Naming

`feature/{feature-name}` or `hotfix/{description}`

### Commits

[Semantic Commit Messages](https://gist.github.com/joshbuchea/6f47e86d2510bce28f8e7f42ae84c716) with scope: `feat(sitemap): add modification date`

- Organize changes into relevant standalone commits
- Prefer readable, understandable commit history for reviewers
- Evaluate whether smaller or larger commits make sense for the change
- Don't amend commits that were already pushed. Amending unpushed commits or when the user explicitly asks is fine
- In the description, focus on **what** changed and **why**. Don't list changed files, reviewers can see them in the diff
- To get new commits of the target branch, rebase instead of merging it into yours

### PR Title

The same format as of commits, always with a scope: `feat(sitemap): add modification date`

### PR Process

1. Run `npm run lint`, `npm run format:check`, `npm test`, `npm run test:email` and the parity scripts. If components or `.storybook/` changed, run `npm run build-storybook` too
2. Open a PR against `master`, or against the branch below it in a stack, and assign it to whoever asked for the work. Request a review only when asked to. CI runs on every PR, but only a push to `master` deploys
3. Merge only when the owner asks for it and can check the site right after. Merge stacked PRs in order, one at a time, checking production in between. Merging a PR of a GitHub stack also merges every PR below it
4. To roll back, revert the merge commit on `master`, which deploys the previous state

### PR Best Practices

- Keep PRs small and focused
- Don't mix features with refactoring
- Update the PR title and description when pushing changes that affect scope. Re-read the current description before editing, to not override edits there unintentionally
- **PR descriptions** are a high-level summary and self-contained—reviewers shouldn't need to research external docs:

  - **What changed**: Summarize the impact on the site, not code mechanics
  - **Why**: The goal driving the change
  - **Technical details**: Include only when design decisions aren't obvious from the diff, or there are tricky edge cases
  - **Intentional differences**: Everything that the parity scripts report. A difference that isn't listed is a regression
  - **Testing**: How changes were validated, and what could not be
  - **Scope boundaries**: What's intentionally out of scope or deferred
  - **Review focus**: What needs a careful look, if anything
  - **Context links**: Related issues and pages, with the key points repeated in the description
  - **Visuals**: Screenshots for visible changes

### Review Comments

Start replies with `code: `, then say what changed because of the comment and why, or why nothing did.

## Architecture

### Key Directories

| Directory         | Purpose                                                                  |
| ----------------- | ------------------------------------------------------------------------ |
| `src/pages/`      | Routes, including the `/sitemap.xml` endpoint                            |
| `src/layouts/`    | The document shell shared by pages, and its head tags in `Seo`           |
| `src/views/`      | Parts of a page, in a folder per page, like `home/`                      |
| `src/components/` | Components used in several places, and general building blocks           |
| `src/styles/`     | Global styles, and constants for modules of components                   |
| `src/data/`       | Typed content used in several places: site details and social links      |
| `.storybook/`     | Storybook settings                                                       |
| `public/`         | Only files which need a fixed URL, served as is. Moving one breaks links |
| `scripts/parity/` | Scripts comparing two builds                                             |
| `tests/`          | Tests of the build, and of the server which parity scripts share with it |

### TypeScript Configs

Each part of the project gets only the globals which exist where it runs. `tsconfig.json` covers no files, it only refers to the others, and editors, ESLint, Storybook and `npm run check:types` find the right one through it. All of them only check types: Astro and Storybook do the building.

| Config                  | Files                                                   | Globals                                      |
| ----------------------- | ------------------------------------------------------- | -------------------------------------------- |
| `tsconfig.browser.json` | `.script.ts` files in `src/`                            | Browser, only what the oldest supported have |
| `tsconfig.app.json`     | The rest of `src/`, stories and `.storybook/preview.ts` | Browser                                      |
| `tsconfig.node.json`    | Root configs and `.storybook/main.ts`                   | Node.js                                      |
| `tsconfig.test.json`    | `tests/`                                                | Both, and Vite, which loads the tests        |
| `tsconfig.parity.json`  | `scripts/parity/`                                       | Both, because functions get passed to pages  |

- A new TypeScript file outside of these places fails `npm run lint` with `was not found by the project service`. Add it to the config which matches where it runs.
- Types of Astro bring globals of Node.js into `tsconfig.app.json`, so there TypeScript doesn't notice them. Keep code for the browser in `.script.ts` files, and only call it from `<script>` in `.astro` files.

### Where Code Lives

- **Group by purpose** - A folder holds one feature or concept, and files belonging to one component sit next to it rather than in folders sorted by kind.
- **Parts of a page live in its view** - A component starts in `src/views/<page>/`. It belongs to `src/components/` when it's used in several places, even on the same page, or when it's a general building block that knows nothing about the page, like `Icon`. Views are separate from `src/pages/`, because Astro turns files there into routes.
- **Dependencies point down** - Pages use layouts and views, those use components, and all of them use data and styles. Nothing imports from a level above, and imports never form a cycle. A story is an exception: it can take data from the parent of its component.
- **A folder per component** - `Hero/Hero.tsx`, even while it's the only file there. Its story, styles, script and data go to the same folder. Import the file itself, there are no `index.ts` files.
- **Images live next to the component** - Images which a component uses are in its folder, like `Works/images/`, and get imported with `?url`. A missing one fails the build, and a changed one gets a new URL. SVG files which need styles of the page, like icons, get imported with `?react` instead. It puts the SVG into the HTML of the page and creates no separate file. Only files which need a fixed URL go to `public/`: favicons, the manifest, `robots.txt`, images for social networks, and the `/cdn-vampires/` page.
- **One named thing per file** - A file is named after the one thing it holds or the role it plays: `<Component>.tsx`, `<Component>.module.scss`, `<Component>.stories.tsx`, `<Component>.script.ts`, `<Component>.data.ts`. A lone helper, constant, or type doesn't get a file of its own.
- **No file names which differ only in case** - `works.ts` next to `Works.tsx` breaks the build on macOS, where `./Works` finds `works.ts` first.
- **Code lives with what it's about** - A helper, constant, or type that only one file uses stays in that file. Code several files share sits at the narrowest scope that holds them.

### Keeping Documentation Up to Date

A PR which makes a passage of `README.md` or this file wrong also corrects it. Ask first before changing this file. Rewrite the passage rather than add what it used to be.

### Things to Know

- **Keep Astro's default `compressHTML: 'jsx'`.** With `true`, in `.astro` files whitespace in the source becomes whitespace between inline elements, so merely reformatting a file moves pixels.
- **The oldest supported browsers are Chrome 80, Edge 80, Firefox 78 and Safari 14**, set in `astro.config.ts` for both CSS and JavaScript. Only syntax gets converted: an API which is newer than these browsers, like `replaceAll`, breaks the whole script there. Type checks catch it in `.script.ts` files.
- **The email link has a wrong address until `Email.script.ts` runs.** Every page with the `Email` component has to load it. Run `npm run test:email` after changing either of them.
- **Keep `sass-embedded` on 1.x** while Vite's peer dependency requires it. 2.x fails to install.
- **`astro.config.ts` registers React without its browser part**, to keep the React runtime out of the build. A `client:*` directive would silently render a broken component, and a test catches it.
- **The dev server serves `/cdn-vampires/` only as `/cdn-vampires/index.html`** and answers 404 without the file name. The build and `npm run preview` are fine.
- **Import images with `?url`**, like `./images/Zelenka-website.jpg?url`. It gives a plain URL both in Astro and in Storybook. Without the suffix, Astro gives an object with metadata instead, while Storybook still gives a URL. Type checks accept any path with `?url`, so only a build notices a wrong one.
- **`Works/images/archived/` has works which aren't on the site.** They stay in the repository, but nothing may import them, and a test checks that they aren't published.
- **`/sitemap.xml` is an endpoint**, because `@astrojs/sitemap` writes `sitemap-index.xml` instead, and the URL must not change.
- **There are two TypeScript packages.** `typescript` is version 6, because typescript-eslint doesn't support newer ones. `@typescript/native` is version 7, which checks types, including `.astro` files, and generates prop tables in Storybook. Both have a `tsc` command, so don't run `npx tsc`, use `npm run check:types`. Once typescript-eslint supports TypeScript 7, keep only `typescript`.
- **Type checks need `--runExternalCode`**, because TypeScript reads `.astro` files through a content mapper from `node_modules`. It's set up in `contentMappers` of `tsconfig.app.json`.
- **`public/.htaccess` never reaches the server**: the CI artifact skips hidden files. Changing it changes nothing in production.
- **Never add anything to the `build` artifact in CI** besides the site: its whole content gets deployed. Storybook has its own artifact.
