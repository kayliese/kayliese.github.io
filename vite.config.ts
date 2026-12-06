import { defineConfig } from "vite";

export default defineConfig({
  build: {
    // Keep fonts as local files, compatible with the strict self-only font policy.
    assetsInlineLimit: 0,
  },
});
