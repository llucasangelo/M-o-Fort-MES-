import path from "node:path";
import { defineConfig } from "vitest/config";

const uiSetup = ["./src/ui/test/setup.ts"];

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // tsconfig keeps `jsx: preserve` for Next; tests need the automatic runtime.
  esbuild: {
    jsx: "automatic",
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          exclude: ["src/**/*.integration.test.ts"],
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "unit-ui",
          include: ["src/**/*.test.tsx"],
          exclude: ["src/**/*.integration.test.tsx"],
          environment: "jsdom",
          setupFiles: uiSetup,
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.ts"],
          environment: "node",
        },
      },
      {
        extends: true,
        test: {
          name: "integration-ui",
          include: ["src/**/*.integration.test.tsx"],
          environment: "jsdom",
          setupFiles: uiSetup,
        },
      },
    ],
  },
});
