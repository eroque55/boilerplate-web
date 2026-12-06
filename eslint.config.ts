import * as compat from '@eslint/compat';
import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import pluginQuery from '@tanstack/eslint-plugin-query';
import vitest from '@vitest/eslint-plugin';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import { importX } from 'eslint-plugin-import-x';
import preferArrowFunctions from 'eslint-plugin-prefer-arrow-functions';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import reactPlugin from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import testingLibrary from 'eslint-plugin-testing-library';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import localPlugin from './eslint/local-plugin.js';

export default defineConfig([
  globalIgnores([
    'node_modules/*',
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'next-env.d.ts',
  ]),
  {
    linterOptions: {
      reportUnusedDisableDirectives: 'error',
    },
  },
  tseslint.configs.recommended,
  js.configs.recommended,
  eslintPluginPrettierRecommended,
  eslintConfigPrettier,
  pluginQuery.configs['flat/recommended-strict'],
  nextPlugin.configs['core-web-vitals'],
  compat.fixupConfigRules(reactPlugin.configs.flat.recommended),
  reactHooks.configs.flat.recommended,
  importX.flatConfigs.recommended,
  importX.flatConfigs.react,
  importX.flatConfigs.typescript,
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    plugins: {
      js,
      'prefer-arrow-functions': preferArrowFunctions,
      local: localPlugin,
    },
    extends: ['js/recommended'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        projectService: {
          allowDefaultProject: ['*.js', '*.cjs', '*.mjs'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
      'import-x/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
        node: {
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
        },
      },
      'import-x/ignore': ['node_modules'],
    },
    rules: {
      // typescript-eslint
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-var-requires': 'error',
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],

      // react
      'react/jsx-filename-extension': [1, { extensions: ['.tsx'] }],
      'react/jsx-newline': ['error', { prevent: false }],
      'react/jsx-sort-props': [
        'error',
        {
          callbacksLast: true,
          shorthandFirst: true,
          noSortAlphabetically: false,
          reservedFirst: true,
          ignoreCase: true,
        },
      ],
      'react/function-component-definition': [
        2,
        {
          namedComponents: 'arrow-function',
          unnamedComponents: 'arrow-function',
        },
      ],
      'react/no-unstable-nested-components': [
        'error',
        {
          allowAsProps: true,
        },
      ],
      'react/style-prop-object': 'error',
      'react/prop-types': 'off',
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/jsx-boolean-value': ['error', 'never'],
      'react/self-closing-comp': 'error',
      'react/jsx-curly-brace-presence': [
        'error',
        { props: 'never', children: 'never' },
      ],

      // React Hooks & React Compiler
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/immutability': 'warn',

      // TanStack Query
      '@tanstack/query/prefer-query-options': 'off',

      // prettier
      'prettier/prettier': 'error',

      // prefer-arrow-functions
      'prefer-arrow-functions/prefer-arrow-functions': [
        'warn',
        {
          classPropertiesAllowed: false,
          disallowPrototype: false,
          returnStyle: 'unchanged',
          singleReturnOnly: false,
        },
      ],

      // import-x
      'import-x/namespace': 'off',
      'import-x/no-cycle': 'error',
      'import-x/no-dynamic-require': 'warn',
      'import-x/no-nodejs-modules': 'warn',
      'import-x/extensions': [
        'error',
        'ignorePackages',
        {
          ts: 'never',
          tsx: 'never',
        },
      ],
      'import-x/order': [
        'error',
        {
          groups: [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          pathGroups: [
            {
              pattern: '@/**',
              group: 'internal',
            },
          ],
          pathGroupsExcludedImportTypes: ['builtin'],
          'newlines-between': 'always',
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
        },
      ],

      // Quality
      curly: ['error', 'all'],
      'no-use-before-define': 'off',
      '@typescript-eslint/no-use-before-define': ['error'],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'no-debugger': 'error',
      'no-alert': ['warn'],
      'prefer-const': 'error',
      'no-var': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error',
      'prefer-destructuring': [
        'error',
        {
          array: false,
          object: true,
        },
      ],

      // Performance
      'no-await-in-loop': 'warn',
      'require-await': 'error',

      // Custom boundaries
      // Rules from AGENTS.md that would otherwise live only in prose
      'local/require-disable-description': 'error',
      'local/screen-boundaries': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: "TemplateLiteral MemberExpression[object.name='colors']",
          message:
            'Do not build colors from strings (`${colors.alert.error}1F`). Add the shade to theme/colors.ts or use a Tailwind opacity modifier (`bg-alert-error/10`).',
        },
        {
          selector:
            "JSXAttribute[name.name='style'] ConditionalExpression[test.name='isDark']",
          message:
            'Theme with paired classes (`text-neutral-900 dark:text-neutral-100`), not `isDark ?` in style.',
        },
      ],

      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'next/image',
              message: 'Please import Image from @/components/ui instead',
            },
            {
              name: 'zod',
              message: 'Please import from @/validation/zod instead',
            },
            {
              name: '@testing-library/react',
              importNames: ['render'],
              message:
                'Please import render or renderWithProviders from @/test/utils instead',
            },
          ],
          patterns: [
            {
              group: ['../../../*'],
              message:
                'Relative imports with more than 2 levels are not allowed. Use absolute imports instead.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      // A file past this size is doing more than one job: split it into
      // components, hooks or helpers before adding to it.
      'max-lines': [
        'error',
        { max: 300, skipBlankLines: true, skipComments: true },
      ],
      // The layers in AGENTS.md ("Layering" and "Data flow"): dependencies
      // point downward only, and screens reach the API through hooks/api.
      'import-x/no-restricted-paths': [
        'error',
        {
          zones: [
            {
              target: [
                './src/utils',
                './src/types',
                './src/constants',
                './src/theme',
                './src/validation',
              ],
              from: [
                './src/app',
                './src/components',
                './src/contexts',
                './src/hooks',
                './src/services',
                './src/store',
              ],
              message:
                'utils, types, constants, theme and validation sit at the bottom of the layers and import nothing above them.',
            },
            {
              target: './src/services',
              from: [
                './src/app',
                './src/components',
                './src/contexts',
                './src/hooks',
              ],
              message:
                'services are plain async functions: no React, no hooks, no components.',
            },
            {
              target: './src/store',
              from: [
                './src/app',
                './src/components',
                './src/contexts',
                './src/hooks',
                './src/services',
              ],
              message: 'Stores sit below hooks and components.',
            },
            {
              target: ['./src/hooks', './src/contexts'],
              from: ['./src/app', './src/components'],
              message: 'Hooks and contexts never import screens or components.',
            },
            {
              target: './src/components',
              from: './src/app',
              message: 'Components never import routes.',
            },
            {
              target: ['./src/components/ui', './src/components/layout'],
              from: './src/components/screens',
              message:
                'ui/ and layout/ are shared by every screen and never import a single screen.',
            },
            {
              target: ['./src/app', './src/components'],
              from: './src/services/api',
              message:
                'Screens and components call the API through hooks/api, never services/api directly.',
            },
            {
              target: './src',
              from: './src/test',
              message: 'Test helpers are only imported by tests.',
            },
            {
              target: [
                './src/components',
                './src/contexts',
                './src/hooks',
                './src/services',
                './src/store',
                './src/utils',
                './src/types',
                './src/constants',
                './src/theme',
                './src/validation',
              ],
              from: './src/server',
              message:
                'src/server is server-only code (Route Handlers, secrets, database). Only src/app imports it.',
            },
            {
              target: './src/server',
              from: [
                './src/components',
                './src/contexts',
                './src/hooks',
                './src/services',
                './src/store',
              ],
              message:
                'src/server runs on the server and never imports client code.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/**/*.tsx'],
    ignores: ['**/*.test.tsx'],
    rules: {
      // A component past this size holds more than one piece of UI: split
      // the pieces into child components ("Components" in AGENTS.md).
      'max-lines': [
        'error',
        { max: 200, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    // A screen's entry file (no PascalCase folder in its path) only
    // orchestrates: hooks, state and the composition of ui/ and its own
    // components. Markup that pushes it past this belongs in a component.
    files: ['src/components/screens/**/index.tsx'],
    ignores: ['src/components/screens/**/[A-Z]*/**'],
    rules: {
      'max-lines': [
        'error',
        { max: 150, skipBlankLines: true, skipComments: true },
      ],
    },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    ...vitest.configs.recommended,
    ...testingLibrary.configs['flat/react'],
    plugins: {
      ...vitest.configs.recommended.plugins,
      ...testingLibrary.configs['flat/react'].plugins,
    },
    rules: {
      ...vitest.configs.recommended.rules,
      ...testingLibrary.configs['flat/react'].rules,
      'vitest/no-disabled-tests': 'warn',
      'vitest/no-focused-tests': 'error',
      'vitest/no-identical-title': 'error',
      'vitest/prefer-to-have-length': 'warn',
      'vitest/valid-expect': 'error',
    },
  },
  {
    files: ['src/test/**'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    files: ['**/*.{js,cjs,mjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
  {
    files: ['**/*.config.*', 'eslint/**'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-var-requires': 'off',
      'import-x/no-named-as-default-member': 'off',
      'import-x/no-nodejs-modules': 'off',
      'import-x/order': 'off',
    },
  },
]);
