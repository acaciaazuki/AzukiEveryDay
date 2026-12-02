import { useEffect, useState } from 'react';
import { buildPrivacyPolicy, resolvePrivacyLocale, type PolicyBuilder, type PrivacyLocale, type PrivacyPolicyDocument } from './policyCore';
import { getSupportEmail } from './supportEmail';

/**
 * 畫面用的隱私權政策：只下載目前語言的全文（每種語言是獨立的小檔案），不用一次載入三語。
 * 下載過的語言留在記憶體，之後同步取得，切換語言或重開面板都不會閃一下空白。
 */
const loaders: Record<PrivacyLocale, () => Promise<{ default: PolicyBuilder }>> = {
  'zh-TW': () => import('./locales/zh-TW'),
  ja: () => import('./locales/ja'),
  en: () => import('./locales/en'),
};

const cache = new Map<PrivacyLocale, PolicyBuilder>();

/** 預先下載某個介面語言對應的政策全文（開面板前呼叫，面板出現時內容已經在） */
export async function preloadPrivacyPolicy(appLocale: string): Promise<void> {
  const { policyLocale } = resolvePrivacyLocale(appLocale);
  if (cache.has(policyLocale)) return;
  const mod = await loaders[policyLocale]();
  cache.set(policyLocale, mod.default);
}

/** 已下載就回傳政策，否則回傳 null */
export function peekPrivacyPolicy(appLocale: string, supportEmail: string = getSupportEmail()): PrivacyPolicyDocument | null {
  const { policyLocale, isFallbackToEnglish } = resolvePrivacyLocale(appLocale);
  const builder = cache.get(policyLocale);
  return builder ? buildPrivacyPolicy(builder, isFallbackToEnglish, supportEmail) : null;
}

/**
 * 取得目前語言的政策；還沒下載完時回傳 null，下載完自動更新。
 * 下載好的全文放在 state 裡（不能只靠重新呼叫 peek：React Compiler 會把同樣參數的呼叫結果記住）。
 */
export function usePrivacyPolicy(appLocale: string, supportEmail: string = getSupportEmail()): PrivacyPolicyDocument | null {
  const { policyLocale, isFallbackToEnglish } = resolvePrivacyLocale(appLocale);
  const [loaded, setLoaded] = useState<{ locale: PrivacyLocale; builder: PolicyBuilder } | null>(null);
  const builder = loaded?.locale === policyLocale ? loaded.builder : cache.get(policyLocale);
  useEffect(() => {
    if (builder) return;
    let alive = true;
    preloadPrivacyPolicy(policyLocale).then(
      () => {
        const b = cache.get(policyLocale);
        if (alive && b) setLoaded({ locale: policyLocale, builder: b });
      },
      (e: unknown) => console.error('隱私權政策載入失敗', e)
    );
    return () => {
      alive = false;
    };
  }, [policyLocale, builder]);
  return builder ? buildPrivacyPolicy(builder, isFallbackToEnglish, supportEmail) : null;
}
