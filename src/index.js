import { CATEGORY_WEIGHTS, loadDefaultRules } from './rules.js';
import { generateFixPlan } from './fix-plan.js';
import { mergeProfileOverlay } from './profile.js';
import { renderHtmlReport } from './reporters.js';
import { scanProject } from './scanner.js';

export { CATEGORY_WEIGHTS, loadDefaultRules } from './rules.js';
export { generateFixPlan } from './fix-plan.js';
export { mergeProfileOverlay } from './profile.js';
export { renderHtmlReport } from './reporters.js';
export { scanProject } from './scanner.js';

export function auditProfile(profile, options = {}) {
  const rules = options.rules ?? loadDefaultRules();
  const findings = rules
    .filter((rule) => rule.evaluate(normalizeProfile(profile)))
    .map((rule) => ({
      id: rule.id,
      category: rule.category,
      severity: rule.severity,
      points: rule.points,
      message: rule.message,
      fix: rule.fix,
    }));

  const categoryScores = buildCategoryScores(findings);
  const score = Object.values(categoryScores).reduce((sum, category) => sum + category.score, 0);
  const counts = countFindings(findings, rules.length);
  const classification = counts.blocker > 0 ? 'blocked' : classifyScore(score);
  const nextActions = findings
    .slice()
    .sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || b.points - a.points)
    .slice(0, 5)
    .map((finding) => ({ id: finding.id, severity: finding.severity, fix: finding.fix }));

  return {
    appName: profile.appName ?? 'Unnamed App',
    score,
    maxScore: 100,
    classification,
    counts,
    categoryScores,
    findings,
    nextActions,
    summary: summarize(score, classification, counts),
  };
}

export function classifyScore(score) {
  if (score >= 90) return 'submission_ready';
  if (score >= 80) return 'reviewable_with_warnings';
  if (score >= 70) return 'needs_work';
  return 'high_risk';
}

export function compareAudits(before, after) {
  const beforeBlockers = before.findings.filter((finding) => finding.severity === 'blocker');
  const afterBlockerIds = new Set(after.findings.filter((finding) => finding.severity === 'blocker').map((finding) => finding.id));
  const resolvedBlockers = beforeBlockers.filter((finding) => !afterBlockerIds.has(finding.id)).length;
  return {
    beforeScore: before.score,
    afterScore: after.score,
    scoreDelta: after.score - before.score,
    resolvedBlockers,
    remainingBlockers: after.counts.blocker,
    regressed: after.score < before.score || after.counts.blocker > before.counts.blocker,
  };
}

export function renderMarkdownReport(result) {
  const lines = [];
  lines.push(`# StoreCheck Report — ${result.appName}`);
  lines.push('');
  lines.push(`StoreCheck Score: ${result.score} / ${result.maxScore}`);
  lines.push(`Classification: ${result.classification}`);
  lines.push('');
  lines.push(`BLOCKER: ${result.counts.blocker}`);
  lines.push(`WARNING: ${result.counts.warning}`);
  lines.push(`PASS estimate: ${result.counts.pass}`);
  lines.push('');
  lines.push('## Category Scores');
  for (const [category, value] of Object.entries(result.categoryScores)) {
    lines.push(`- ${category}: ${value.score} / ${value.max}`);
  }
  lines.push('');
  lines.push('## Findings');
  if (result.findings.length === 0) {
    lines.push('- No active findings. Submission-ready loop is clean.');
  } else {
    for (const finding of result.findings) {
      lines.push(`- [${finding.severity.toUpperCase()}] ${finding.id}: ${finding.message}`);
      lines.push(`  - Fix: ${finding.fix}`);
    }
  }
  lines.push('');
  lines.push('## Next Actions');
  for (const action of result.nextActions) {
    lines.push(`- ${action.id}: ${action.fix}`);
  }
  return `${lines.join('\n')}\n`;
}

function buildCategoryScores(findings) {
  const scores = {};
  for (const [category, max] of Object.entries(CATEGORY_WEIGHTS)) {
    const penalty = findings
      .filter((finding) => finding.category === category)
      .reduce((sum, finding) => sum + finding.points, 0);
    scores[category] = {
      score: Math.max(0, max - penalty),
      max,
      penalty: Math.min(max, penalty),
    };
  }
  return scores;
}

function countFindings(findings, totalRules) {
  const blocker = findings.filter((finding) => finding.severity === 'blocker').length;
  const warning = findings.filter((finding) => finding.severity === 'warning').length;
  return {
    blocker,
    warning,
    pass: Math.max(0, totalRules - findings.length),
  };
}

function normalizeProfile(profile) {
  return {
    permissions: {},
    metadata: {},
    build: {},
    commercialization: {},
    ...profile,
    permissions: profile.permissions ?? {},
    metadata: profile.metadata ?? {},
    build: profile.build ?? {},
    commercialization: profile.commercialization ?? {},
  };
}

function summarize(score, classification, counts) {
  if (classification === 'submission_ready') {
    return `${score}점: 90점 이상 제출 가능권입니다. blocker ${counts.blocker}개.`;
  }
  if (classification === 'reviewable_with_warnings') {
    return `${score}점: 제출은 가능하지만 경고 항목을 줄여야 합니다.`;
  }
  if (classification === 'needs_work') {
    return `${score}점: 반려 가능성이 있으니 blocker와 핵심 warning을 먼저 해결하세요.`;
  }
  return `${score}점: 반려 위험이 높습니다. 출시 전 검증 루프를 더 돌려야 합니다.`;
}

function severityRank(severity) {
  return severity === 'blocker' ? 2 : 1;
}
