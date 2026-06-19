# Rule Authoring

Rules live in `src/rules.js` for v0.1. The next loop can externalize them to YAML/JSON after the schema settles.

A rule has:

```js
{
  id: 'privacy-policy-required',
  category: 'policy',
  severity: 'blocker',
  points: 9,
  message: '...',
  fix: '...',
  evaluate(profile) { return true; }
}
```

## Authoring Rules

1. Use one clear rejection/readiness concern per rule.
2. Prefer public App Store / Google Play policy language.
3. Do not claim guaranteed approval or rejection.
4. Make `fix` actionable.
5. Assign points within the category budget.
6. Add tests for new rules.

## Severity Guide

Use `blocker` when the issue can commonly stop submission:

- missing privacy policy while collecting personal data
- missing account deletion for account apps
- missing UGC moderation
- sensitive permission with no purpose
- missing bundle ID/icon/screenshots

Use `warning` when it weakens review readiness:

- incomplete support URL
- weak metadata
- missing crash reporting
- analytics disclosure unclear
