import { readFileSync } from 'node:fs';
import { DICTIONARIES } from './shared/locales/all';
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// Cliente do Qubit Office. Em `npm run dev` o servidor usa este config em middleware mode;
// `npm run dev:client` sobe só o Vite (use ?mock=1 para dados simulados no navegador).
// The live demo is shared by browsers with different language preferences.
// Ship just its phrasebook for reverse lookup, never the full inactive dictionaries.
const sources=['shared/demo/simulator.ts','shared/activity.ts'].map(p=>readFileSync(r(p),'utf8')).join('\n');
const phrases=Object.keys(DICTIONARIES.en!).filter(k=>sources.includes("tr('"+k+"'"));
export default defineConfig({
  define:{__DEMO_PHRASES__:JSON.stringify(phrases.map(k=>[k,...Object.values(DICTIONARIES).map(d=>d?.[k]??k)]))},
  root: r('./client'),
  // No navegador vai só o dicionário do idioma ativo (client/src/main.ts), não os três: ver shared/locales/all.ts.
  resolve: { alias: [{ find: /^\.\/locales\/all$/, replacement: r('./shared/locales/none.ts') }] },
  publicDir: r('./client/public'),
  build: {
    outDir: r('./dist/client'),
    emptyOutDir: true,
    // Arquivos gerados com hash vão para /bundle/ (cache immutable no servidor); /assets/ fica só
    // para client/public (nomes fixos, revalidados a cada acesso). Ver server/http/static.ts.
    assetsDir: 'bundle',
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: { main: r('./client/index.html') },
      output: {
        // Bound each feature independently without pulling lazy dependencies into startup.
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          maxSize: 420_000,
          groups: [
            { name: 'town', test: /\/client\/src\/(ui|art)\/town\// },
            { name: 'world', test: /\/client\/src\/world\// },
            { name: 'art', test: /\/client\/src\/art\// },
            { name: 'vendor', test: /\/node_modules\// },
          ],
        },
      },
    },
  },
  server: {
    port: Number(process.env.VITE_PORT ?? 5173),
    proxy: {
      '/api': { target: `http://127.0.0.1:${process.env.QUBIT_OFFICE_PORT ?? 4747}` },
    },
  },
});
