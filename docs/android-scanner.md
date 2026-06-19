# Android Scanner

StoreCheck can audit an Android project directory directly.

```bash
node ./bin/storecheck.js audit ./android-project --format markdown
node ./bin/storecheck.js audit ./android-project --format html --out report.html
node ./bin/storecheck.js audit ./android-project --format json --out report.json
node ./bin/storecheck.js audit ./android-project --format fix-plan --out fix-plan.md
node ./bin/storecheck.js audit ./android-project --profile launch-profile.json --format html --out launch-ready.html
```

## Files Read

- `app/src/main/AndroidManifest.xml`
- `app/build.gradle.kts` or `app/build.gradle`
- root `README.md`

## Signals Extracted

- app label
- application ID / bundle ID
- version name
- min SDK
- launcher icon presence
- Android permissions
- Bluetooth/BLE sensor purpose from README context
- health data signals such as HR, PPI, Polar, body temperature, 심박, 체온
- support/privacy/terms URLs and support email when documented

## Warmup Collector Example

The MAX Warmup Collector is a good real-world test because it touches sensitive health-like data and BLE permissions.

Current audit command used in this repo:

```bash
node ./bin/storecheck.js audit /Users/etlab/projects/miho-ai/android-collector --format html --out reports/max-warmup-collector.html
```

Expected product insight:

- BLE permission purpose can be inferred from README/Polar context.
- Health data makes privacy policy mandatory.
- Missing screenshots/support/content rating/terms/support email/crash reporting/analytics disclosure remain launch-readiness issues.
