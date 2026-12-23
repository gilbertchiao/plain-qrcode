# Security Policy / 安全政策

## English

### Supported versions

Please use the latest published release of the Windows application or the current version of the official web app at <https://gilbertchiao.github.io/plain-qrcode/>. Older releases are not maintained separately.

### Reporting a vulnerability

Please submit security or privacy vulnerabilities privately through [GitHub's vulnerability reporting form](https://github.com/gilbertchiao/plain-qrcode/security/advisories/new). If private reporting is unavailable, open an issue requesting a private contact channel without including vulnerability details. Use public issues for ordinary bugs and feature requests.

A useful report includes the affected version, browser or operating system, reproduction steps using synthetic data, expected and actual behavior, and the potential impact. Do not include real credentials, personal information, confidential QR payloads, or screenshots containing them. Please test only environments you own or are authorized to test.

Allow the maintainer an opportunity to investigate and coordinate disclosure before publishing vulnerability details. Reports are reviewed as maintainer availability permits; there is no guaranteed response or resolution time.

### Privacy and security boundaries

- QR generation and image export are designed to run on your device without transmitting input to a backend. Unexpected network transfers, unintended persistence, script execution from input, or desktop permission bypasses are relevant security concerns.
- QR codes encode data; they do not encrypt it or establish whether a URL is trustworthy. Treat generated images and copied content as sensitive when the original text is sensitive.
- Use official release assets and verify their SHA-256 checksums. Checksums alone are not proof of publisher identity.

## 繁體中文

### 支援版本

請使用 Windows 應用程式最新正式發布的版本，或 [官方網頁版](https://gilbertchiao.github.io/plain-qrcode/) 的目前版本。舊版不另行維護。

### 安全漏洞通報

若發現資安或隱私漏洞，請透過 [GitHub 私密漏洞通報表單](https://github.com/gilbertchiao/plain-qrcode/security/advisories/new) 提交。若無法使用私密通報，請建立不含漏洞細節的 Issue，詢問私下聯繫方式。一般功能問題及建議可使用公開 Issue。

通報時請提供受影響的版本、瀏覽器或作業系統、使用虛構資料的重現步驟、預期與實際行為，以及可能影響。請勿附上真實密碼、個資、機密 QR Code 內容或含有上述資訊的截圖。請僅在自己擁有或已獲授權的環境測試。

公開漏洞細節前，請先讓維護者有機會調查並協調揭露。通報將依維護者可投入的時間處理，不承諾固定回覆或修復期限。

### 隱私及安全範圍

- QR Code 產生與圖片匯出設計為在使用者裝置上執行，不將輸入內容傳送至後端。非預期的網路傳輸、資料留存、輸入內容觸發程式碼執行，或桌面權限繞過，均屬資安通報範圍。
- QR Code 僅編碼資料，並不加密資料，也不代表網址安全可信。若原文包含敏感資訊，請同樣慎重保管產生的圖片與複製內容。
- 請使用官方 Release 提供的檔案，核對 SHA-256 檢查碼。檢查碼本身不能證明發布者身分。
