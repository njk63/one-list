import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev: proxy the API + geo files to the Express server on :8080 so the Vite dev
// server (5173) and the real server share one origin from the browser's view.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8080",
      "/geo": "http://localhost:8080",
    },
  },
  build: { outDir: "dist", sourcemap: false, chunkSizeWarningLimit: 2000 },
});
