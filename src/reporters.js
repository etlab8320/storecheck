export function renderHtmlReport(result) {
  const findings = result.findings.length === 0
    ? '<p class="empty">No active findings. Submission-ready loop is clean.</p>'
    : `<ul>${result.findings.map(renderFinding).join('')}</ul>`;
  const actions = result.nextActions.length === 0
    ? '<p class="empty">No next actions.</p>'
    : `<ol>${result.nextActions.map((action) => `<li><strong>${escapeHtml(action.id)}</strong>: ${escapeHtml(action.fix)}</li>`).join('')}</ol>`;
  const categoryRows = Object.entries(result.categoryScores)
    .map(([name, value]) => `<tr><td>${escapeHtml(name)}</td><td>${value.score} / ${value.max}</td><td>${value.penalty}</td></tr>`)
    .join('');

  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>StoreCheck Report — ${escapeHtml(result.appName)}</title>
  <style>
    :root { color-scheme: dark; --bg:#090b10; --card:#121722; --line:#263044; --text:#ecf2ff; --muted:#94a3b8; --good:#38d996; --warn:#f7c948; --bad:#ff5d73; }
    body { margin:0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif; background: radial-gradient(circle at top left, #1d2b53, var(--bg) 42%); color:var(--text); }
    main { max-width: 1080px; margin: 0 auto; padding: 40px 20px; }
    .hero, .card { background: rgba(18,23,34,.92); border:1px solid var(--line); border-radius:24px; box-shadow: 0 24px 80px rgba(0,0,0,.35); }
    .hero { padding: 32px; display:grid; gap: 18px; grid-template-columns: 1fr auto; align-items:center; }
    h1 { margin:0; font-size: clamp(28px, 4vw, 48px); }
    .score { width: 180px; height: 180px; border-radius: 999px; display:grid; place-items:center; background: conic-gradient(var(--good) ${result.score}%, #30384a 0); }
    .score-inner { width: 138px; height: 138px; border-radius:999px; background: var(--card); display:grid; place-items:center; text-align:center; }
    .score strong { font-size: 40px; }
    .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:16px; margin-top:16px; }
    .card { padding:22px; }
    .muted { color:var(--muted); }
    .badge { display:inline-block; padding:6px 10px; border-radius:999px; border:1px solid var(--line); color:var(--muted); }
    .blocker { color: var(--bad); } .warning { color: var(--warn); }
    table { width:100%; border-collapse:collapse; } td, th { padding:10px; border-bottom:1px solid var(--line); text-align:left; }
    li { margin: 10px 0; } .empty { color: var(--muted); }
    @media (max-width: 720px) { .hero { grid-template-columns: 1fr; } .score { width:140px; height:140px; } .score-inner { width:108px; height:108px; } }
  </style>
</head>
<body>
  <main>
    <section class="hero">
      <div>
        <span class="badge">${escapeHtml(result.classification)}</span>
        <h1>${escapeHtml(result.appName)}</h1>
        <p class="muted">${escapeHtml(result.summary)}</p>
      </div>
      <div class="score" aria-label="StoreCheck Score ${result.score} out of ${result.maxScore}"><div class="score-inner"><div><strong>${result.score}</strong><br><span class="muted">/ ${result.maxScore}</span></div></div></div>
    </section>
    <section class="grid">
      <div class="card"><h2>Counts</h2><p><span class="blocker">BLOCKER ${result.counts.blocker}</span><br><span class="warning">WARNING ${result.counts.warning}</span><br>PASS ${result.counts.pass}</p></div>
      <div class="card"><h2>Next Actions</h2>${actions}</div>
    </section>
    <section class="card" style="margin-top:16px"><h2>Category Scores</h2><table><thead><tr><th>Category</th><th>Score</th><th>Penalty</th></tr></thead><tbody>${categoryRows}</tbody></table></section>
    <section class="card" style="margin-top:16px"><h2>Findings</h2>${findings}</section>
  </main>
</body>
</html>
`;
}

function renderFinding(finding) {
  return `<li><strong class="${escapeHtml(finding.severity)}">[${escapeHtml(finding.severity.toUpperCase())}] ${escapeHtml(finding.id)}</strong><br>${escapeHtml(finding.message)}<br><span class="muted">Fix: ${escapeHtml(finding.fix)}</span></li>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
