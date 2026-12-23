import presets from 'jest-preset-angular/presets/index.js';

/** Tests of the Angular application; the server uses jest.config.js. */
export default {
  ...presets.createEsmPreset({ tsconfig: '<rootDir>/src/web/tsconfig.json' }),
  roots: ['<rootDir>/src/web'],
  testMatch: ['**/*.spec.ts'],
  setupFilesAfterEnv: ['<rootDir>/src/web/setup-jest.ts'],
  moduleNameMapper: {
    // Keep in step with `paths` in src/web/tsconfig.json.
    '^@api/model/metadata/(.*)$': '<rootDir>/src/model/metadata/$1',
    '^@api/model/entity/(.*)$': '<rootDir>/src/generated/$1',
  },
};
