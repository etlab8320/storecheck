import { readFile, stat } from 'node:fs/promises';
import { join, basename } from 'node:path';

export async function scanProject(projectPath) {
  const info = await stat(projectPath);
  if (!info.isDirectory()) {
    throw new Error('scanProject expects a project directory');
  }

  const [manifest, gradle, readme, stringsXml] = await Promise.all([
    readFirstExisting([
      join(projectPath, 'app/src/main/AndroidManifest.xml'),
      join(projectPath, 'AndroidManifest.xml'),
    ]),
    readFirstExisting([
      join(projectPath, 'app/build.gradle.kts'),
      join(projectPath, 'app/build.gradle'),
      join(projectPath, 'build.gradle.kts'),
      join(projectPath, 'build.gradle'),
    ]),
    readFirstExisting([
      join(projectPath, 'README.md'),
      join(projectPath, 'readme.md'),
    ]),
    readFirstExisting([
      join(projectPath, 'app/src/main/res/values/strings.xml'),
      join(projectPath, 'src/main/res/values/strings.xml'),
    ]),
  ]);

  if (!manifest && !gradle) {
    throw new Error('No supported Android project files found');
  }

  const appName = resolveAndroidLabel(extractApplicationLabel(manifest), stringsXml) ?? titleFromReadme(readme) ?? basename(projectPath);
  const permissions = extractAndroidPermissions(manifest, readme);
  const healthSignals = /heart|hr\b|ppi|polar|temperature|body temperature|심박|체온/i.test(`${readme}\n${manifest}\n${gradle}`);

  return {
    appName,
    platforms: ['google'],
    category: healthSignals ? 'health-and-fitness' : 'unknown',
    targetAge: 17,
    collectsPersonalData: healthSignals || /INTERNET|login|student|학생/i.test(`${manifest}\n${readme}`),
    collectsSensitiveHealthData: healthSignals,
    privacyPolicyUrl: extractUrl(readme, /privacy|개인정보/i) ?? '',
    accountRequired: /login|account|sign in|sign up|로그인|계정|회원가입/i.test(readme),
    accountDeletionUrl: extractUrl(readme, /delete|탈퇴|삭제/i) ?? '',
    usesIap: false,
    externalPayments: false,
    hasAds: false,
    adDisclosure: false,
    hasUgc: false,
    ugcModeration: false,
    permissions,
    metadata: {
      shortDescription: firstSentence(readme),
      longDescription: readme.trim(),
      screenshots: 0,
      supportUrl: extractUrl(readme, /support|help|문의|지원/i) ?? '',
      contentRating: '',
    },
    build: {
      bundleId: extractGradleValue(gradle, 'applicationId') ?? extractManifestPackage(manifest) ?? '',
      version: extractGradleValue(gradle, 'versionName') ?? '',
      icon: /android:icon=/i.test(manifest),
      minSdk: extractGradleNumber(gradle, 'minSdk') ?? '',
      infoPlistPurposeStrings: {},
    },
    commercialization: {
      termsUrl: extractUrl(readme, /terms|약관/i) ?? '',
      supportEmail: extractEmail(readme) ?? '',
      crashReporting: /crashlytics|sentry|crash reporting|크래시/i.test(readme),
      analyticsDisclosure: /analytics|분석|firebase/i.test(readme),
    },
    scan: {
      type: 'android',
      projectPath,
    },
  };
}

async function readFirstExisting(paths) {
  for (const path of paths) {
    try {
      return await readFile(path, 'utf8');
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return '';
}

function extractApplicationLabel(manifest) {
  return match(manifest, /android:label\s*=\s*"([^"]+)"/);
}

function extractManifestPackage(manifest) {
  return match(manifest, /package\s*=\s*"([^"]+)"/);
}

function extractGradleValue(gradle, key) {
  return match(gradle, new RegExp(`${key}\\s*(?:=\\s*)?"([^"]+)"`));
}

function extractGradleNumber(gradle, key) {
  return match(gradle, new RegExp(`${key}\\s*(?:=\\s*)?([0-9]+)`));
}

function resolveAndroidLabel(label, stringsXml) {
  if (!label) return null;
  const stringName = match(label, /^@string\/(.+)$/);
  if (!stringName) return label;
  return match(stringsXml, new RegExp(`<string\\s+name=["']${escapeRegExp(stringName)}["'][^>]*>([^<]+)</string>`)) ?? label;
}

function extractAndroidPermissions(manifest, readme) {
  const permissions = {};
  const bluetoothUsed = /BLUETOOTH_SCAN|BLUETOOTH_CONNECT/i.test(manifest);
  if (bluetoothUsed) {
    permissions.bluetooth = {
      used: true,
      purpose: /polar|heart|hr|ppi|심박/i.test(readme) ? 'Polar BLE heart-rate sensor connection' : '',
    };
  }
  if (/ACCESS_FINE_LOCATION|ACCESS_COARSE_LOCATION/i.test(manifest)) {
    permissions.location = {
      used: true,
      purpose: /location|위치/i.test(readme) ? 'Location-based app feature' : '',
    };
  }
  if (/CAMERA/i.test(manifest)) {
    permissions.camera = {
      used: true,
      purpose: /camera|카메라|scan|촬영/i.test(readme) ? 'Camera feature described in README' : '',
    };
  }
  if (/RECORD_AUDIO/i.test(manifest)) {
    permissions.microphone = {
      used: true,
      purpose: /audio|voice|microphone|음성|마이크/i.test(readme) ? 'Audio feature described in README' : '',
    };
  }
  return permissions;
}

function titleFromReadme(readme) {
  return match(readme, /^#\s+(.+)$/m);
}

function firstSentence(text) {
  const cleaned = text.replace(/^#.*$/gm, '').trim();
  if (!cleaned) return '';
  return cleaned.split(/\n\n|\.\s/)[0].replace(/\s+/g, ' ').trim().slice(0, 160);
}

function extractUrl(text, nearbyPattern) {
  const lines = text.split(/\r?\n/);
  const preferred = lines.find((line) => nearbyPattern.test(line) && /https?:\/\//i.test(line));
  return match(preferred ?? '', /(https?:\/\/[^\s)]+)/i) ?? '';
}

function extractEmail(text) {
  return match(text, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function match(text, pattern) {
  const result = text.match(pattern);
  return result?.[1] ?? result?.[0] ?? null;
}
