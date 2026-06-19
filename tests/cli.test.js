import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const bin = new URL('../bin/storecheck.js', import.meta.url).pathname;

test('CLI audits a JSON app profile and prints markdown score report', async () => {
  const dir = join(tmpdir(), `storecheck-cli-${Date.now()}`);
  await mkdir(dir, { recursive: true });
  const input = join(dir, 'app-profile.json');
  await writeFile(input, JSON.stringify({
    appName: 'CliRisk',
    platforms: ['apple', 'google'],
    collectsPersonalData: true,
    privacyPolicyUrl: '',
    accountRequired: false,
    externalPayments: false,
    hasAds: false,
    hasUgc: false,
    permissions: {},
    metadata: { screenshots: 0 },
    build: {},
    commercialization: {},
  }));

  const result = spawnSync(process.execPath, [bin, 'audit', input, '--format', 'markdown'], {
    encoding: 'utf8',
  });

  await rm(dir, { recursive: true, force: true });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /StoreCheck Score:/);
  assert.match(result.stdout, /privacy-policy-required/);
});

test('CLI can write JSON report to disk', async () => {
  const dir = join(tmpdir(), `storecheck-cli-json-${Date.now()}`);
  await mkdir(dir, { recursive: true });
  const input = join(dir, 'app-profile.json');
  const output = join(dir, 'report.json');
  await writeFile(input, JSON.stringify({
    appName: 'CliReady',
    platforms: ['apple'],
    collectsPersonalData: false,
    accountRequired: false,
    externalPayments: false,
    hasAds: false,
    hasUgc: false,
    permissions: {},
    metadata: {
      shortDescription: 'Useful app',
      longDescription: 'Useful app description for reviewers.',
      screenshots: 4,
      supportUrl: 'https://example.com/support',
      contentRating: '4+',
    },
    build: {
      bundleId: 'com.example.cliready',
      version: '1.0.0',
      icon: true,
    },
    commercialization: {
      termsUrl: 'https://example.com/terms',
      supportEmail: 'support@example.com',
      crashReporting: true,
      analyticsDisclosure: true,
    },
  }));

  const result = spawnSync(process.execPath, [bin, 'audit', input, '--format', 'json', '--out', output], {
    encoding: 'utf8',
  });
  const report = JSON.parse(await readFile(output, 'utf8'));

  await rm(dir, { recursive: true, force: true });
  assert.equal(result.status, 0);
  assert.equal(report.appName, 'CliReady');
  assert.ok(report.score >= 90);
});

test('CLI audits an Android project directory and writes HTML', async () => {
  const dir = join(tmpdir(), `storecheck-cli-android-${Date.now()}`);
  await mkdir(join(dir, 'app/src/main'), { recursive: true });
  await writeFile(join(dir, 'app/build.gradle.kts'), 'android { defaultConfig { applicationId = "com.maxsports.polarwarmup" minSdk = 33 versionName = "0.1.0" } }');
  await writeFile(join(dir, 'app/src/main/AndroidManifest.xml'), '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><uses-permission android:name="android.permission.BLUETOOTH_SCAN"/><uses-permission android:name="android.permission.INTERNET"/><application android:label="MAX Warmup Collector" android:icon="@drawable/ic_launcher"/></manifest>');
  await writeFile(join(dir, 'README.md'), 'Polar HR and body temperature warmup collector');
  const output = join(dir, 'report.html');

  const result = spawnSync(process.execPath, [bin, 'audit', dir, '--format', 'html', '--out', output], {
    encoding: 'utf8',
  });
  const html = await readFile(output, 'utf8');

  await rm(dir, { recursive: true, force: true });
  assert.equal(result.status, 1);
  assert.match(html, /MAX Warmup Collector/);
  assert.match(html, /StoreCheck Score/);
});
