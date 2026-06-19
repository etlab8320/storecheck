#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { auditProfile, renderMarkdownReport } from '../src/index.js';

async function main(argv) {
  const [command, inputPath, ...rest] = argv;
  if (!command || command === '--help' || command === '-h') {
    printHelp();
    return 0;
  }
  if (command !== 'audit') {
    console.error(`Unknown command: ${command}`);
    printHelp();
    return 2;
  }
  if (!inputPath) {
    console.error('Missing app profile path.');
    printHelp();
    return 2;
  }

  const options = parseOptions(rest);
  const raw = await readFile(inputPath, 'utf8');
  const profile = JSON.parse(raw);
  const result = auditProfile(profile);
  const body = options.format === 'json'
    ? `${JSON.stringify(result, null, 2)}\n`
    : renderMarkdownReport(result);

  if (options.out) {
    await writeFile(options.out, body);
    console.log(`StoreCheck report written: ${options.out}`);
  } else {
    process.stdout.write(body);
  }

  return result.classification === 'submission_ready' && result.counts.blocker === 0 ? 0 : 1;
}

function parseOptions(args) {
  const options = { format: 'markdown', out: '' };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--format') {
      options.format = args[i + 1] ?? 'markdown';
      i += 1;
    } else if (arg === '--out') {
      options.out = args[i + 1] ?? '';
      i += 1;
    }
  }
  if (!['markdown', 'json'].includes(options.format)) {
    throw new Error(`Unsupported format: ${options.format}`);
  }
  return options;
}

function printHelp() {
  console.log(`StoreCheck — App Store / Google Play pre-review readiness scorer\n\nUsage:\n  storecheck audit app-profile.json [--format markdown|json] [--out report.md]\n\nExit code:\n  0 when score is submission-ready and no blockers remain\n  1 when the app still needs a verification loop\n  2 for usage errors`);
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 2;
  });
