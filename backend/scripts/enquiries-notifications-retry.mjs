#!/usr/bin/env node
/**
 * Controlled enquiry-notification retry — Phase 4 Step 3.
 *
 *   npm run ops:enquiries:notifications:retry                       (dry run: report only)
 *   npm run ops:enquiries:notifications:retry -- --send [--limit N] [--include-uncertain] [--include-configuration]
 *
 * The Application retry command's discipline for the single enquiry
 * channel: PERMANENT failures and attempts at the limit are never
 * retried; UNCERTAIN outcomes only with --include-uncertain (the
 * provider may have accepted the message — a duplicate is possible);
 * CONFIGURATION failures only with --include-configuration, after the
 * fix. --send requires a configured provider, verified before the
 * database is contacted. Prints internal Enquiry ids, counts and fixed
 * codes only — never enquirer data.
 *
 * Exit codes: 0 completed, 1 refused or failed, 2 usage error.
 */
import mongoose from 'mongoose';
import { loadConfig } from '../src/config/env.js';
import { createLogger } from '../src/lib/logger.js';
import { safeErrorSummary } from '../src/lib/safeError.js';
import { createNotificationService, notificationServiceOptions } from '../src/integrations/notifications/notificationService.js';
import { createNotificationTransport } from '../src/integrations/notifications/transport.js';
import { staleAfterMs } from '../src/modules/applications/application.notifications.js';
import { createEnquiryRepository } from '../src/modules/enquiries/enquiry.repository.js';
import {
  ENQUIRY_RETRY_LIMITS,
  createEnquiryNotifier,
  runEnquiryNotificationRetry,
} from '../src/modules/enquiries/enquiry.notifications.js';

const USAGE = [
  'Usage:',
  '  node scripts/enquiries-notifications-retry.mjs [--send] [--limit N] [--include-uncertain] [--include-configuration]',
  '',
  '  (no --send)               dry run: report what is due; nothing is written or sent',
  '  --send                    attempt the due notifications (requires a configured provider)',
  `  --limit N                 Enquiries scanned in this run (1-${ENQUIRY_RETRY_LIMITS.maxLimit}, default ${ENQUIRY_RETRY_LIMITS.defaultLimit})`,
  '  --include-uncertain       also retry attempts whose outcome is unknown (may send a duplicate)',
  '  --include-configuration   also retry attempts that failed on configuration (after fixing it)',
].join('\n');

function usage(message) {
  if (message) console.error(`${message}\n`);
  console.error(USAGE);
  process.exit(2);
}

function parseArgs(argv) {
  const options = { send: false, limit: ENQUIRY_RETRY_LIMITS.defaultLimit, includeUncertain: false, includeConfiguration: false };
  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === '--send') options.send = true;
    else if (argument === '--include-uncertain') options.includeUncertain = true;
    else if (argument === '--include-configuration') options.includeConfiguration = true;
    else if (argument === '--limit') {
      const value = argv[index + 1];
      index += 1;
      if (!/^\d{1,4}$/.test(value ?? '') || Number(value) < 1 || Number(value) > ENQUIRY_RETRY_LIMITS.maxLimit) {
        return { error: `--limit must be a whole number from 1 to ${ENQUIRY_RETRY_LIMITS.maxLimit}.` };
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
  const transport = createNotificationTransport({ config, logger });
  const notifications = createNotificationService({
    transport,
    timeoutMs: config.notificationTimeoutMs,
    ...notificationServiceOptions(config.notifications),
  });

  console.log(`mode: ${options.send ? 'SEND' : 'DRY RUN (nothing is written or sent)'}`);
  console.log(`provider: ${transport === null ? 'none configured (TRANSACTIONAL_EMAIL_PROVIDER=none)' : notifications.providerName}`);

  if (options.send && transport === null) {
    console.error('\nREFUSED: --send requires a configured transactional email provider. Nothing was read, written or sent.');
    process.exit(1);
  }
  if (options.send) {
    const verified = await notifications.verify();
    if (!verified.ok) {
      const detail = verified.diagnostic ? ` ${JSON.stringify(verified.diagnostic)}` : '';
      console.error(`\nREFUSED: the provider could not be verified (${verified.reason}${detail}). Nothing was read, written or sent.`);
      process.exit(1);
    }
  }

  await mongoose.connect(config.mongodbUri, {
    serverSelectionTimeoutMS: config.databaseConnectTimeoutMs,
    autoIndex: false,
    autoCreate: false,
  });
  console.log(`database: ${mongoose.connection.name}`);

  const enquiries = createEnquiryRepository({ timeoutMs: config.databaseQueryTimeoutMs });
  const notifier = createEnquiryNotifier({ enquiries, notifications, clock: () => new Date(), logger });
  const policy = {
    maxAttempts: config.notifications.retry.maxAttempts,
    baseDelayMs: config.notifications.retry.baseDelayMs,
    staleMs: staleAfterMs({ notificationTimeoutMs: config.notificationTimeoutMs, databaseTimeoutMs: config.databaseQueryTimeoutMs }),
  };

  const summary = await enquiries.summarizeNotificationStates({ maxAttempts: policy.maxAttempts });
  console.log('\nnotification states (all Enquiries):');
  for (const [channel, { states, exhausted }] of Object.entries(summary)) {
    console.log(`  ${channel}:`);
    if (states.length === 0) console.log('    (none)');
    for (const { status, code, count } of states) console.log(`    ${String(count).padStart(6)}  ${status}${code ? ` / ${code}` : ''}`);
    console.log(`    ${String(exhausted).padStart(6)}  of these at the attempt limit (never retried)`);
  }

  const report = await runEnquiryNotificationRetry({
    enquiries,
    notifier,
    clock: () => new Date(),
    policy,
    send: options.send,
    limit: options.limit,
    includeUncertain: options.includeUncertain,
    includeConfiguration: options.includeConfiguration,
  });

  console.log(`\nscanned: ${report.scanned}${report.limitReached ? ' (limit reached)' : ''}; due: ${report.due}`);
  console.log(`results: ${JSON.stringify(report.results)}`);
  for (const item of report.items) console.log(`  ${item.enquiryId}  ${item.action}${item.outcomes ? `  ${JSON.stringify(item.outcomes)}` : ''}`);

  const failed = report.results.CLAIM_FAILED + report.results.NOT_LOADED + report.results.UNRECORDED;
  await mongoose.disconnect();
  process.exit(failed > 0 ? 1 : 0);
}

main().catch(async (error) => {
  console.error(`FAILED: ${safeErrorSummary(error)}`);
  try {
    await mongoose.disconnect();
  } catch {
    // The process is exiting either way.
  }
  process.exit(1);
});
