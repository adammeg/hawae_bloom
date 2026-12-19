import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 30_000,
    hookTimeout: 60_000,
    // PGlite runs in-process: one test file at a time keeps memory low.
    fileParallelism: false,
  },
});
