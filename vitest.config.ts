import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Unit/security tests for the feature services and auth guards.
 * `@/*` mirrors tsconfig.json (project root) so tests import exactly what the
 * app imports. External modules (Prisma, NextAuth, next/*) are mocked per file.
 */
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      // Next sets the `react-server` condition for these imports; Vitest does
      // not, so point the guard at an empty module in unit tests.
      "server-only": path.resolve(__dirname, "tests/server-only-empty.ts"),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    clearMocks: true,
    restoreMocks: true,
  },
});
