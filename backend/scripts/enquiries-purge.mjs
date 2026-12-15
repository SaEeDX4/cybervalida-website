#!/usr/bin/env node
/**
 * Enquiry retention purge — Phase 4 Step 3 (owner decision D7).
 *
 *   npm run ops:enquiries:purge              (dry run: report only)
 *   npm run ops:enquiries:purge -- --apply   (delete the expired records)
 *
 * WHAT IT DOES. Deletes website Enquiries whose retention instant
 * (retention.retainUntil = submittedAt + one year, stamped at build time
 * and invariant-checked by the model) has passed. Without --apply it
 * reports the eligible count and deletes nothing.
 *
 * SCHEDULING. This command is the mechanism; running it on a schedule
 * (a server cron entry invoking the --apply form) is a deployment step.
 * The Privacy Notice's one-year sentence is true only while the purge
 * runs — the Phase 4 Step 3 record states this plainly.
 *
 * WHAT IT PRINTS. Counts and the policy version only — never an id
 * list, never any part of a record. A deletion log that kept the data
 * would defeat the deletion.
 *
 * Exit codes: 0 completed, 1 failed, 2 usage error.
 */
import mongoose from 'mongoose';
import { loadConfig } from '../src/config/env.js';
import { createLogger } from '../src/lib/logger.js';
import { safeErrorSummary } from '../src/lib/safeError.js';
import { createEnquiryRepository } from '../src/modules/enquiries/enquiry.repository.js';
import { PURGE_LIMITS, runEnquiryPurge } from '../src/modules/enquiries/enquiry.retention.js';

const USAGE = [
  'Usage:',
  '  node scripts/enquiries-purge.mjs [--apply] [--limit N]',
  '',
  '  (no --apply)   dry run: report the eligible count; nothing is deleted',
  '  --apply        delete the records whose one-year retention has expired',
  `  --limit N      records considered in this run (1-${PURGE_LIMITS.maxLimit}, default ${PURGE_LIMITS.defaultLimit})`,
].join('\n');

function usage(message) {
  if (message) console.error(`${message}\n`);
  console.error(USAGE);
  process.exit(2);
}

function parseArgs(argv) {
  const options = { apply: false, limit: PURGE_LIMITS.defaultLimit };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--apply') options.apply = true;
    else if (argument === '--limit') {
      const value = argv[index + 1];
      index += 1;
      if (!/^\d{1,5}$/.test(value ?? '') || Number(value) < 1 || Number(value) > PURGE_LIMITS.maxLimit) {
        return { error: `--limit must be a whole number from 1 to ${PURGE_LIMITS.maxLimit}.` };
      }
      options.limit = Number(value);
    } else if (argument === '--help' || argument === '-h') return { help: true };
    else return { error: 'Unknown argument.' };
  }
  return { options };
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.help) usage();
  if (parsed.error) usage(parsed.error);
  const { options } = parsed;

  const config = loadConfig();
  const logger = createLogger({ level: config.logLevel, appEnv: config.appEnv, isProduction: config.isProduction, destination: process.stderr });

  console.log(`mode: ${options.apply ? 'APPLY (expired enquiries are deleted)' : 'DRY RUN (nothing is deleted)'}`);

  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: config.databaseConnectTimeoutMs,
    autoIndex: false,
    autoCreate: false,
  });
  console.log(`database: ${mongoose.connection.name}`);

  const enquiries = createEnquiryRepository({ timeoutMs: config.databaseQueryTimeoutMs });
  const report = await runEnquiryPurge({ enquiries, clock: () => new Date(), apply: options.apply, limit: options.limit });

  console.log(`retention policy: ${report.policyVersion} (one year from submission)`);
  console.log(`eligible (retention expired): ${report.eligible}${report.limitReached ? ' (run limit reached — more may remain)' : ''}`);
  console.log(`deleted: ${report.deleted}`);
  logger.info({ event: 'enquiry_purge_completed', apply: report.apply, eligible: report.eligible, deleted: report.deleted }, 'enquiry retention purge completed');
}

main()
  .then(async () => {
    await mongoose.disconnect();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(`FAILED: ${safeErrorSummary(error)}`);
    try {
      await mongoose.disconnect();
    } catch {
      // The process is exiting either way.
    }
    process.exit(1);
  });
