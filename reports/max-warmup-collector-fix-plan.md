# StoreCheck 100-point launch loop — MAX Warmup Collector

Current score: 60 / 100
Classification: blocked
Blockers: 3
Warnings: 6

## Goal
Reach 100 / 100 with 0 blockers and 0 warnings before treating the app as store-submission ready.

## 100-point launch loop
1. [BLOCKER] privacy-policy-required
   - Problem: 개인정보를 수집하는 앱은 개인정보처리방침 URL이 필요합니다.
   - Fix: 스토어 등록 정보와 앱 내부에 https 개인정보처리방침 링크를 추가하세요.
   - Category: policy, penalty: 9
2. [BLOCKER] health-data-privacy-required
   - Problem: 심박/체온 등 민감 건강 데이터를 다루는 앱은 강화된 개인정보 고지가 필요합니다.
   - Fix: 건강 데이터 수집 목적, 보관 기간, 공유 여부, 삭제 경로를 개인정보처리방침에 명시하세요.
   - Category: policy, penalty: 8
3. [BLOCKER] screenshots-required
   - Problem: 스크린샷 수가 제출 기준에 부족합니다.
   - Fix: 주요 화면 3장 이상을 준비하고 실제 앱 화면과 일치시키세요.
   - Category: metadata, penalty: 4
4. [WARNING] crash-reporting-required
   - Problem: 크래시 리포팅 준비가 표시되지 않았습니다.
   - Fix: Sentry, Firebase Crashlytics 등 운영 장애 감지 수단을 연결하세요.
   - Category: commercialization, penalty: 4
5. [WARNING] support-url-required
   - Problem: 고객지원 URL이 없습니다.
   - Fix: 문의/도움말/지원 정책을 담은 공개 URL을 추가하세요.
   - Category: metadata, penalty: 3
6. [WARNING] content-rating-required
   - Problem: 콘텐츠 등급 정보가 없습니다.
   - Fix: 앱 콘텐츠와 타겟 연령에 맞는 등급 설문을 준비하세요.
   - Category: metadata, penalty: 3
7. [WARNING] terms-url-required
   - Problem: 서비스 약관 URL이 없습니다.
   - Fix: 결제, 계정, 콘텐츠, 제한사항을 담은 약관을 추가하세요.
   - Category: commercialization, penalty: 3
8. [WARNING] support-email-required
   - Problem: 고객지원 이메일이 없습니다.
   - Fix: 심사자와 사용자가 연락할 수 있는 지원 이메일을 제공하세요.
   - Category: commercialization, penalty: 3
9. [WARNING] analytics-disclosure-required
   - Problem: 분석 도구 사용/미사용 및 데이터 고지가 불명확합니다.
   - Fix: 분석 SDK 사용 여부와 수집 데이터를 개인정보처리방침에 반영하세요.
   - Category: commercialization, penalty: 3

## Re-test command
```bash
storecheck audit <app-path-or-profile> --format html --out storecheck-report.html
```

## Release gate
- Score must be 100 / 100.
- BLOCKER must be 0.
- WARNING must be 0.
