# AGENTS.md

What coding agents need to know before they change this repository.

## Project Overview

Source of https://lavrins.com, a personal website. It's a static site built with Astro, React, TypeScript and Sass: a main page, a 404 page and one standalone page. There is no backend. React only renders HTML at build time and never reaches the browser. The site doesn't use MobX or any other state library, because it has no state.

- **This repository is public.** Never put private or work-related information into code, docs, commits or PR text.
- **Merging to `master` deploys to production.** There is no staging, so everything has to be verified before the merge.

## Development Commands

Use the Node.js version from `.nvmrc`.

```bash
npm ci                   # Install dependencies
npm start                # Development server
npm run build            # Production build into dist/
npm run preview          # Serve dist/
npm run storybook        # Storybook at http://localhost:6006
npm run build-storybook  # Static Storybook into storybook-static/
npm run check:types      # Type check all parts of the project, including .astro files
npm run lint             # ESLint and Stylelint. lint:scripts and lint:styles run one of them
npm run format           # Fix what linters can fix, then format everything. Ignores errors left for you, lint shows them
npm run format:check     # Only check formatting
npm test                 # Type check, build, then run Vitest on the build, except for the email test
npm run test:email       # The email link by mouse, touch, keyboard and in print, on the existing dist/. Needs Chromium, see Parity Scripts
npx vitest run           # All tests, on the existing dist/
```

If a script in `package.json` does the job, prefer it to the tool behind it.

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

- Before changing a file, read it and understand how it works now
- Use `zod` for runtime validation of unknown input, including files which other tools generate, like the index of Storybook in `visual.ts`
- Leave a `@todo` next to every temporary solution, with the reason for it
- Wherever you call `preventDefault()` or `stopPropagation()`, say in a comment why

### When Removing Code

Look for other uses of the functions, constants, styles and files which the removed code needed. Delete what nobody uses anymore, then do the same for what you have just deleted. Files in `public/` are public URLs: something outside of the repository may use them even when nothing inside does.

### When Renaming

The same thing has the same name in data, props and CSS classes. Type checks don't notice an old name in `.scss` files, in markup or in strings of scripts, so the project compiles, and the site breaks only when it runs. Search the whole repository for the old name as plain text, in files of all types, before you consider it renamed.

### Never Do

- Open security holes. The risky places here are `set:html`, inline scripts, secrets in CI, and scripts which read or serve files by a path they were given
- Leave something untyped, or typed as `any`, without a good reason
- Put secrets or `.env` files into commits
- Push to `master`. All changes go through a PR
- Edit `public/cdn-vampires/index.html`. It's a self-contained page that is served verbatim, and a test checks its hash
- Put the plain email address into static HTML, where spam bots collect it
- Stage changes of `AGENTS.md`, or commit them, when nobody asked for that

### Prefer

- **Proper HTML elements** - Elements with a meaning, like `<a>`, `<ul>` or `<section>`, over divs
- **Early returns** - Leave a function as soon as its result is known, rather than build a chain of `else if`
- **Extract late** - Make a separate function, constant, component or file when several places have to behave the same and change at the same time, or when the part is big enough to be understood alone. Similar looks aren't a reason, such code tends to go different ways later. Neither is a unit test or the length of a file
- **Simple code** - If only one of several modes can be on, make them one union instead of several booleans. Write an expression in place rather than call a universal helper whose result still has to be taken apart

### Comments

- Most code needs no comments. Before you write one, try to make it unnecessary with a better name or type.
- Write down only what can't be seen in the code:

  - why it's done this way, when that's a surprise or a choice between several ways
  - what a careless change would break without anyone noticing: a trap, a requirement, something which always has to be true
  - the meaning of a special value, like `0` for "not supported" or `null` for "not set"
  - `@todo`, `@deprecated` and code kept for compatibility, together with when it can go

  Leave out comments which only retell the code.

- When a variable, a property, a function or anything else that editors show hints for needs a comment, prefer JSDoc.
- Align lines of a long comment like this:

  ```ts
  /**
   * What it is
   *
   * @note Text which doesn't fit into one line
   *       continues under its beginning
   */
  ```

- A long file with several parts can have dividers, if they help to find the way in it. They look like headers in Markdown:

  ```ts
  // Part
  // ====

  // Smaller part
  // ------------
  ```

- Link to an issue or a page only if that gives the reader something, like the discussion behind a fix or the issue of a `@todo`. Don't write the number of an issue without a link.
- If you touch a comment which is wrong about the code, correct it or delete it.

### TypeScript

- **TypeScript everywhere** - Config files and scripts are `.ts` too. Node.js runs them directly by removing types, so they can't use enums or other syntax which needs compiling, and they import files with the extension.
- **Cast only as a last resort** - `as Type` hides mistakes, so correct the types themselves whenever that's possible. `as const` and `satisfies` are fine.
- **No aliases for simple unions** - Write `string | null` where it's needed instead of giving it a name.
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

