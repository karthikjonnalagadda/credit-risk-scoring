import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,            // default React dev port
    open: true,            // auto-open browser
  },
  resolve: {
    alias: {
      "@": "/src",         // optional: allows import from "@/components/..."
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
  }
});
