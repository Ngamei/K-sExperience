import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src"), "@data": path.resolve(__dirname, "data") },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // D209: results for `npm run stories:coverage` (a later partial run, e.g. data:validate, replaces this file)
    reporters: ["default", ["json", { outputFile: "reports/test-results/vitest.json" }]],
  },
});
