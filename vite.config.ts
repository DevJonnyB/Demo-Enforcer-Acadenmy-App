// vite.config.ts
import { defineConfig } from "vite";
import path from "path";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 5174, // Puerto preferido, pero permite fallback automático
    strictPort: false,
  },
  preview: {
    port: 4173, // Preview en 4173 (producción) con fallback si está ocupado
    strictPort: false,
  },
});
