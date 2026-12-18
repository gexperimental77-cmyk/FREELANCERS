import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const projectRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        portfolio: resolve(projectRoot, 'index.html'),
        freelance: resolve(projectRoot, 'freelance.html'),
      },
    },
  },
});
