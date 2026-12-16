import { defineConfig } from "vite";
import tailwind from "@tailwindcss/vite";

export default defineConfig(({ mode }) => ({
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
  plugins: [tailwind()],
  base: "./",
  build: {
    rollupOptions: {
      output:
        mode === "standalone"
          ? { inlineDynamicImports: true }
          : {
              manualChunks: {
                charts: ["recharts"],
                react: ["react", "react-dom", "react-dom/client"],
                auth: ["@supabase/supabase-js"],
              },
            },
    },
  },
}));
