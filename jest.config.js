/** @type {import('jest').Config} */
export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/src', '<rootDir>/scripts'],
  testMatch: ['**/*.spec.ts'],
  extensionsToTreatAsEsm: ['.ts'],
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    // Keep in step with `paths` in tsconfig.json.
    '^@api/model/metadata/(.*)$': '<rootDir>/src/model/metadata/$1',
    '^@api/service/(.*)$': '<rootDir>/src/services/$1',
    '^@api/model/entity/(.*)$': '<rootDir>/src/generated/$1',
  },
  transform: { '^.+\\.ts$': ['ts-jest', { useESM: true }] },
};
