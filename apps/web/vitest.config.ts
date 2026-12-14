import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    env: {
      VITE_API_BASE_URL: "http://localhost:3000/api",
    },
    environment: "jsdom",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    setupFiles: ["./src/shared/test/setup-test-server.ts"],
  },
});
