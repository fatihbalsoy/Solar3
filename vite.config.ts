import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import svgr from "vite-plugin-svgr";
import path from "path";

export default defineConfig({
  plugins: [
    react(),
    svgr(),

    VitePWA({
      strategies: "generateSW",
      filename: "service-worker.js",
      injectRegister: null,
      workbox: {
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
      },
    }),
  ],

  resolve: {
    alias: {
      os: "os-browserify/browser",
    },
  },

  assetsInclude: [
    "**/*.glsl",
    "**/*.frag",
    "**/*.vert",
  ],

  server: {
    host: "localhost",
    port: 5173,
    open: true,
  },

  build: {
    outDir: "dist",
    emptyOutDir: true,
  },

});