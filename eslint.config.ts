import { fileURLToPath } from 'node:url'
import js from '@eslint/js'
import reactPlugin from '@eslint-react/eslint-plugin'
import stylisticPlugin from '@stylistic/eslint-plugin'
import prettierConfig from 'eslint-config-prettier'
import astroPlugin from 'eslint-plugin-astro'
import { createNodeResolver, importX } from 'eslint-plugin-import-x'
import a11yPlugin from 'eslint-plugin-jsx-a11y-x'
import storybookPlugin from 'eslint-plugin-storybook'
import { defineConfig, includeIgnoreFile } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default defineConfig(
  includeIgnoreFile(fileURLToPath(new URL('.gitignore', import.meta.url))),

  // JavaScript and TypeScript
  // =========================

  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // Rest siblings are how an object drops a key: `const { id: _id, ...rest } = object`
      '@typescript-eslint/no-unused-vars': [
        'error',
        { ignoreRestSiblings: true },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  {
    // Parity scripts run in Node.js, but pass functions to the browser
    files: ['scripts/**/*.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    // Rules which need types. Scripts of `.astro` files are separate virtual files, which TypeScript doesn't know
    files: ['**/*.{ts,tsx}'],
    ignores: ['**/*.astro/**'],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/consistent-type-exports': [
        'error',
        { fixMixedExportsWithInlineTypeSpecifier: true },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/prefer-promise-reject-errors': 'error',
    },
  },
  {
    plugins: { '@stylistic': stylisticPlugin },
    rules: {
      '@stylistic/padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'if' },
        { blankLine: 'always', prev: 'if', next: '*' },
        { blankLine: 'always', prev: ['const', 'let', 'var'], next: '*' },
        {
          blankLine: 'any',
          prev: ['const', 'let', 'var'],
          next: ['const', 'let', 'var'],
        },
      ],
    },
  },

  // Imports
  // =======

  {
    plugins: { 'import-x': importX },
    settings: {
      'import-x/parsers': {
        '@typescript-eslint/parser': ['.ts', '.tsx'],
        'astro-eslint-parser': ['.astro'],
      },
      'import-x/resolver-next': [
        createNodeResolver({
          extensions: ['.ts', '.tsx', '.astro', '.mjs', '.js', '.json'],
        }),
      ],
    },
    rules: {
      'import-x/export': 'error',
      'import-x/first': 'error',
      'import-x/newline-after-import': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-extraneous-dependencies': 'error',
      'import-x/no-mutable-exports': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/order': [
        'error',
        {
          'newlines-between': 'always',
          groups: [
            ['builtin', 'external'],
            ['parent', 'internal', 'sibling', 'index', 'unknown'],
          ],
        },
      ],
    },
  },

  // React
  // =====

  {
    files: ['**/*.tsx'],
    extends: [
      reactPlugin.configs['recommended-type-checked'],
      a11yPlugin.configs.recommended,
    ],
    rules: {
      '@eslint-react/dom-no-unsafe-target-blank': 'error',
    },
  },

  // Astro
  // =====

  astroPlugin.configs['flat/base'],
  {
    files: ['**/*.astro'],
    extends: [
      astroPlugin.configs['flat/recommended'],
      astroPlugin.configs['flat/jsx-a11y-recommended'],
    ],
    rules: {
      // Type checks cover it, and ESLint doesn't know types which are global in Astro
      'no-undef': 'off',
    },
  },

  // Storybook
  // =========

  storybookPlugin.configs['flat/recommended'],
  storybookPlugin.configs['flat/csf'],

  // Has to be last, because it turns off rules which conflict with Prettier
  prettierConfig,
)
