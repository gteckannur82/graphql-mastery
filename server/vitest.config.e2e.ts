import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    // Load the same (CommonJS) copy of `graphql` that Nest uses. Otherwise Vite picks
    // graphql's ESM build and you get two copies, which breaks custom scalars
    // ("Cannot determine a GraphQL input type…").
    alias: [{ find: /^graphql$/, replacement: 'graphql/index.js' }],
  },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // a fresh in-memory database for every run (the seed service fills it)
    env: {
      DB_PATH: ':memory:',
      NODE_ENV: 'test',
      JWT_SECRET: 'e2e-test-secret',
    },
  },
});
