# Commercialization Loop

StoreCheck is built around a repeated verification loop, not a one-shot MVP.

```txt
Audit → Fix → Re-audit → Compare → Repeat
```

## 100점 Operating Standard

A release candidate should satisfy:

- score >= 90
- blockers = 0
- warning count trending down
- no regression against previous audit
- JSON report archived in CI
- Markdown/HTML report readable by non-developers

## CLI Loop

```bash
node ./bin/storecheck.js audit app-profile.json --format json --out before.json
# fix app/profile
node ./bin/storecheck.js audit app-profile.json --format json --out after.json
```

Programmatic API:

```js
import { auditProfile, compareAudits } from './src/index.js';

const before = auditProfile(beforeProfile);
const after = auditProfile(afterProfile);
console.log(compareAudits(before, after));
```

## Product Quality Loop for StoreCheck Itself

Every StoreCheck change should pass:

```bash
npm run check
```

And the project should be audited with `examples/storecheck-self-profile.json` before public release.
