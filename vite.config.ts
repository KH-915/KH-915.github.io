import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Root GitHub Pages repo (KH-915.github.io) → base "/".
// For a project repo (github.com/KH-915/portfolio) use base: "/portfolio/".
export default defineConfig({
  base: "/",
  plugins: [react()],
  // three.js is lazy-loaded in its own chunk, after first paint.
  build: { chunkSizeWarningLimit: 600 },
});
