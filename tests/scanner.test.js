import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

import { auditProfile, renderHtmlReport, scanProject } from '../src/index.js';

async function makeAndroidProject() {
  const dir = join(tmpdir(), `storecheck-android-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  await mkdir(join(dir, 'app/src/main'), { recursive: true });
  await writeFile(join(dir, 'settings.gradle.kts'), 'pluginManagement {}');
  await writeFile(join(dir, 'app/build.gradle.kts'), `
plugins { id("com.android.application") }
android {
  namespace = "com.maxsports.polarwarmup"
  defaultConfig {
    applicationId = "com.maxsports.polarwarmup"
    minSdk = 33
    targetSdk = 36
    versionName = "0.1.0"
  }
}
`);
  await writeFile(join(dir, 'app/src/main/AndroidManifest.xml'), `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
  <uses-permission android:name="android.permission.BLUETOOTH_SCAN" android:usesPermissionFlags="neverForLocation" />
  <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
  <uses-permission android:name="android.permission.INTERNET" />
  <application android:icon="@drawable/ic_launcher" android:label="MAX Warmup Collector" />
</manifest>
`);
  await writeFile(join(dir, 'README.md'), `# MAX Warmup Collector

Android Native Kotlin app for collecting Polar Verity Sense HR/PPI data, manual body temperature, and practical test records.
`);
  return dir;
}

test('scans Android projects into a StoreCheck profile with health and bluetooth signals', async () => {
  const dir = await makeAndroidProject();
  try {
    const profile = await scanProject(dir);

    assert.equal(profile.appName, 'MAX Warmup Collector');
    assert.deepEqual(profile.platforms, ['google']);
    assert.equal(profile.build.bundleId, 'com.maxsports.polarwarmup');
    assert.equal(profile.build.version, '0.1.0');
    assert.equal(profile.build.minSdk, '33');
    assert.equal(profile.build.icon, true);
    assert.equal(profile.permissions.bluetooth.used, true);
    assert.equal(profile.permissions.bluetooth.purpose, 'Polar BLE heart-rate sensor connection');
    assert.equal(profile.collectsSensitiveHealthData, true);
    assert.equal(profile.collectsPersonalData, true);
    assert.equal(profile.accountRequired, false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('scans Groovy Gradle files and resolves string resource app labels', async () => {
  const dir = join(tmpdir(), `storecheck-android-groovy-${Date.now()}-${Math.random().toString(16).slice(2)}`);
  await mkdir(join(dir, 'app/src/main/res/values'), { recursive: true });
  await writeFile(join(dir, 'app/build.gradle'), `
android {
  defaultConfig {
    applicationId "com.example.groovy"
    minSdk 24
    versionName "2.3.4"
  }
}
`);
  await writeFile(join(dir, 'app/src/main/AndroidManifest.xml'), '<manifest xmlns:android="http://schemas.android.com/apk/res/android"><application android:label="@string/app_name" android:icon="@drawable/ic_launcher" /></manifest>');
  await writeFile(join(dir, 'app/src/main/res/values/strings.xml'), '<resources><string name="app_name">Groovy Label App</string></resources>');
  await writeFile(join(dir, 'README.md'), 'Simple utility app.');

  try {
    const profile = await scanProject(dir);

    assert.equal(profile.appName, 'Groovy Label App');
    assert.equal(profile.build.bundleId, 'com.example.groovy');
    assert.equal(profile.build.version, '2.3.4');
    assert.equal(profile.build.minSdk, '24');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('audits scanned warmup-style Android apps with product-grade blocker findings', async () => {
  const dir = await makeAndroidProject();
  try {
    const result = auditProfile(await scanProject(dir));

    assert.equal(result.classification, 'blocked');
    assert.ok(result.findings.some((finding) => finding.id === 'health-data-privacy-required'));
    assert.ok(result.findings.some((finding) => finding.id === 'screenshots-required'));
    assert.ok(result.findings.some((finding) => finding.id === 'support-url-required'));
    assert.ok(result.score < 90);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('renders a standalone HTML report with escaped findings', () => {
  const result = auditProfile({
    appName: '<Warmup>',
    platforms: ['google'],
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
  });

  const html = renderHtmlReport(result);

  assert.match(html, /<!doctype html>/i);
  assert.match(html, /StoreCheck Score/);
  assert.match(html, /&lt;Warmup&gt;/);
  assert.doesNotMatch(html, /<Warmup>/);
});
