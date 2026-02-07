
module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  setupFilesAfterEnv: ['<rootDir>/setupTests.ts'],
  transform: {
    '^.+\\.(t|j)sx?$': '@swc/jest',
  },
  moduleNameMapper: {
    // Mocks CSS imports for Jest
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
  },
};
