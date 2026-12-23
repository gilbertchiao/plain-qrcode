# Plain QR Code

一個單純、完全在本機轉換文字的 QR Code 產生器。沒有登入、後端、廣告、短網址服務或追蹤功能。網頁及 Windows 桌面共用相同介面與編碼核心。

![Plain QR Code 網頁範例](docs/screenshot.png)

## 功能

- 輸入繁體中文、英文、Emoji、空白、多行文字或 URL，即時預覽。URL 不會被查詢、重寫或開啟。
- 標準 QR Code Model 2，錯誤修正 L/M/Q/H（預設 M）、自動 version/mask，UTF-8 與 ECI 26。
- 顯示 UTF-8 byte 數、version、輸出尺寸，PNG 整數倍率、SVG 向量圖、複製圖片、一鍵清除。
- 內容超過容量即顯示錯誤，不截斷，也不提供上一筆圖檔下載。

## 隱私

文字只在頁面記憶體，不會寫入儲存空間或網頁 URL；重新整理、重新開啟及清除時會清空。QR 矩陣、PNG、SVG 均在裝置內生成。網頁只載入本站靜態資源，無第三方 API、CDN、遠端字型、遙測或自動更新。網頁的 CSP 禁止外部連線，Windows 僅允許本機 IPC 且限制導航和檔案權限；儲存前由使用者自行選檔。

注意：QR 圖片本身就包含原文。請勿任意傳送或公開含個資、憑證或機密的圖片；作業系統剪貼簿、下載資料夾、備份、瀏覽器外掛等由使用者管理。靜態網站主機仍可能記錄一般存取記錄，例如來源 IP。若要處理敏感內容，優先使用已驗證的離線 Windows 版或離線內部網站。

## 網頁開發、建置與部署

使用 Node.js 26.15.1 LTS（.nvmrc），以 npm ci 固定依賴：

    npm ci
    npm run dev
    npm run lint
    npm run typecheck
    npm test
    npm run build
    npx playwright install chromium
    npm run test:e2e

dist/ 是完整靜態網站，可部署到 Nginx、Caddy 或 GitHub Pages 子路徑，不需要 Node.js server。build 使用相對 base，另有 npm run build:desktop 供 Tauri，請不要把 desktop 產物部署到公網。

### GitHub Pages

1. 依你的公開意願設定 repo 及 Pages；在 Settings → Pages → Source 選 GitHub Actions。
2. Settings → Secrets and variables → Actions → Variables 設定 DEPLOY_PAGES=true 後，main 通過檢查的 push 或手動 dispatch 會發布網頁。
3. 專案公開 Pages 預期位置為 https://gilbertchiao.github.io/plain-qrcode/ （未啟用不是有效服務）。
4. 驗收發布後，用瀏覽器開發工具檢視 Network；首次只載入本站資源，預覽、下載、清除不得產生 HTTP(S) 請求。GitHub Pages 的不同路徑共享來源，若要做企業級隔離，使用獨立網域。

## Windows

在 Windows 11 x64 裝 Microsoft C++ Build Tools、WebView2、Rust 1.100.1 及 Node.js 26.15.1，再執行：

    npm ci
    npm run tauri -- dev
    npm run tauri -- build --target x86_64-pc-windows-msvc -- --locked
    npm run tauri -- build --target x86_64-pc-windows-msvc --config src-tauri/tauri.offline.conf.json -- --locked

- 單機程式 plain-qrcode.exe：已有 WebView2 Runtime 時可直接離線使用，不需要 Node.js 或 Rust。
- 標準 setup.exe／MSI：若無 WebView2，需要安裝時連網下載 runtime。
- Offline setup.exe：內含 WebView2 離線安裝程式，檔案較大，可用於未連網電腦。Windows 或 WebView2 自身的系統更新不屬於本工具。
- 正式 Release 依標籤建置 ZIP/EXE/MSI、完整離線安裝包及 SHA256SUMS；未簽章時 SmartScreen 可能警告。請核對來源與 SHA-256；不要因執行此工具停用系統安全防護。

## 測試及限制

開發測試以 Vitest 與獨立 ZXing 解碼 QR，並使用 Playwright 驗證實際 PNG／SVG 匯出與解碼、無網路操作、過長資料、XSS 純文字及行動版介面。乾淨 Windows 離線安裝與實體手機掃描須另按 [驗收清單](docs/acceptance.md) 操作；CI 打包成功不等於實機驗收。

- HTML textarea 可能將 CRLF 正規化成 LF；編碼的是輸入框中實際的文字。不適合需要保留任意檔案原始位元組的需求。
- 不同掃描器支援 ECI 的能力不同；請以實際掃描器測試非 ASCII 字元。
- QR Code 可容納的資料取決於字元、編碼模式與錯誤修正等級；過長時不截斷。用在列印時請保留留白，勿拉伸或裁切。
- 網頁首次仍需載入靜態資源，載入後產生 QR 不需要網路。不是可離線重新開站的 PWA。
- 剪貼簿支援取決於瀏覽器、權限與安全存取環境，無法複製時改用下載。
- 尚未做：掃描器、Logo、彩色 QR、批次產生、帳號、歷史、動態 QR、統計追蹤。

## 開發與授權

TypeScript + Vite、Tauri 2，編碼採用 [Project Nayuki](https://github.com/nayuki/QR-Code-generator/tree/9a217d443937f60cc56c1458c39a211d7f2d3af5) 的 MIT TypeScript 版本，保留原版授權，只新增 ES module export。SVG 及 PNG 共用矩陣。TypeScript 固定 6.0.3，與現行 typescript-eslint 支援範圍相容，不為追新而使用不相容的 7.x。專案採 MIT 授權，詳見 [LICENSE](LICENSE) 及 [第三方聲明](public/THIRD_PARTY_NOTICES.txt)。
