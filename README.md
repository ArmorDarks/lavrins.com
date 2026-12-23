# lavrins.com

> Sergii Lavrin website

Built with [Astro](https://astro.build), React components rendered at build time, TypeScript and Sass.

## Development

Requires the Node.js version from [`.nvmrc`](.nvmrc). Images are in a Git submodule.

```bash
git clone --recurse-submodules https://github.com/ArmorDarks/lavrins.com.git
npm ci
npm run dev
```

The submodule uses an SSH URL. Without an SSH key for GitHub, tell Git to use HTTPS instead by adding
`-c url."https://github.com/".insteadOf="git@github.com:"` right after `git`.

`npm test` checks types, builds the site into `dist/` and tests the build. See [AGENTS.md](AGENTS.md) for other commands, conventions and checks to run before a merge.

## Deployment

Every push to `master` deploys to production with [GitHub Actions](.github/workflows/ci.yml).
