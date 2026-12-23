import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        stay: resolve(import.meta.dirname, 'stay.html'),
        beauty: resolve(import.meta.dirname, 'beauty.html'),
      },
    },
  },
});
