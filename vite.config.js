import { defineConfig, loadEnv } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

// VITE_LABEL (ex. « QA », « Thaïlande ») : ajouté au nom de l'appli (onglet, écran d'accueil),
// pour distinguer les versions installées côte à côte.
export default defineConfig(({ mode }) => {
  const label = loadEnv(mode, process.cwd(), 'VITE_').VITE_LABEL || process.env.VITE_LABEL || '';
  const name = label ? `Friendsfinder ${label}` : 'Friendsfinder';
  let outDir = 'dist';
  return {
    base: './',
    resolve: { dedupe: ['@firebase/app', '@firebase/component', '@firebase/util', '@firebase/logger'] },
    build: { outDir: 'dist', target: 'es2020' },
    plugins: [{
      name: 'version-label',
      apply: 'build',
      configResolved(c) { outDir = resolve(c.root, c.build.outDir); },
      transformIndexHtml: (html) => html
        .replace('<title>Friendsfinder</title>', `<title>${name}</title>`)
        .replace('content="Friendsfinder"', `content="${name}"`),
      closeBundle() {
        const f = resolve(outDir, 'manifest.webmanifest');
        const m = JSON.parse(readFileSync(f, 'utf8'));
        m.name = name; m.short_name = label ? `FF ${label}` : 'Friendsfinder';
        writeFileSync(f, JSON.stringify(m, null, 2));
      }
    }]
  };
});
