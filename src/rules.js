export const CATEGORY_WEIGHTS = Object.freeze({
  policy: 35,
  permissions: 20,
  metadata: 15,
  build: 15,
  commercialization: 15,
});

const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
const hasUrl = (value) => hasText(value) && /^https?:\/\//i.test(value.trim());
const permissionUsed = (profile, key) => Boolean(profile.permissions?.[key]?.used);
const permissionPurpose = (profile, key) => hasText(profile.permissions?.[key]?.purpose);
const plistPurpose = (profile, key) => hasText(profile.build?.infoPlistPurposeStrings?.[key]);

export function loadDefaultRules() {
  return [
    rule('privacy-policy-required', 'policy', 'blocker', 9, '개인정보를 수집하는 앱은 개인정보처리방침 URL이 필요합니다.', '스토어 등록 정보와 앱 내부에 https 개인정보처리방침 링크를 추가하세요.', (p) => p.collectsPersonalData && !hasUrl(p.privacyPolicyUrl)),
    rule('account-deletion-required', 'policy', 'blocker', 7, '계정 기반 앱은 계정 삭제 경로가 필요합니다.', '계정 삭제 URL 또는 앱 내 삭제 플로우를 명확히 제공하세요.', (p) => p.accountRequired && !hasUrl(p.accountDeletionUrl)),
    rule('external-payment-risk', 'policy', 'blocker', 7, '디지털 상품의 외부결제 유도는 심사 리스크가 큽니다.', 'Apple/Google 인앱결제 정책을 확인하고 외부결제 문구를 제거하거나 허용 국가/카테고리 근거를 명시하세요.', (p) => p.externalPayments && !p.usesIap),
    rule('ugc-moderation-required', 'policy', 'blocker', 7, '사용자 생성 콘텐츠 앱은 신고/차단/모더레이션 장치가 필요합니다.', '신고, 차단, 콘텐츠 삭제, 운영자 대응 정책을 앱과 심사노트에 추가하세요.', (p) => p.hasUgc && !p.ugcModeration),
    rule('ads-disclosure-required', 'policy', 'warning', 3, '광고가 있으면 광고 포함 여부와 데이터 사용을 설명해야 합니다.', '광고 SDK, 맞춤형 광고, 추적 여부를 개인정보 섹션에 명시하세요.', (p) => p.hasAds && !p.adDisclosure),
    rule('children-targeting-review', 'policy', 'warning', 2, '아동/청소년 대상 앱은 연령, 광고, 데이터 정책 검토가 필요합니다.', '타겟 연령과 콘텐츠 등급, 광고 제한, 보호자 동의 필요성을 확인하세요.', (p) => Number(p.targetAge) > 0 && Number(p.targetAge) < 14),
    rule('overclaiming-description', 'policy', 'warning', 2, '앱 설명에 보장/최고/과장 표현이 포함되어 있습니다.', '효과를 보장하는 문구를 줄이고 검증 가능한 기능 중심으로 바꾸세요.', (p) => /guaranteed|best app ever|100%|무조건|보장|최고/i.test(`${p.metadata?.shortDescription ?? ''} ${p.metadata?.longDescription ?? ''}`)),
    rule('health-data-privacy-required', 'policy', 'blocker', 8, '심박/체온 등 민감 건강 데이터를 다루는 앱은 강화된 개인정보 고지가 필요합니다.', '건강 데이터 수집 목적, 보관 기간, 공유 여부, 삭제 경로를 개인정보처리방침에 명시하세요.', (p) => p.collectsSensitiveHealthData && !hasUrl(p.privacyPolicyUrl)),

    rule('camera-purpose-required', 'permissions', 'blocker', 5, '카메라 권한 사용 목적이 부족합니다.', '카메라가 필요한 사용자 행동과 기능을 한 문장으로 설명하세요.', (p) => permissionUsed(p, 'camera') && !permissionPurpose(p, 'camera')),
    rule('microphone-purpose-required', 'permissions', 'blocker', 4, '마이크 권한 사용 목적이 부족합니다.', '녹음/통화/음성인식 등 실제 기능 목적을 설명하세요.', (p) => permissionUsed(p, 'microphone') && !permissionPurpose(p, 'microphone')),
    rule('location-purpose-required', 'permissions', 'blocker', 5, '위치 권한 사용 목적이 부족합니다.', '위치 권한이 필요한 기능과 사용 시점을 명확히 쓰세요.', (p) => permissionUsed(p, 'location') && !permissionPurpose(p, 'location')),
    rule('bluetooth-purpose-required', 'permissions', 'blocker', 4, '블루투스 권한 사용 목적이 부족합니다.', 'BLE 센서 연결, 주변기기 탐색 등 사용자가 이해할 수 있는 목적을 명시하세요.', (p) => permissionUsed(p, 'bluetooth') && !permissionPurpose(p, 'bluetooth')),
    rule('camera-ios-purpose-string', 'permissions', 'warning', 2, 'iOS 카메라 권한 문구가 누락되어 있을 수 있습니다.', 'Info.plist NSCameraUsageDescription에 사용자 친화적인 설명을 넣으세요.', (p) => includesPlatform(p, 'apple') && permissionUsed(p, 'camera') && !plistPurpose(p, 'camera')),
    rule('microphone-ios-purpose-string', 'permissions', 'warning', 2, 'iOS 마이크 권한 문구가 누락되어 있을 수 있습니다.', 'Info.plist NSMicrophoneUsageDescription을 추가하세요.', (p) => includesPlatform(p, 'apple') && permissionUsed(p, 'microphone') && !plistPurpose(p, 'microphone')),
    rule('location-ios-purpose-string', 'permissions', 'warning', 2, 'iOS 위치 권한 문구가 누락되어 있을 수 있습니다.', 'Info.plist 위치 권한 설명을 실제 기능 기준으로 작성하세요.', (p) => includesPlatform(p, 'apple') && permissionUsed(p, 'location') && !plistPurpose(p, 'location')),

    rule('short-description-required', 'metadata', 'warning', 2, '짧은 설명이 비어 있습니다.', '스토어 검색 결과에서 바로 이해되는 80자 안팎 설명을 추가하세요.', (p) => !hasText(p.metadata?.shortDescription)),
    rule('long-description-required', 'metadata', 'warning', 3, '긴 설명이 비어 있습니다.', '핵심 기능, 대상 사용자, 데이터 사용, 고객지원 정보를 포함하세요.', (p) => !hasText(p.metadata?.longDescription)),
    rule('screenshots-required', 'metadata', 'blocker', 4, '스크린샷 수가 제출 기준에 부족합니다.', '주요 화면 3장 이상을 준비하고 실제 앱 화면과 일치시키세요.', (p) => Number(p.metadata?.screenshots ?? 0) < 3),
    rule('support-url-required', 'metadata', 'warning', 3, '고객지원 URL이 없습니다.', '문의/도움말/지원 정책을 담은 공개 URL을 추가하세요.', (p) => !hasUrl(p.metadata?.supportUrl)),
    rule('content-rating-required', 'metadata', 'warning', 3, '콘텐츠 등급 정보가 없습니다.', '앱 콘텐츠와 타겟 연령에 맞는 등급 설문을 준비하세요.', (p) => !hasText(p.metadata?.contentRating)),

    rule('bundle-id-required', 'build', 'blocker', 4, '번들 ID/패키지명이 없습니다.', 'iOS bundle identifier 또는 Android applicationId를 확정하세요.', (p) => !hasText(p.build?.bundleId)),
    rule('version-required', 'build', 'warning', 2, '앱 버전 정보가 없습니다.', 'SemVer 또는 스토어 제출 버전 규칙에 맞게 버전을 설정하세요.', (p) => !hasText(p.build?.version)),
    rule('icon-required', 'build', 'blocker', 4, '앱 아이콘이 준비되지 않았습니다.', '플랫폼별 아이콘 크기와 투명도 규칙을 확인하세요.', (p) => !p.build?.icon),
    rule('android-min-sdk-required', 'build', 'warning', 2, 'Android 최소 SDK 정보가 없습니다.', 'Google Play 대상 API/최소 SDK 정책을 확인하세요.', (p) => includesPlatform(p, 'google') && !hasText(p.build?.minSdk)),

    rule('terms-url-required', 'commercialization', 'warning', 3, '서비스 약관 URL이 없습니다.', '결제, 계정, 콘텐츠, 제한사항을 담은 약관을 추가하세요.', (p) => !hasUrl(p.commercialization?.termsUrl)),
    rule('support-email-required', 'commercialization', 'warning', 3, '고객지원 이메일이 없습니다.', '심사자와 사용자가 연락할 수 있는 지원 이메일을 제공하세요.', (p) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.commercialization?.supportEmail ?? '')),
    rule('crash-reporting-required', 'commercialization', 'warning', 4, '크래시 리포팅 준비가 표시되지 않았습니다.', 'Sentry, Firebase Crashlytics 등 운영 장애 감지 수단을 연결하세요.', (p) => !p.commercialization?.crashReporting),
    rule('analytics-disclosure-required', 'commercialization', 'warning', 3, '분석 도구 사용/미사용 및 데이터 고지가 불명확합니다.', '분석 SDK 사용 여부와 수집 데이터를 개인정보처리방침에 반영하세요.', (p) => !p.commercialization?.analyticsDisclosure),
  ];
}

function rule(id, category, severity, points, message, fix, evaluate) {
  return Object.freeze({ id, category, severity, points, message, fix, evaluate });
}

function includesPlatform(profile, platform) {
  const platforms = Array.isArray(profile.platforms) ? profile.platforms : [];
  return platforms.includes(platform);
}
