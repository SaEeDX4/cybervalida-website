import { availableParallelism } from 'node:os';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/*
 * HARNESS-FIX (Phase 4, 2026-12-14) — worker budget.
 *
 * Vitest's default fork count is availableParallelism() - 1. On the build VM
 * the kernel advertises 4 CPUs but the cgroup CPU quota is 1.5 cores
 * (cpu.max / sharedCpuMillis = 1500), so the default 3 forks — each an
 * isolated Node process re-importing the whole module graph, running jsdom
 * and real CSS processing — oversubscribe the real CPU roughly 2:1 before
 * the main process is counted. Under that starvation a lazy route chunk's
 * transform + render routinely took longer than Testing Library's 1s
 * default async wait, and whole tests died at the 5s default testTimeout:
 * the parallel-load timing-flake class documented across Steps 1-8
 * (baseline on this VM: 12 and 22 timing failures in two full runs).
 *
 * The fork budget is therefore capped at a QUARTER of the advertised
 * parallelism — 1 on this VM and on a 4-core CI runner, 2 on an 8-core
 * machine, 4 on a 16-core machine. Proof-run evidence for serial files on
 * constrained runners: a first iteration of this fix capped forks at half
 * parallelism (2 here) and still lost one test in a full run — a lazy
 * chunk's arrival exceeded even the central 10s wait while three parallel
 * build streams drove the VM's load average to ~18 against the 1.5-core
 * quota (the test ran 13,737ms; its post-click findBy polled the full
 * budget in vain). With one fork the suite contributes ZERO contention of
 * its own: the single worker holds the machine's whole real CPU budget,
 * and only outside load can slow a chunk's arrival. On roomy machines the
 * quarter formula restores parallelism. The matching wall-clock budgets
 * live in testTimeout/hookTimeout below and in the central
 * asyncUtilTimeout in src/test/setup.js — together they are the ONLY
 * timeout configuration in the harness; per-test timeout options are
 * not used.
 */
const MAX_WORKERS = Math.max(1, Math.floor(availableParallelism() / 4));

/**
 * Vitest configuration.
 *
 * Canonical stack per 17_QA_TEST_PLAN.md sections 10-16:
 *   Vitest + React Testing Library for component behaviour,
 *   axe-core for accessibility automation.
 *
 * `css: true` processes real CSS Modules during tests so class names resolve
 * as they do in the browser, rather than tests running against a stub.
 */
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
    /*
     * HARNESS-FIX (see MAX_WORKERS above): wall-clock budgets sized for a
     * CPU-constrained runner. testTimeout must comfortably exceed a test's
     * worst legitimate stack of central waits (a ready-wait plus a
     * post-navigation findBy at the 20s asyncUtilTimeout, src/test/
     * setup.js) plus its own interactions — at the old 5s default, tests
     * carrying a 10s findBy budget were killed by the test clock before
     * the wait could ever be used (7 of the 12 baseline failures in run 1
     * were exactly this). These budgets bound HANGS, not assertions:
     * every assertion in every test is unchanged.
     */
    maxWorkers: MAX_WORKERS,
    testTimeout: 60_000,
    hookTimeout: 60_000,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}', 'server/**/*.test.js'],
    /*
     * C4: the suites run as an INDEXABLE build with NO canonical origin, so the
     * A5/A6 route assertions keep their meaning (an indexable page carries no
     * robots directive; no host means no canonical or og:url). The review-build
     * default ("noindex, nofollow" everywhere) and the canonical / Open Graph /
     * JobPosting output are tested explicitly with vi.stubEnv (src/seo,
     * components/seo, server).
     */
    env: {
      VITE_ALLOW_INDEXING: 'true',
      VITE_PUBLIC_SITE_URL: '',
    },
  },
});
