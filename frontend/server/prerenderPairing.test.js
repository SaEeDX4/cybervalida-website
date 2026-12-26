// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { resolveSeoConfig } from '../src/seo/siteConfig.js';
import { startDocumentServer } from './documentServer.js';
import { createJobsClient } from './jobsClient.js';

/**
 * CVX-002 — the prerendered Home document's stylesheet pairing.
 *
 * The '/' document carries the server-rendered Home body, which
 * paints before the lazy chunks land. renderDocument therefore
 * links the stylesheets the body needs at first paint into the head:
 * the Home route's own sheet (PERF-07) and — since CVX-002 — the
 * hero proof object's sheet (StandardDocument, a separate lazy chunk
 * shared with the Services routes), linked ahead of the Home sheet
 * in the relative order the client chunk loader applies.
 *
 * These tests pin the pairing's shape over real HTTP: which sheets
 * are linked, in which order, on which route, and the fail-safe —
 * no prerendered body, no links.
 */

const HOME_SHEET = '/assets/HomePage-qa123.css';
const DOCUMENT_SHEET = '/assets/StandardDocument-qa456.css';
const HOME_LINK = `<link rel="stylesheet" crossorigin href="${HOME_SHEET}">`;
const DOCUMENT_LINK = `<link rel="stylesheet" crossorigin href="${DOCUMENT_SHEET}">`;
const PRERENDERED_BODY = '<p>QA prerendered home body</p>';

let tmp;
let dist;
const servers = [];

async function serve(extra) {
  const server = await startDocumentServer({
    distDir: dist,
    config: resolveSeoConfig({}),
    // Static routes never read Jobs; the origin only has to parse.
    jobs: createJobsClient({ apiOrigin: 'http://127.0.0.1:1' }),
    port: 0,
    log: () => {},
    ...extra,
  });
  servers.push(server);
  return `http://127.0.0.1:${server.address().port}`;
}

const get = async (base, pathname) => {
  const res = await fetch(`${base}${pathname}`, { redirect: 'manual' });
  return { status: res.status, body: await res.text() };
};

beforeAll(async () => {
  tmp = mkdtempSync(path.join(os.tmpdir(), 'valida-cvx002-pairing-'));
  dist = path.join(tmp, 'dist');
  mkdirSync(path.join(dist, 'assets'), { recursive: true });
  writeFileSync(
    path.join(dist, 'index.html'),
    '<!doctype html><html lang="en"><head><meta charset="UTF-8" /><title>Valida</title>\n<!--valida:head-->\n</head><body><div id="root"></div></body></html>',
  );
  writeFileSync(path.join(dist, 'valida-seo.json'), '{}');
});

afterAll(async () => {
  for (const server of servers) await new Promise((resolve) => server.close(resolve));
  rmSync(tmp, { recursive: true, force: true });
});

describe('prerendered Home stylesheet pairing (CVX-002)', () => {
  it('links the document sheet ahead of the Home sheet, last in the head', async () => {
    const base = await serve({
      prerenderedHomeHtml: PRERENDERED_BODY,
      prerenderedHomeStylesheet: HOME_SHEET,
      prerenderedHomeDocumentStylesheet: DOCUMENT_SHEET,
    });
    const { status, body } = await get(base, '/');
    expect(status).toBe(200);
    expect(body).toContain('data-valida-prerendered="home"');
    expect(body).toContain(DOCUMENT_LINK);
    expect(body).toContain(HOME_LINK);
    // The client's chunk loader names the document's sheet before the
    // route's own; the paired links keep that relative order.
    expect(body.indexOf(DOCUMENT_LINK)).toBeLessThan(body.indexOf(HOME_LINK));
    // Both links close the head — nothing is linked after them.
    expect(body).toContain(`${HOME_LINK}</head>`);
  });

  it('links the document sheet on its own when the build names no Home sheet', async () => {
    const base = await serve({
      prerenderedHomeHtml: PRERENDERED_BODY,
      prerenderedHomeStylesheet: null,
      prerenderedHomeDocumentStylesheet: DOCUMENT_SHEET,
    });
    const { body } = await get(base, '/');
    expect(body).toContain(`${DOCUMENT_LINK}</head>`);
    expect(body).not.toContain(HOME_LINK);
  });

  it('keeps the PERF-07 behaviour when the build names no document sheet', async () => {
    const base = await serve({
      prerenderedHomeHtml: PRERENDERED_BODY,
      prerenderedHomeStylesheet: HOME_SHEET,
      prerenderedHomeDocumentStylesheet: null,
    });
    const { body } = await get(base, '/');
    expect(body).toContain(`${HOME_LINK}</head>`);
    expect(body).not.toContain(DOCUMENT_LINK);
  });

  it('adds no pairing links when there is no prerendered body to pair with', async () => {
    const base = await serve({
      prerenderedHomeHtml: null,
      prerenderedHomeStylesheet: HOME_SHEET,
      prerenderedHomeDocumentStylesheet: DOCUMENT_SHEET,
    });
    const { body } = await get(base, '/');
    expect(body).not.toContain('data-valida-prerendered="home"');
    expect(body).not.toContain(HOME_LINK);
    expect(body).not.toContain(DOCUMENT_LINK);
  });

  it('pairs the sheets into the Home document only, never another route', async () => {
    const base = await serve({
      prerenderedHomeHtml: PRERENDERED_BODY,
      prerenderedHomeStylesheet: HOME_SHEET,
      prerenderedHomeDocumentStylesheet: DOCUMENT_SHEET,
    });
    const { status, body } = await get(base, '/about');
    expect(status).toBe(200);
    expect(body).not.toContain(HOME_LINK);
    expect(body).not.toContain(DOCUMENT_LINK);
  });
});
