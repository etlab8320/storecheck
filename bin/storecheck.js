#!/usr/bin/env node
import { readFile, stat, writeFile } from 'node:fs/promises';
import {
  auditProfile,
  generateFixPlan,
  mergeProfileOverlay,
  renderHtmlReport,
  renderMarkdownReport,
  scanProject,
} from '../src/index.js';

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
  const profile = await loadProfile(inputPath, options.profile);
  const result = auditProfile(profile);
  const body = renderReport(result, options.format);

  if (options.out) {
    await writeFile(options.out, body);
    console.log(`StoreCheck report written: ${options.out}`);
  } else {
    process.stdout.write(body);
  }

  return result.classification === 'submission_ready' && result.counts.blocker === 0 ? 0 : 1;
}

function parseOptions(args) {
  const options = { format: 'markdown', out: '', profile: '' };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--format') {
      options.format = readOptionValue(args, i, '--format');
      i += 1;
    } else if (arg === '--out') {
      options.out = readOptionValue(args, i, '--out');
      i += 1;
    } else if (arg === '--profile') {
      options.profile = readOptionValue(args, i, '--profile');
      i += 1;
    }
  }
  if (!['markdown', 'json', 'html', 'fix-plan'].includes(options.format)) {
    throw new Error(`Unsupported format: ${options.format}`);
  }
  return options;
}

function readOptionValue(args, index, optionName) {
  const value = args[index + 1];
  if (!value || value.startsWith('--')) {
    throw new Error(`Missing value for ${optionName}`);
  }
  return value;
}

async function loadProfile(inputPath, overlayPath = '') {
  const inputStat = await stat(inputPath);
  const baseProfile = inputStat.isDirectory()
    ? await scanProject(inputPath)
    : JSON.parse(await readFile(inputPath, 'utf8'));
  if (!overlayPath) return baseProfile;
  const overlay = JSON.parse(await readFile(overlayPath, 'utf8'));
  return mergeProfileOverlay(baseProfile, overlay);
}

function renderReport(result, format) {
  if (format === 'json') return `${JSON.stringify(result, null, 2)}\n`;
  if (format === 'html') return renderHtmlReport(result);
  if (format === 'fix-plan') return generateFixPlan(result);
  return renderMarkdownReport(result);
}

function printHelp() {
  console.log(`StoreCheck — App Store / Google Play pre-review readiness scorer\n\nUsage:\n  storecheck audit app-profile.json [--format markdown|json|html|fix-plan] [--out report.md]\n  storecheck audit ./android-project [--profile launch-profile.json] [--format markdown|json|html|fix-plan] [--out report.html]\n\nExit code:\n  0 when score is submission-ready and no blockers remain\n  1 when the app still needs a verification loop\n  2 for usage errors`);
}

main(process.argv.slice(2))
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 2;
  });
