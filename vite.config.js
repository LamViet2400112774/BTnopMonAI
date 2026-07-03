import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Frontend React nằm trong thư mục client/, build ra dist/ để Express phục vụ.
// Khi dev: Vite chạy ở :5173 và chuyển tiếp các request /api sang Express :3000.
export default defineConfig({
  root: "client",
  plugins: [react()],
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
