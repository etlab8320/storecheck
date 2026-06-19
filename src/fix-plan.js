export function generateFixPlan(result) {
  const ordered = result.findings
    .slice()
    .sort((a, b) => severityRank(b.severity) - severityRank(a.severity) || b.points - a.points);

  const lines = [];
  lines.push(`# StoreCheck 100-point launch loop — ${result.appName}`);
  lines.push('');
  lines.push(`Current score: ${result.score} / ${result.maxScore}`);
  lines.push(`Classification: ${result.classification}`);
  lines.push(`Blockers: ${result.counts.blocker}`);
  lines.push(`Warnings: ${result.counts.warning}`);
  lines.push('');
  lines.push('## Goal');
  lines.push('Reach 100 / 100 with 0 blockers and 0 warnings before treating the app as store-submission ready.');
  lines.push('');
  lines.push('## 100-point launch loop');
  if (ordered.length === 0) {
    lines.push('- Already clean. Keep this report as release evidence.');
  } else {
    ordered.forEach((finding, index) => {
      lines.push(`${index + 1}. [${finding.severity.toUpperCase()}] ${finding.id}`);
      lines.push(`   - Problem: ${finding.message}`);
      lines.push(`   - Fix: ${finding.fix}`);
      lines.push(`   - Category: ${finding.category}, penalty: ${finding.points}`);
    });
  }
  lines.push('');
  lines.push('## Re-test command');
  lines.push('```bash');
  lines.push('storecheck audit <app-path-or-profile> --format html --out storecheck-report.html');
  lines.push('```');
  lines.push('');
  lines.push('## Release gate');
  lines.push('- Score must be 100 / 100.');
  lines.push('- BLOCKER must be 0.');
  lines.push('- WARNING must be 0.');
  return `${lines.join('\n')}\n`;
}

function severityRank(severity) {
  return severity === 'blocker' ? 2 : 1;
}
