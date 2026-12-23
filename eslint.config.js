import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'dist/',
    'dist-web/',
    'dist-e2e/',
    'playwright-report/',
    'test-results/',
    '.angular/',
    'coverage/',
    'docs/',
    'templates/',
    'temp-templates/',
  ]),
  {
    files: ['src/**/*.ts', 'scripts/**/*.ts', 'e2e/**/*.ts', '*.ts'],
    extends: [eslint.configs.recommended, tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/explicit-function-return-type': ['error', { allowExpressions: true }],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      'prefer-const': 'error',
      'no-var': 'error',
    },
  },
  {
    files: ['src/web/app/ui/**/*.ts'],
    ignores: ['**/*.spec.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@ngrx/*',
                '@angular/common/http',
                '@angular/router',
                '../view/*',
                '../auth/*',
                '../../view/*',
                '../../auth/*',
              ],
              message: 'Components in ui/ only receive data and report events.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
