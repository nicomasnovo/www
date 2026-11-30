import js from '@eslint/js'
import ts from 'typescript-eslint'
import astro from 'eslint-plugin-astro'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default ts.config(
  { ignores: ['dist/', '.astro/', '.wrangler/', 'node_modules/', 'coverage/'] },

  js.configs.recommended,
  ts.configs.recommended,
  // `essential` only, not `recommended`: the extra tiers are formatting rules
  // that fight with Prettier.
  vue.configs['flat/essential'],
  // Also enables the jsx-a11y rules through `eslint-plugin-jsx-a11y-x`.
  astro.configs.recommended,
  astro.configs['jsx-a11y-recommended'],

  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.es2024 }
    }
  },

  // Node scripts and config files run outside the browser.
  {
    files: ['scripts/**/*.js', '*.config.{js,mjs,cjs}'],
    languageOptions: { globals: globals.node }
  },

  // CommonJS: `prettier-config-standard` resolves to a JSON file, which cannot
  // be imported from ESM without an import attribute.
  {
    files: ['**/*.cjs'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  },

  // `.astro` frontmatter and `define:vars` scripts are typed loosely, and the
  // Astro parser already reports unused template-only bindings.
  {
    files: ['**/*.astro'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
      ]
    }
  }
)
