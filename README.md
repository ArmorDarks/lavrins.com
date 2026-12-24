# lavrins.com

> Sergii Lavrin website

Built with [Astro](https://astro.build), React components rendered at build time, TypeScript and Sass.

## Development

Requires the Node.js version from [`.nvmrc`](.nvmrc).

```bash
git clone https://github.com/ArmorDarks/lavrins.com.git
cd lavrins.com
npm ci
npm run dev
```

`npm test` checks types, builds the site into `dist/` and tests the build. `npm run storybook` shows components in isolation. See [AGENTS.md](AGENTS.md) for other commands, conventions and checks to run before a merge.

## Common changes

`npm run dev` shows every change at once. When it looks right, run `npm run format`, `npm run lint` and `npm test`. None of these changes needs an edit of tests.

### Edit a text

- Texts of a page are in the components of its folder in [`src/views/`](src/views), like `home/Hero/Hero.tsx`.
- The title and description of a page are in its file in [`src/pages/`](src/pages). The main page takes its description from [`src/data/site.ts`](src/data/site.ts), together with the name and links to social networks.

### Add a work

1. Put the image into [`src/views/home/Works/images/`](src/views/home/Works/images).
2. Import it with `?url` in [`Works.data.ts`](src/views/home/Works/Works.data.ts), and add it with a title to `WORKS`. The page shows works in that order.

A wrong path of the image fails only the build, so don't skip `npm test`.

### Add a variant of a component

For example, for [`Button`](src/components/Button):

1. Add its name to `variant` in `ButtonProps`, and its name and class to `cva` in the same file, `Button.tsx`.
2. Add the class to `Button.module.scss`, after `.root`. If it sets a color, set it in `&:hover, &:focus` too.
3. Add a story to `Button.stories.tsx`.

Check it with `npm run storybook`, including hover and keyboard focus.

### Add a page

1. Create `src/pages/<name>.astro` with the `Base` layout, a title and a description, like [`404.astro`](src/pages/404.astro). The page needs one `<h1>`.
2. Put its components into `src/views/<name>/`.

The URL is `/<name>/`, with a slash at the end, also in links to the page. The canonical URL and the sitemap follow from the name of the file. If the page has the `Email` component, copy its `<script>` from [`index.astro`](src/pages/index.astro) and test the link in a browser. The test checks the finished build, so make a fresh one first:

```bash
npx playwright install chromium # Once
npm run build
npm run test:email
```

## Deployment

Every push to `master` deploys to production with [GitHub Actions](.github/workflows/ci.yml).
