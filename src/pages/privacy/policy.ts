// src/pages/privacy/policy.ts
// 隱私權政策入口（同步版本，一次載入三語全文；測試與需要同時比對三語的地方使用）。
// 三語全文分別放在 ./locales/{zh-TW,ja,en}.ts；畫面上改用 ./policyLoader.ts 只下載目前語言。
import { getSupportEmail } from './supportEmail';
import { buildPrivacyPolicy, resolvePrivacyLocale, type PolicyBuilder, type PrivacyLocale, type PrivacyPolicyDocument } from './policyCore';
import en from './locales/en';
import ja from './locales/ja';
import zhTW from './locales/zh-TW';

export { DEFAULT_SUPPORT_EMAIL, getSupportEmail } from './supportEmail';
export { resolvePrivacyLocale, UPDATED_DATE, type PrivacyLocale, type PrivacyPolicyDocument, type PrivacySection } from './policyCore';

const POLICY_BUILDERS: Record<PrivacyLocale, PolicyBuilder> = { 'zh-TW': zhTW, ja, en };

export function getPrivacyPolicy(
  appLocale: string,
  supportEmail: string = getSupportEmail()
): PrivacyPolicyDocument {
  const { policyLocale, isFallbackToEnglish } = resolvePrivacyLocale(appLocale);
  return buildPrivacyPolicy(POLICY_BUILDERS[policyLocale], isFallbackToEnglish, supportEmail);
}
