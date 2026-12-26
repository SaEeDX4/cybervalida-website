import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolveSeoConfig, seoBuildProblems } from './src/seo/siteConfig.js';

/**
 * Valida frontend build configuration.
 *
 * Governed by:
 *   08_FRONTEND_SPEC.md  — React + Vite + JavaScript, canonical root structure
 *   15_DEVOPS_DEPLOYMENT.md section 62 — canonical Vite output directory is dist/
 *
 * Ports are pinned with strictPort so a busy port fails loudly instead of
 * silently moving the dev server to a different URL. That keeps the documented
 * verification URLs in README.md accurate.
 */

const ROOT = fileURLToPath(new URL('.', import.meta.url));

/** The file the document server reads to render the same head as this bundle (frontend/server/). */
export const SEO_MANIFEST_FILE = 'valida-seo.json';

/**
 * C4 — SEO configuration of the build.
 *
 * 1. The build REFUSES an incoherent configuration (src/seo/siteConfig.js):
 *    VITE_ALLOW_INDEXING other than "true"/"false", or an indexable build
 *    without a valid https:// canonical origin. Nothing is guessed.
 * 2. It writes dist/valida-seo.json: the canonical origin, whether the build is
 *    indexable, and the API origin compiled into the bundle. The document
 *    server takes its configuration from this file, so the initial HTML and the
 *    browser can never be configured differently. Every value in it is already
 *    public in the bundle.
 */
function validaSeoConfig() {
  let env = {};
  return {
    name: 'valida-seo-config',
    configResolved(config) {
      env = loadEnv(config.mode, ROOT, 'VITE_');
      if (config.command !== 'build') return;
      const problems = seoBuildProblems({ siteUrl: env.VITE_PUBLIC_SITE_URL, allowIndexing: env.VITE_ALLOW_INDEXING });
      if (problems.length > 0) throw new Error(`Valida SEO configuration refused:\n  - ${problems.join('\n  - ')}`);
    },
    generateBundle(_options, bundle) {
      const seo = resolveSeoConfig({ siteUrl: env.VITE_PUBLIC_SITE_URL, allowIndexing: env.VITE_ALLOW_INDEXING });
      // PERF-07 prerender: the document server pairs the prerendered
      // Home body with the Home route's own stylesheet (the lazy
      // chunk's CSS asset), so the prerendered document paints with
      // its styles instead of shifting when the chunk's CSS lands.
      // The asset is found by its chunk name in the emitted bundle;
      // absent (the chunk's styles merged elsewhere) the field is
      // null and the server simply adds no link.
      const homeCss = Object.keys(bundle ?? {}).find((fileName) => /^assets\/HomePage-[A-Za-z0-9_-]+\.css$/.test(fileName));
      // CVX-002: the hero's proof object (StandardDocument) is shared
      // with the Services routes, so Rollup emits its module CSS as
      // its own lazy chunk — outside the HomePage sheet above. The
      // prerendered hero paints the document unstyled and re-lays-out
      // when that chunk lands (measured CLS 0.05822, attribution
      // 2026-12-25). The document server therefore pairs the
      // prerendered Home body with this stylesheet too, under the
      // same rule: found by chunk name, null when absent.
      const homeDocumentCss = Object.keys(bundle ?? {}).find((fileName) => /^assets\/StandardDocument-[A-Za-z0-9_-]+\.css$/.test(fileName));
      this.emitFile({
        type: 'asset',
        fileName: SEO_MANIFEST_FILE,
        source: `${JSON.stringify(
          {
            indexing: seo.indexing,
            siteOrigin: seo.siteOrigin,
            apiBaseUrl: (env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '').replace(/\/api\/v\d+$/, ''),
            homeStylesheet: homeCss ? `/${homeCss}` : null,
            homeDocumentStylesheet: homeDocumentCss ? `/${homeDocumentCss}` : null,
          },
          null,
          2,
        )}\n`,
      });
    },
  };
}

