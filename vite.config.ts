import path from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
  build: {
    outDir: "assets/react",
    emptyOutDir: true,
    cssCodeSplit: false,
    minify: true,
    lib: {
      entry: path.resolve(__dirname, "src/main.tsx"),
      name: "PortfolioHero",
      formats: ["es"],
      fileName: () => "portfolio-hero.js",
      cssFileName: "portfolio-hero",
    },
  },
})
