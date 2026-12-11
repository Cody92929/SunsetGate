import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  root: 'web',
  base: './',
  envDir: '..',
  server: {
    fs: { deny: ['**/.env', '**/.env.*', '**/*.{crt,pem,key}', '**/.local/**', '**/.venv/**', '**/.git/**'] },
  },
  build: { outDir: '../dist', emptyOutDir: true },
});
