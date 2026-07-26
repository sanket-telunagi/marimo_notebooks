import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import anywidget from "@anywidget/vite";
import path from "path";

export default defineConfig({
  plugins: [react({ fastRefresh: false }), anywidget()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    lib: {
      entry: {
        apiClient: "src/widgets/apiClient/index.jsx"
      },
      formats: ["es"],
    },
    rollupOptions: {
      // Do NOT externalize react. We want a standalone widget file.
      external: [],
    }
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
