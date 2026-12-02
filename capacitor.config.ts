import type { CapacitorConfig } from '@capacitor/cli'

/**
 * Capacitor（iOS App）設定。
 * - webDir：Vite 建置輸出的 dist/
 * - appId：iOS Bundle ID 為 app.azukieveryday，與舊版 ACACIA（app.acaciaeveryday）分開，兩支 App 可以裝在同一支手機。
 *   目前沒有自訂 URL Scheme；之後若要新增，請使用 azukieveryday，避免跟舊版衝突。
 *   ios/ 產生後若要再改 Bundle ID，Xcode 專案的 PRODUCT_BUNDLE_IDENTIFIER 也要一起改。
 * 原生專案（ios/）在 Mac 上用 `npx cap add ios` 產生並 commit 進 repo。
 */
const config: CapacitorConfig = {
  appId: 'app.azukieveryday',
  appName: 'ACACIA',
  webDir: 'dist',
}

export default config
