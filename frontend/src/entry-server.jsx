import { StrictMode } from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream, renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { AppRoutes } from './routes/AppRouter.jsx';
import { loadHomePage } from './routes/routeChunks.js';

/**
 * PERF-07 §6 — the server render of Home, for the document server's
 * prerendered initial document (frontend/server/renderDocument.js
 * injects this HTML into the root element of the '/' document;
 * frontend/server/serve.mjs resolves it once at start-up).
 *
 * WHY. The deployed PERF-07 measurement (performance/
 * PERF-07-CLOSURE-2026-12-15.md) closed eight of nine routes but left
 * Home straddling the 2,500 ms throttled-mobile LCP line: Home is the
 * one route whose binding constraint is the CSR paint gate itself —
 * no content exists until the entry bundle has downloaded, executed,
 * mounted the shell and resolved the lazy Home chunk. Prerendering
 * removes that gate for the initial paint: the browser receives
 * Home's real markup in the document and paints it while the bundle
 * is still loading; the client then HYDRATES this tree (main.jsx)
 * instead of rendering into an empty shell.
 *
 * The tree rendered here is the IDENTICAL tree the client mounts for
 * '/' — the same AppRoutes, the same PublicLayout, the same lazy Home
 * page — inside a StaticRouter at '/', so hydration compares like
 * for like. Home's content is fully static (it renders from
 * .content.js modules; nothing in its tree fetches data or touches a
 * browser API at render time — animation and counting states are
 * applied by effects after mount, which is the components' own
 * paint-order law), so the server's first state is deterministic.
 *
 * WHY TWO PASSES, AND WHY renderToString FOR THE SECOND. The output
 * must be plain static markup: this site's Content-Security-Policy is
 * `script-src 'self'` with no 'unsafe-inline' (server/
 * securityHeaders.js), so the inline segment-swap scripts of React's
 * streaming output could never run on the real serving path — a
 * streamed document would leave its deferred segments hidden until
 * hydration, defeating the prerender. But neither streaming API can
 * produce the plain document for this tree:
 *   - renderToPipeableStream segments any Suspense boundary whose
 *     content is unfinished when its render task yields — for a tree
 *     of Home's size that is always, lazy chunk or no lazy chunk
 *     (measured firsthand on this tree and on a trivial 150-item
 *     list: identical segmentation) — and completes it through
 *     hidden segments plus those blocked swap scripts.
 *   - renderToString inlines every boundary — but aborts a boundary
 *     (renders its fallback, marked for client rendering) when the
 *     boundary suspends during its single pass, and a React.lazy
 *     read suspends on its FIRST read even with the chunk already
 *     loaded: the initializer throws the loader's thenable once,
 *     and only subsequent reads are synchronous.
 * So: pass one is a throwaway streaming render whose only job is to
 * resolve and pin the lazy Home chunk's payload (and surface any
 * real render error as a rejection). Pass two is renderToString on
 * a fresh identical tree: the lazy read is now synchronous, nothing
 * suspends, and the result is the complete page as static markup
 * with the completed-boundary markers hydration expects.
 *
 * FAIL-SAFE. The result is validated before it is returned: it must
 * contain the hero heading and must NOT contain the route fallback,
 * a streaming swap script, or renderToString's client-rendering
 * abort marker. Any failure — like any render error above — rejects,
 * and serve.mjs treats a rejection (or a missing bundle) as "no
 * prerender": the document server falls back to today's empty-shell
 * document, unchanged. A future change that makes Home suspend for
 * real therefore degrades to the shell, never to a broken document.
 */

const homeTree = () => (
  <StrictMode>
    <StaticRouter location="/">
      <AppRoutes />
    </StaticRouter>
  </StrictMode>
);

/** Pass one: resolve the lazy boundaries; the output is discarded. */
function warmUpRender() {
  return new Promise((resolve, reject) => {
    let renderError = null;
    const { pipe } = renderToPipeableStream(homeTree(), {
      onAllReady() {
        const sink = new Writable({
          write(_chunk, _encoding, callback) {
            callback();
          },
        });
        sink.on('finish', () => {
          if (renderError) reject(renderError);
          else resolve();
        });
        sink.on('error', reject);
        pipe(sink);
      },
      onError(error) {
        renderError = error;
      },
    });
  });
}

export async function renderHomeHtml() {
  await loadHomePage();
  await warmUpRender();
  const html = renderToString(homeTree());
  if (!/<h1[\s>]/.test(html)) throw new Error('prerendered Home HTML has no hero heading');
  if (html.includes('Loading page')) throw new Error('prerendered Home HTML carries the route fallback');
  if (html.includes('$RC')) throw new Error('prerendered Home HTML carries streaming swap scripts');
  if (html.includes('Switched to client rendering')) throw new Error('prerendered Home HTML carries an aborted boundary');
  return html;
}

export default renderHomeHtml;
