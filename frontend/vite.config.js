import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:5173",
      "/media": "http://localhost:5173",
      "/site-images": "http://localhost:5173",
      "/favicon_io": "http://localhost:5173"
    }
  }
});
