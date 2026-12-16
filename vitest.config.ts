import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    coverage: {
      reporter: ["text", "json", "html"],
      include: ["src/**/*.ts", "src/**/*.tsx"],
      exclude: ["src/**/*.spec.ts", "src/**/*.test.ts"],
      // Keep in step with the coverage badge in README.md. If CI fails here,
      // coverage dropped: add tests, or update the badge and these numbers.
      thresholds: {
        lines: 99.8,
        statements: 99.8,
        branches: 97.8,
        functions: 92.7,
      },
    },
  },
});
