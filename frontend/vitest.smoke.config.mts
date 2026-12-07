import { defineConfig } from 'vitest/config';

// Teste de fumaça da build: rode com `npm run test:smoke` (faz a build antes).
export default defineConfig({
  test: {
    include: ['smoke/**/*.smoke.test.ts'],
    globalSetup: ['smoke/global-setup.ts'],
    environment: 'node',
  },
});
