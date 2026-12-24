import type { Config } from 'stylelint'

const CAMEL_CASE = '^[a-z][a-zA-Z0-9]*$'

export default {
  extends: ['stylelint-config-standard-scss', 'stylelint-prettier/recommended'],

  // @todo Remove both once the stylesheet is split into SCSS modules. It's compiled CSS, not source code, and until
  //       then it's the only stylesheet, so there is nothing to lint
  ignoreFiles: ['src/styles/style.scss'],
  allowEmptyInput: true,

  // Fails on disable comments which no longer suppress anything or don't explain why
  reportNeedlessDisables: true,
  reportDescriptionlessDisables: true,

  rules: {
    // Changes of `stylelint-config-standard-scss`
    // ===========================================

    // `min-width`, not `width >=`
    'media-feature-range-notation': 'prefix',

    // Allows grouping of declarations
    'declaration-empty-line-before': [
      'always',
      {
        except: ['first-nested'],
        ignore: [
          'after-declaration',
          'after-comment',
          'inside-single-line-block',
        ],
      },
    ],

    // Allows states of a parent, `.parent:hover &`, next to other styles of the element
    'no-descending-specificity': null,
    'scss/selector-nest-combinators': null,

    // Class names become keys of a JavaScript object, and other names follow them
    'selector-class-pattern': CAMEL_CASE,
    'keyframes-name-pattern': CAMEL_CASE,
    'scss/dollar-variable-pattern': CAMEL_CASE,

    // Empty `//` lines separate paragraphs of a comment
    'scss/comment-no-empty': null,

    // Additions
    // =========

    'at-rule-property-required-list': {
      'font-face': ['font-display', 'font-family', 'font-style'],
    },
    'color-named': 'never',
    'declaration-no-important': true,
    'font-weight-notation': 'numeric',
    'function-url-no-scheme-relative': true,
    'max-nesting-depth': [
      3,
      { ignore: ['blockless-at-rules', 'pseudo-classes'] },
    ],
    'no-unknown-animations': true,
    'selector-max-attribute': 1,
    'selector-max-compound-selectors': 3,
    'selector-max-id': 0,
    'selector-max-pseudo-class': 2,
    'selector-max-universal': 0,
    'selector-no-qualifying-type': true,
    'time-min-milliseconds': 100,

    'scss/at-each-key-value-single-line': true,
    'scss/comment-no-loud': true,
    'scss/declaration-nested-properties': 'never',
    'scss/dimension-no-non-numeric-values': true,
    'scss/function-quote-no-quoted-strings-inside': true,
    'scss/function-unquote-no-unquoted-strings-inside': true,
    'scss/selector-no-redundant-nesting-selector': true,
    'scss/selector-no-union-class-name': true,
  },
} satisfies Config
