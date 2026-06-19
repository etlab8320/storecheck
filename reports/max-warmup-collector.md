# StoreCheck Report — MAX Warmup Collector

StoreCheck Score: 60 / 100
Classification: blocked

BLOCKER: 3
WARNING: 6
PASS estimate: 19

## Category Scores
- policy: 18 / 35
- permissions: 20 / 20
- metadata: 5 / 15
- build: 15 / 15
- commercialization: 2 / 15

## Findings
- [BLOCKER] privacy-policy-required: 개인정보를 수집하는 앱은 개인정보처리방침 URL이 필요합니다.
  - Fix: 스토어 등록 정보와 앱 내부에 https 개인정보처리방침 링크를 추가하세요.
- [BLOCKER] health-data-privacy-required: 심박/체온 등 민감 건강 데이터를 다루는 앱은 강화된 개인정보 고지가 필요합니다.
  - Fix: 건강 데이터 수집 목적, 보관 기간, 공유 여부, 삭제 경로를 개인정보처리방침에 명시하세요.
- [BLOCKER] screenshots-required: 스크린샷 수가 제출 기준에 부족합니다.
  - Fix: 주요 화면 3장 이상을 준비하고 실제 앱 화면과 일치시키세요.
- [WARNING] support-url-required: 고객지원 URL이 없습니다.
  - Fix: 문의/도움말/지원 정책을 담은 공개 URL을 추가하세요.
- [WARNING] content-rating-required: 콘텐츠 등급 정보가 없습니다.
  - Fix: 앱 콘텐츠와 타겟 연령에 맞는 등급 설문을 준비하세요.
- [WARNING] terms-url-required: 서비스 약관 URL이 없습니다.
  - Fix: 결제, 계정, 콘텐츠, 제한사항을 담은 약관을 추가하세요.
- [WARNING] support-email-required: 고객지원 이메일이 없습니다.
  - Fix: 심사자와 사용자가 연락할 수 있는 지원 이메일을 제공하세요.
- [WARNING] crash-reporting-required: 크래시 리포팅 준비가 표시되지 않았습니다.
  - Fix: Sentry, Firebase Crashlytics 등 운영 장애 감지 수단을 연결하세요.
- [WARNING] analytics-disclosure-required: 분석 도구 사용/미사용 및 데이터 고지가 불명확합니다.
  - Fix: 분석 SDK 사용 여부와 수집 데이터를 개인정보처리방침에 반영하세요.

## Next Actions
- privacy-policy-required: 스토어 등록 정보와 앱 내부에 https 개인정보처리방침 링크를 추가하세요.
- health-data-privacy-required: 건강 데이터 수집 목적, 보관 기간, 공유 여부, 삭제 경로를 개인정보처리방침에 명시하세요.
- screenshots-required: 주요 화면 3장 이상을 준비하고 실제 앱 화면과 일치시키세요.
- crash-reporting-required: Sentry, Firebase Crashlytics 등 운영 장애 감지 수단을 연결하세요.
- support-url-required: 문의/도움말/지원 정책을 담은 공개 URL을 추가하세요.
