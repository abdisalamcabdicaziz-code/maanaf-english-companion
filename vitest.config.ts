import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react(), {
    name: "test-pwa-registration",
    resolveId(id) { if (id === "virtual:pwa-register") return id; return null; },
    load(id) { if (id === "virtual:pwa-register") return "export const registerSW = () => () => {};"; return null; },
  }],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
