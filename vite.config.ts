import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 5176, strictPort: true },
  build: { target: 'es2020', chunkSizeWarningLimit: 2000 },
});