/**
 * PERF-04 — the first-load font preloads, declared STATICALLY.
 *
 * SG 600 sets the hero headline (the LCP text on Home); its preload
 * used to be injected at runtime by main.jsx, which starts the fetch
 * only after the entry bundle has downloaded and executed — most of
 * the preload's value spent before it began (WS-PERF's Step 2
 * measurement). This plugin writes the preload into the built
 * index.html instead, naming the very woff2 the font stylesheet
 * references (Vite content-hashes the CSS-referenced file, so the
 * emitted asset IS that file). The document server renders from
 * dist/index.html as its template and replaces only the <title> and
 * the valida:head marker, so the static link reaches every served
 * document. A build that cannot find either file fails loudly rather
 * than shipping without the preload.
 *
 * PERF-07 (2026-12-15) — extended from SG 600 to the two LCP faces:
 * Space Grotesk 600 + Inter 400. The deployed PERF-07 measurement
 * (performance/PERF-07-DEPLOYED-2026-12-15.md) showed the font gating
 * on the Inter faces: a browser fetches a webfont only when rendered
 * content uses it, and in this CSR app no content exists until
 * React's first render — so the Inter fetches started at ~1.5–2.0 s
 * (deployed) and ended at ~2.3–2.6 s, with LCP landing in their wake
 * on every route. The preloaded SG 600, by contrast, started at
 * ~0.35–0.5 s and ended by ~0.9 s. On every measured route the LCP
 * element is set in Inter 400 (standfirst/body text) or SG 600 (the
 * display H1), so exactly those two faces are preloaded: their start
 * moves to HTML parse time, in parallel with the entry JS/CSS, and
 * their bytes are bytes every first load already downloads. Inter
 * 500/600 are deliberately NOT preloaded — the lab A/B for this fix
 * (performance/PERF-07-FIX-RECORD.md) measured all four preloads
 * delaying DOMContentLoaded by ~+440 ms through bandwidth contention
 * with the entry bundle on the throttled profile, for no LCP benefit:
 * 500/600 set no LCP element, and they keep their existing behaviour
 * (fetched at first render, swapped in — the status quo). The
 * deferred Space Grotesk 400/500 faces likewise stay deferred by
 * design (main.jsx, PERF-04 build half).
 */
const FIRST_LOAD_FONT_PATTERNS = [
  /space-grotesk-latin-600-normal-[^/]+\.woff2$/,
  /inter-latin-400-normal-[^/]+\.woff2$/,
];

function validaFontPreload() {
  return {
    name: 'valida-font-preload',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const assets = Object.values(bundle).filter((entry) => entry.type === 'asset');
      const fonts = FIRST_LOAD_FONT_PATTERNS.map((pattern) => assets.find((entry) => pattern.test(entry.fileName)));
      const html = assets.find((entry) => entry.fileName === 'index.html');
      if (fonts.some((font) => !font) || !html) {
        throw new Error('Valida font preload refused: a first-load font asset or index.html is missing from the bundle.');
      }
      const source = typeof html.source === 'string' ? html.source : new TextDecoder().decode(html.source);
      if (!source.includes('</head>')) {
        throw new Error('Valida font preload refused: index.html has no </head> to carry the preload.');
      }
      const links = fonts
        .map((font) => `<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href="/${font.fileName}" />`)
        .join('\n    ');
      html.source = source.replace('</head>', `    ${links}\n  </head>`);
    },
  };
}

export default defineConfig(({ isSsrBuild = false }) => ({
  // PERF-07 §6: the SSR build (src/entry-server.jsx → dist-server/) is
  // the document server's Home prerender bundle. It carries ONLY the
  // React plugin: the SEO manifest and the font preloads are facts of
  // the CLIENT bundle and its index.html — the manifest is emitted
  // once, by the client build, and the prerender injects body markup
  // only, never head content. noExternal bundles every dependency
  // into the single server file, so the document server can load it
  // wherever the build output is copied; inlineDynamicImports does
  // the same for the lazy route chunks the render resolves.
  plugins: isSsrBuild ? [react()] : [react(), validaSeoConfig(), validaFontPreload()],

  server: {
    port: 5173,
    strictPort: true,
  },

  preview: {
    port: 4173,
    strictPort: true,
  },

  ...(isSsrBuild ? { ssr: { noExternal: true } } : {}),

  build: isSsrBuild
    ? {
        outDir: 'dist-server',
        sourcemap: false,
        rollupOptions: { output: { inlineDynamicImports: true } },
      }
    : {
        outDir: 'dist',
        // Source maps stay off by default; the production decision is finalised
        // with deployment in Release C (15_DEVOPS_DEPLOYMENT.md).
        sourcemap: false,
      },
}));