- **Arrow functions** - Functions are constants: `const foo = () => {}`. The `function` keyword is only for what arrows can't do: generators, overloads and an own `this`.

### Naming

- **Booleans** - The name begins with `is`, `has`, `can`, `should` or a similar word: `isActive` rather than `active`. Props which stand for a native HTML attribute are called like the attribute.
- **Functions** - The name begins with a verb: `formatDate`, because `formattedDate` looks like a value. Names with a well-known form of their own are fine, like `WorkCard` for a component, `onClick` for a callback or `toJSON`.
- **Constants** - `SCREAMING_SNAKE_CASE` is for fixed values of a module, like settings or lookup tables. Functions and values which code computes are camelCase, even though `const` declares them too.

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
- **Props describe the component, not its surroundings** - A component knows its state, but not the reason for it. Prefer a general name of a prop, like `isLarge`, to one after the place which needs it, like `isInFooter`. Then other places can use it too.

### Stories

- Stories of a component are in `<Component>.stories.tsx` next to it. Don't set `title`, it comes from the file name.
- Use the CSF 4 format, `preview.meta()` and `meta.story()`, like in `Icon.stories.tsx`. Storybook is going to remove the older formats.
- Give a component in its stories what the page gives it on the site: call its script at the top of the file, like in `Email.stories.tsx`, and add what it takes from its parents with a decorator, like the centered text in `Button.stories.tsx`.
- `.storybook/` repeats what the site gets from `src/layouts/Base.astro`: the global stylesheet and the web font. Change them together.
- Storybook doesn't read `astro.config.ts`, so Vite settings from there don't apply to stories. Plugins which components need, like the one for SVG files, are in `.storybook/main.ts` too. `.astro` components can't have stories.

### Accessibility

- Hide decoration from screen readers with `aria-hidden`, `role='presentation'` or an empty `alt`
- `Icon` hides itself from screen readers, so links and buttons with only an icon need an `aria-label`
- Long transitions only inside of `@media (prefers-reduced-motion: no-preference)`
- Everything interactive that reacts to hover also has to react to keyboard focus. Give both the same style with `&:hover, &:focus`, and keep the browser's focus outline. If an outline ever has to be custom, use `:focus-visible`

### Styling

- Styles of a component belong to its own SCSS module, `<Component>.module.scss`, next to the component. The module has everything the component needs, so that it can be read and changed without looking elsewhere.
- Repeating a few declarations in several modules is fine. Extract only what is important and has to stay the same everywhere, like brand colors, breakpoints or the spacing unit, not everything that happens to look alike.
- `src/styles/` has only what the whole site shares: `global.scss` with styles of elements and of the page itself, and `_tokens.scss` with constants for modules. Classes belong to modules.
- A drawing which never changes is an `.svg` file in the folder of its component, so that image editors can open it. Don't write its markup or paths into `.tsx` files, however small it is. `Icon.tsx` shows how to import it. For a color which follows the text, use `currentColor` in the file.
- Lines of larger text take whole lines of the base text. Get their `line-height` from `get-line-height()` in `_tokens.scss` instead of writing a number. Longer text can use `$lineHeight` instead, which is more comfortable to read.
- **`.root` is the class of the top element** of a component, whatever the element is, like `<a>` of `Button`. Elements inside are named by their role, and variants are separate classes added to `.root`. A top element without styles of its own gets no `.root`, like in `Hero`, and neither does one which only a variant styles, like in `Email`.
- **`cva` for named variants, `clsx` for the rest** - When a prop chooses one of several named variants, map their names to classes with `cva`, like in `Button`. A variant without a class of its own is `null` there. Classes which are only on or off, like in `Section`, stay in `clsx`. Don't build variants from CSS custom properties, because then the class which uses them doesn't show its final values. The type of the prop and its default value stay in the component, where Storybook takes them from for the docs.
- **Order of modules isn't guaranteed**, and neither is their order with `global.scss`, so nothing can rely on it:

  - A variant is a property of the component. Its class is in the component's own module, after the class it overrides, like `variant` of `Button`.
  - `className` which a parent passes can only add what the component doesn't set, like a margin. To override something, add a variant.
  - No selector in `global.scss` is exactly as strong as a single class.
  - A class which sets the color of a link also sets it in `&:hover, &:focus`. Otherwise `a:hover` from `global.scss` wins and changes it.

- `global.scss` prints all text in black with `!important`. Text which has to keep its color in print needs the `accent-text` mixin. Modules don't need `!important` for anything else.
- Tablet styles are for `screen`, so that the printed page keeps the narrow layout.

