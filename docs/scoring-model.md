# StoreCheck Scoring Model

StoreCheck scores from 0 to 100. Each active finding subtracts points from its category. Category scores cannot go below zero.

## Categories

| Category | Max | Intent |
|---|---:|---|
| policy | 35 | Apple/Google policy rejection risk |
| permissions | 20 | sensitive permission explanation quality |
| metadata | 15 | store listing completeness |
| build | 15 | technical submission readiness |
| commercialization | 15 | support, terms, operations, monetization readiness |

## Severity

| Severity | Meaning |
|---|---|
| blocker | likely to block submission or create high review risk |
| warning | may not block alone, but weakens review readiness |

## Bands

| Score | Label | Meaning |
|---:|---|---|
| 90–100 | submission_ready | submit-ready zone if blocker count is 0 |
| 80–89 | reviewable_with_warnings | could submit, but warnings should be reduced |
| 70–79 | needs_work | material rejection risk remains |
| 0–69 | high_risk | loop again before submission |

## Current Rule Catalog v1

The v1 catalog includes 28 checks across:

- privacy policy
- account deletion
- external payment risk
- UGC moderation
- ads disclosure
- children-targeting review
- overclaiming description
- sensitive health data privacy
- camera/microphone/location/bluetooth purpose
- iOS permission purpose strings
- store descriptions
- screenshots
- support URL
- content rating
- bundle ID
- app version
- icon
- Android min SDK
- terms URL
- support email
- crash reporting
- analytics disclosure

## Loop Metric

Before/after audit comparison tracks:

- score delta
- resolved blockers
- remaining blockers
- regression flag
