import test from 'node:test';
import assert from 'node:assert/strict';

import {
  auditProfile,
  classifyScore,
  compareAudits,
  loadDefaultRules,
} from '../src/index.js';

const riskyProfile = {
  appName: 'RiskyCam',
  platforms: ['apple', 'google'],
  category: 'social',
  targetAge: 13,
  collectsPersonalData: true,
  privacyPolicyUrl: '',
  accountRequired: true,
  accountDeletionUrl: '',
  usesIap: false,
  externalPayments: true,
  hasAds: true,
  adDisclosure: false,
  hasUgc: true,
  ugcModeration: false,
  permissions: {
    camera: { used: true, purpose: '' },
    microphone: { used: true, purpose: 'Record short clips' },
    location: { used: true, purpose: '' },
  },
  metadata: {
    shortDescription: 'Best app ever guaranteed to make you famous',
    longDescription: '',
    screenshots: 1,
    supportUrl: '',
    contentRating: '',
  },
  build: {
    bundleId: '',
    version: '1.0.0',
    icon: false,
    minSdk: '',
    infoPlistPurposeStrings: {},
  },
  commercialization: {
    termsUrl: '',
    supportEmail: '',
    crashReporting: false,
    analyticsDisclosure: false,
  },
};

const healthyProfile = {
  appName: 'ReadyApp',
  platforms: ['apple', 'google'],
  category: 'productivity',
  targetAge: 17,
  collectsPersonalData: true,
  privacyPolicyUrl: 'https://example.com/privacy',
  accountRequired: true,
  accountDeletionUrl: 'https://example.com/delete-account',
  usesIap: true,
  externalPayments: false,
  hasAds: true,
  adDisclosure: true,
  hasUgc: true,
  ugcModeration: true,
  permissions: {
    camera: { used: true, purpose: 'Scan documents for upload' },
    microphone: { used: false, purpose: '' },
    location: { used: false, purpose: '' },
  },
  metadata: {
    shortDescription: 'Scan and organize documents safely',
    longDescription: 'A clear productivity app for scanning and organizing personal documents with user consent.',
    screenshots: 5,
    supportUrl: 'https://example.com/support',
    contentRating: '4+',
  },
  build: {
    bundleId: 'com.example.readyapp',
    version: '1.2.3',
    icon: true,
    minSdk: '23',
    infoPlistPurposeStrings: {
      camera: 'Scan documents when the user taps scan.',
    },
  },
  commercialization: {
    termsUrl: 'https://example.com/terms',
    supportEmail: 'support@example.com',
    crashReporting: true,
    analyticsDisclosure: true,
  },
};

test('loads a commercial-grade default rule catalog', () => {
  const rules = loadDefaultRules();
  assert.ok(rules.length >= 20);
  assert.ok(rules.some((rule) => rule.id === 'privacy-policy-required'));
  assert.ok(rules.some((rule) => rule.category === 'commercialization'));
});

test('audits risky apps with blockers, category scores, and next actions', () => {
  const result = auditProfile(riskyProfile);

  assert.equal(result.maxScore, 100);
  assert.ok(result.score < 70);
  assert.equal(result.classification, 'blocked');
  assert.ok(result.counts.blocker >= 5);
  assert.ok(result.findings.some((finding) => finding.id === 'privacy-policy-required'));
  assert.ok(result.findings.some((finding) => finding.id === 'ugc-moderation-required'));
  assert.ok(result.nextActions.length <= 5);
  assert.equal(result.categoryScores.policy.max, 35);
  assert.equal(result.categoryScores.permissions.max, 20);
});

test('audits ready apps near the 100-point submission threshold', () => {
  const result = auditProfile(healthyProfile);

  assert.ok(result.score >= 90);
  assert.equal(result.classification, 'submission_ready');
  assert.equal(result.counts.blocker, 0);
  assert.ok(result.summary.includes('90'));
});

test('classifies score bands for the commercial readiness loop', () => {
  assert.equal(classifyScore(100), 'submission_ready');
  assert.equal(classifyScore(90), 'submission_ready');
  assert.equal(classifyScore(89), 'reviewable_with_warnings');
  assert.equal(classifyScore(80), 'reviewable_with_warnings');
  assert.equal(classifyScore(79), 'needs_work');
  assert.equal(classifyScore(70), 'needs_work');
  assert.equal(classifyScore(69), 'high_risk');
});

test('compares before and after audits for the verification loop', () => {
  const before = auditProfile(riskyProfile);
  const after = auditProfile(healthyProfile);
  const diff = compareAudits(before, after);

  assert.ok(diff.scoreDelta > 20);
  assert.ok(diff.resolvedBlockers >= 5);
  assert.equal(diff.regressed, false);
});

test('uses the provided custom rule catalog for pass estimates', () => {
  const customRules = [
    {
      id: 'custom-warning',
      category: 'metadata',
      severity: 'warning',
      points: 1,
      message: 'Custom warning',
      fix: 'Fix custom warning',
      evaluate: () => true,
    },
    {
      id: 'custom-pass',
      category: 'metadata',
      severity: 'warning',
      points: 1,
      message: 'Custom pass',
      fix: 'No action',
      evaluate: () => false,
    },
  ];

  const result = auditProfile(healthyProfile, { rules: customRules });

  assert.equal(result.counts.warning, 1);
  assert.equal(result.counts.pass, 1);
});

test('does not classify a high-score result with blockers as submission ready', () => {
  const blockerOnlyRules = [
    {
      id: 'single-blocker',
      category: 'commercialization',
      severity: 'blocker',
      points: 1,
      message: 'Single blocker',
      fix: 'Resolve the blocker',
      evaluate: () => true,
    },
  ];

  const result = auditProfile(healthyProfile, { rules: blockerOnlyRules });

  assert.equal(result.score, 99);
  assert.equal(result.counts.blocker, 1);
  assert.equal(result.classification, 'blocked');
});