### SCSS Guidelines

- Write simple selectors, and don't nest them deeply
- Write media queries for small screens first: with `min-width` rather than `max-width`
- A number whose origin isn't obvious gets a variable or a comment
- Prefer `line-height` without a unit, like `1.5` instead of `24px`, so that it follows the size of the text
- When you set only a plain color, use `background-color` rather than `background`
- Avoid `> *`. Classes of the children are faster and easier to maintain
- Add a CSS property only when it's clear what for. For example, `overflow: hidden` isn't needed next to `overflow-y: scroll`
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
- Test a decision only once, for the code which makes it. Don't test that React or Astro renders a prop, that a library works, or that a constant has its value.
- When a component changes, check stories of the components which contain it too, not only its own.
- There are no mocks today, because tests read the real build. If one is ever needed, it has to reject everything the real thing rejects, or tests will pass on code which fails on the site.

## Git & PR Workflow

### Branch Naming

`feature/{feature-name}` or `hotfix/{description}`

### Commits

Follow [Semantic Commit Messages](https://gist.github.com/joshbuchea/6f47e86d2510bce28f8e7f42ae84c716), always with a scope: `feat(sitemap): add modification date`

- Each commit is one complete change, which makes sense without the others
- Prefer a history which is easy to read for reviewers. Think about whether splitting or joining commits helps them
- Never amend a pushed commit, unless the user explicitly asks for that. Amending commits which aren't pushed yet is fine
- The description tells **what** is different now and **why**. Don't list changed files, reviewers can see them in the diff
- To get new commits of the target branch, rebase instead of merging it into yours

### PR Title

The same format as of commits, always with a scope: `feat(sitemap): add modification date`

### PR Process

1. Run `npm run lint`, `npm run format:check`, `npm test`, `npm run test:email` and the parity scripts. If components or `.storybook/` changed, run `npm run build-storybook` too
2. Open a PR against `master`, or against the branch below it in a stack, and assign it to whoever asked for the work. Request a review only when asked to. CI runs on every PR, but deploys only after a push to `master`, or when somebody runs it there by hand
3. Merge only when the owner asks for it and can check the site right after. Merge stacked PRs in order, one at a time, checking production in between. Merging a PR of a GitHub stack also merges every PR below it
4. To roll back, revert the merge commit on `master`, which deploys the previous state

### PR Best Practices

- A PR is about one thing, and as small as that allows
- Refactoring gets a PR of its own, apart from features
- After a push which changes what the PR does, correct its title and description. Somebody may have edited the description meanwhile, so load it first and keep those edits
- **The description** is a short summary, but complete, so that nobody has to look for the rest in other documents:

  - **What changed**: What is different on the site, rather than in the code
  - **Why**: What the change is for
  - **Technical details**: Only tricky cases, and decisions which the diff doesn't explain
  - **Intentional differences**: Everything that the parity scripts report. A difference that isn't listed is a regression
  - **Testing**: What was checked and how, and what couldn't be
  - **Scope boundaries**: What the PR leaves out on purpose, or for later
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

- **Folders follow meaning** - A folder is about one feature or idea. Files of a component are beside it, rather than in separate folders for each type of file.
- **Parts of a page live in its view** - A component starts in `src/views/<page>/`. It belongs to `src/components/` when it's used in several places, even on the same page, or when it's a general building block that knows nothing about the page, like `Icon`. Views are separate from `src/pages/`, because Astro turns files there into routes.
- **Dependencies point down** - Pages use layouts and views, those use components, and all of them use data and styles. Nothing imports from a level above, and imports never form a cycle. A story is an exception: it can take data from the parent of its component.
- **A folder per component** - `Hero/Hero.tsx`, even while it's the only file there. Its story, styles, script and data go to the same folder. Import the file itself, there are no `index.ts` files.
- **Images live next to the component** - Images which a component uses are in its folder, like `Works/images/`, and get imported with `?url`. A missing one fails the build, and a changed one gets a new URL. SVG files which need styles of the page, like icons, get imported with `?react` instead. It puts the SVG into the HTML of the page and creates no separate file. Only files which need a fixed URL go to `public/`: favicons, the manifest, `robots.txt`, images for social networks, and the `/cdn-vampires/` page.
- **A file holds one thing** - Its name says which one, or which role the file has: `<Component>.tsx`, `<Component>.module.scss`, `<Component>.stories.tsx`, `<Component>.script.ts`, `<Component>.data.ts`. Don't make a file for a single helper, constant or type.
- **No file names which differ only in case** - `works.ts` next to `Works.tsx` breaks the build on macOS, where `./Works` finds `works.ts` first.
- **Shared code moves up only as far as needed** - What a single file uses is written in that file. What several files use goes to the closest place which all of them have in common.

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
