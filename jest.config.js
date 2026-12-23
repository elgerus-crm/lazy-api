/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/scripts'],
  testMatch: ['**/*.spec.ts'],
  // Tested with jest.web.config.js.
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/src/web/'],
  setupFiles: ['reflect-metadata'],
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    // Keep in step with `paths` in tsconfig.json.
    '^@api/model/metadata/(.*)$': '<rootDir>/src/model/metadata/$1',
    '^@api/service/(.*)$': '<rootDir>/src/services/$1',
    '^@api/services/(.*)$': '<rootDir>/src/services/$1',
    '^@api/auth/(.*)$': '<rootDir>/src/auth/$1',
    '^@api/rules/(.*)$': '<rootDir>/src/rules/$1',
    '^@api/routes/(.*)$': '<rootDir>/src/routes/$1',
    '^@api/model/entity/(.*)$': '<rootDir>/src/generated/$1',
  },
  transform: { '^.+\\.ts$': ['ts-jest', { useESM: true }] },
};
