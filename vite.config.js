import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: { dedupe: ['@firebase/app', '@firebase/component', '@firebase/util', '@firebase/logger'] },
  build: { outDir: 'dist', target: 'es2020' }
});
