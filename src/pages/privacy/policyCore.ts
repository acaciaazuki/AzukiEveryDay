// 隱私權政策的型別、版本日期與語言對應（不含全文，體積很小）
import { PRIVACY_VERSION } from '../../core/consent';

export type PrivacyLocale = 'zh-TW' | 'ja' | 'en';

export interface PrivacySection {
  /** 章節固定識別碼（供測試比對三語結構與錨點跳轉） */
  id: string;
  /** 章節標題（含編號） */
  heading: string;
  /** 內文段落（三語段落數量嚴格一致） */
  paragraphs: readonly string[];
  /** 重點條列（三語條列數量嚴格一致） */
  bullets?: readonly string[];
}

export interface PrivacyPolicyDocument {
  locale: PrivacyLocale;
  title: string;
  subtitle: string;
  updatedLabel: string;
  updatedDate: string;
  fallbackNotice?: string;
  sections: readonly PrivacySection[];
}

export type PolicyBuilder = (supportEmail: string) => PrivacyPolicyDocument;

/** 直接沿用 consent.ts 的版本日期，確保永遠同步 */
export const UPDATED_DATE = PRIVACY_VERSION;

/**
 * 將 App 介面 6 種語言映射至隱私權政策的 3 種正式語言：
 * 繁體中文 -> zh-TW、日文 -> ja、英文及韓／法／德 -> en
 */
export function resolvePrivacyLocale(appLocale: string): {
  policyLocale: PrivacyLocale;
  isFallbackToEnglish: boolean;
} {
  const normalized = appLocale.trim();
  if (normalized === 'zh-TW' || normalized.startsWith('zh')) {
    return { policyLocale: 'zh-TW', isFallbackToEnglish: false };
  }
  if (normalized === 'ja' || normalized.startsWith('ja-')) {
    return { policyLocale: 'ja', isFallbackToEnglish: false };
  }
  if (normalized === 'en' || normalized.startsWith('en-')) {
    return { policyLocale: 'en', isFallbackToEnglish: false };
  }
  return { policyLocale: 'en', isFallbackToEnglish: true };
}

const FALLBACK_NOTICE =
  'This Privacy Policy is officially provided in Traditional Chinese, Japanese, and English. For Korean, French, and German interface settings, the English version is displayed.';

/** 用指定語言的全文產生政策；韓、法、德介面顯示英文版並附上說明 */
export function buildPrivacyPolicy(
  builder: PolicyBuilder,
  isFallbackToEnglish: boolean,
  supportEmail: string
): PrivacyPolicyDocument {
  const doc = builder(supportEmail);
  return isFallbackToEnglish ? { ...doc, fallbackNotice: FALLBACK_NOTICE } : doc;
}
