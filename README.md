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

## Deployment

Every push to `master` deploys to production with [GitHub Actions](.github/workflows/ci.yml).
