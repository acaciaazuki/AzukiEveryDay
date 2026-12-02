// 支援信箱獨立成小模組：錯誤畫面等首屏元件只需要信箱，不用把三語政策全文一起打包進主程式
export const DEFAULT_SUPPORT_EMAIL = 'acacia.qiqi@gmail.com';

/** 支援信箱（可用 VITE_SUPPORT_EMAIL 覆寫） */
export function getSupportEmail(): string {
  const envEmail = (
    import.meta as unknown as { env?: Record<string, string | undefined> }
  ).env?.VITE_SUPPORT_EMAIL;
  const trimmed = envEmail?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : DEFAULT_SUPPORT_EMAIL;
}
