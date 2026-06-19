import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';

import { auditProfile, generateFixPlan, mergeProfileOverlay, scanProject } from '../src/index.js';

const bin = new URL('../bin/storecheck.js', import.meta.url).pathname;

async function makeWarmupProject() {
  const dir = join(tmpdir(), `storecheck-warmup-loop-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  await mkdir(join(dir, 'app/src/main'), { recursive: true });
  await writeFile(join(dir, 'app/build.gradle.kts'), `
android { defaultConfig { applicationId = "com.maxsports.polarwarmup" minSdk = 33 versionName = "0.1.0" } }
`);
  await writeFile(join(dir, 'app/src/main/AndroidManifest.xml'), '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><uses-permission android:name="android.permission.BLUETOOTH_SCAN"/><uses-permission android:name="android.permission.BLUETOOTH_CONNECT"/><uses-permission android:name="android.permission.INTERNET"/><application android:label="MAX Warmup Collector" android:icon="@drawable/ic_launcher"/></manifest>');
  await writeFile(join(dir, 'README.md'), 'Android app for Polar Verity Sense HR/PPI, body temperature, and practical warmup records.');
  return dir;
}

const launchOverlay = {
  privacyPolicyUrl: 'https://maxsports.example/privacy/max-warmup-collector',
  metadata: {
    screenshots: 5,
    supportUrl: 'https://maxsports.example/support/max-warmup-collector',
    contentRating: '4+',
  },
  commercialization: {
    termsUrl: 'https://maxsports.example/terms/max-warmup-collector',
    supportEmail: 'support@maxsports.example',
    crashReporting: true,
    analyticsDisclosure: true,
  },
};

test('launch metadata overlay can move scanned warmup app to 100 points', async () => {
  const dir = await makeWarmupProject();
  try {
    const scanned = await scanProject(dir);
    const before = auditProfile(scanned);
    const merged = mergeProfileOverlay(scanned, launchOverlay);
    const after = auditProfile(merged);

    assert.equal(before.classification, 'blocked');
    assert.equal(merged.build.bundleId, 'com.maxsports.polarwarmup');
    assert.equal(merged.permissions.bluetooth.used, true);
    assert.equal(after.score, 100);
    assert.equal(after.classification, 'submission_ready');
    assert.equal(after.counts.blocker, 0);
    assert.equal(after.counts.warning, 0);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('profile overlay rejects prototype pollution keys', () => {
  assert.throws(
    () => mergeProfileOverlay({}, JSON.parse('{"__proto__":{"polluted":true}}')),
    /Unsafe profile key/,
  );
  assert.equal({}.polluted, undefined);
});

test('fix plan orders blockers and warnings into a 100-point loop', async () => {
  const dir = await makeWarmupProject();
  try {
    const result = auditProfile(await scanProject(dir));
    const plan = generateFixPlan(result);

    assert.match(plan, /100-point launch loop/i);
    assert.match(plan, /privacy-policy-required/);
    assert.match(plan, /health-data-privacy-required/);
    assert.match(plan, /screenshots-required/);
    assert.ok(plan.indexOf('privacy-policy-required') < plan.indexOf('support-url-required'));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI applies launch metadata overlay and writes a 100-point report', async () => {
  const dir = await makeWarmupProject();
  const overlayPath = join(dir, 'launch-profile.json');
  const reportPath = join(dir, 'launch-report.json');
  await writeFile(overlayPath, JSON.stringify(launchOverlay));

  try {
    const result = spawnSync(process.execPath, [bin, 'audit', dir, '--profile', overlayPath, '--format', 'json', '--out', reportPath], {
      encoding: 'utf8',
    });
    const report = JSON.parse(await readFile(reportPath, 'utf8'));

    assert.equal(result.status, 0);
    assert.equal(report.score, 100);
    assert.equal(report.classification, 'submission_ready');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI writes a fix plan for blocked audits', async () => {
  const dir = await makeWarmupProject();
  const planPath = join(dir, 'fix-plan.md');

  try {
    const result = spawnSync(process.execPath, [bin, 'audit', dir, '--format', 'fix-plan', '--out', planPath], {
      encoding: 'utf8',
    });
    const plan = await readFile(planPath, 'utf8');

    assert.equal(result.status, 1);
    assert.match(plan, /MAX Warmup Collector/);
    assert.match(plan, /100-point launch loop/i);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI rejects missing option values with a friendly usage error', async () => {
  const dir = await makeWarmupProject();
  try {
    const result = spawnSync(process.execPath, [bin, 'audit', dir, '--profile'], {
      encoding: 'utf8',
    });

    assert.equal(result.status, 2);
    assert.match(result.stderr, /Missing value for --profile/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
