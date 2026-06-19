# StoreCheck

App Store / Google Play 출시 전, 앱의 정책·권한·메타데이터·빌드·상용화 준비 상태를 **100점 기준**으로 검사하는 오픈소스 자체심사 도구입니다.

StoreCheck는 Apple/Google의 실제 심사를 복제한다고 주장하지 않습니다. 대신 공개 정책과 제출 체크리스트를 기반으로, 출시 전에 막힐 가능성이 큰 항목을 `BLOCKER`, `WARNING`, `PASS`로 나누고 수정 루프를 돌릴 수 있게 만듭니다.

## Quick Start

```bash
npm install
npm test
node ./bin/storecheck.js audit examples/risky-social-app.json --format markdown
node ./bin/storecheck.js audit examples/ready-productivity-app.json --format json --out report.json
node ./bin/storecheck.js audit ./my-android-app --format html --out report.html
node ./bin/storecheck.js audit ./my-android-app --format fix-plan --out fix-plan.md
node ./bin/storecheck.js audit ./my-android-app --profile launch-profile.json --format html --out launch-ready.html
```

CLI exit code:

- `0`: 90점 이상 + blocker 0개. 제출 가능권.
- `1`: 검증 루프 필요.
- `2`: 사용법/입력 오류.

## Scoring

| Category | Points |
|---|---:|
| Policy | 35 |
| Permissions | 20 |
| Metadata | 15 |
| Build | 15 |
| Commercialization | 15 |
| **Total** | **100** |

Score bands:

| Score | Classification |
|---:|---|
| 90–100 | `submission_ready` |
| 80–89 | `reviewable_with_warnings` |
| 70–79 | `needs_work` |
| 0–69 | `high_risk` |

## Example Profile

```json
{
  "appName": "ReadyApp",
  "platforms": ["apple", "google"],
  "collectsPersonalData": true,
  "privacyPolicyUrl": "https://example.com/privacy",
  "accountRequired": true,
  "accountDeletionUrl": "https://example.com/delete-account",
  "permissions": {
    "camera": { "used": true, "purpose": "Scan documents" }
  },
  "metadata": {
    "shortDescription": "Scan and organize documents safely",
    "longDescription": "A clear productivity app for scanning and organizing documents.",
    "screenshots": 5,
    "supportUrl": "https://example.com/support",
    "contentRating": "4+"
  },
  "build": {
    "bundleId": "com.example.readyapp",
    "version": "1.0.0",
    "icon": true,
    "minSdk": "23",
    "infoPlistPurposeStrings": {
      "camera": "Scan documents when the user taps scan."
    }
  },
  "commercialization": {
    "termsUrl": "https://example.com/terms",
    "supportEmail": "support@example.com",
    "crashReporting": true,
    "analyticsDisclosure": true
  }
}
```

## Commercial Readiness Loop

```txt
profile 입력
→ storecheck audit
→ blocker/warning 수정
→ 다시 audit
→ 90점 이상 + blocker 0개
→ 제출 가능권
```

## Project Status

This repository is the first commercial-grade core:

- ✅ rule engine
- ✅ 100-point scoring model
- ✅ Apple/Google policy-oriented findings
- ✅ CLI
- ✅ Markdown/JSON reports
- ✅ standalone HTML report
- ✅ Android project scanner (`AndroidManifest.xml`, Gradle, README)
- ✅ health-data and Bluetooth permission readiness checks
- ✅ launch metadata overlay via `--profile`
- ✅ fix-plan report for the 100-point loop
- ✅ MAX Warmup Collector launch pack and 100-point report
- ✅ before/after comparison API
- ✅ Node test suite
- ✅ GitHub Actions CI

Next loop:

- project file scanner: `app.json`, `package.json`, `Info.plist`
- richer Android scanner for Play Console Data Safety export
- GitHub Action wrapper
- AI-assisted review notes generator

## License

MIT
