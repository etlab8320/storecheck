# MAX Warmup Collector Launch Pack

This launch pack documents the metadata needed to move the scanned Android app from a blocked audit to a 100-point StoreCheck release candidate.

## Audit Commands

```bash
# raw project scan
node ./bin/storecheck.js audit /Users/etlab/projects/miho-ai/android-collector --format markdown --out reports/max-warmup-collector.md

# launch-ready overlay scan
node ./bin/storecheck.js audit /Users/etlab/projects/miho-ai/android-collector \
  --profile examples/max-warmup-collector-launch-profile.json \
  --format html \
  --out reports/max-warmup-collector-100.html
```

## Required Store Assets

- Privacy policy URL covering HR/PPI/body temperature, collection purpose, retention, sharing, and deletion.
- Terms/support URL.
- Support email.
- At least 3–6 screenshots showing sensor connection, live warmup session, summary, and upload queue.
- Content rating prepared for health/fitness data collection.
- Crash reporting and analytics disclosure.

## Privacy Policy Draft Points

- The app collects student warmup session data: heart rate, PPI, manually entered body temperature, practical records, timestamps, and session metadata.
- Data is used for academy coaching, readiness review, and training-session analysis.
- Data is uploaded only to the configured MAX/PACA backend when network is available; failed uploads remain in the local pending queue.
- No advertising sale of health data.
- Students/guardians can request correction or deletion through the support contact.

## Terms Draft Points

- The app is a coaching support tool, not a medical diagnosis tool.
- Coaches must use professional judgment and stop training when a student shows abnormal symptoms.
- Sensor readings can be delayed or inaccurate depending on device fit, BLE connection, and environment.
- Academy policy governs data access and retention.

## Current Verified Result

With `examples/max-warmup-collector-launch-profile.json`, StoreCheck reports:

```txt
StoreCheck Score: 100 / 100
Classification: submission_ready
BLOCKER: 0
WARNING: 0
```
