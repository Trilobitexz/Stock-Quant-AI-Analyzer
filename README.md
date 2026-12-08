# Stock Quant AI Analyzer

以 Google AI Studio 建立的台股與美股分析工具，使用 React、TypeScript、Vite 與 Express。前端提供行情儀表板，後端整合 Yahoo Finance 與 Google Gemini，並可使用 Firebase 登入及同步部分資料。

## 功能

- 搜尋台股與美股，查看行情、公司資訊、歷史走勢及技術圖表。
- 管理自選股、投資組合，查看市場排行與 ETF 資訊。
- 比較股票、閱讀財經新聞摘要，並產生 AI 個股分析與 AI 產業鏈分析。
- 使用 Google 登入同步自選股及價格警示；投資組合資料保存在目前瀏覽器的 `localStorage`。
- 外部資料或 AI 服務不可用時，部分畫面會顯示備援或模擬資料。請留意畫面上的資料來源標示。

## 開始使用

需求：Node.js 20 LTS（建議）及 npm。

```bash
npm install
```

在專案根目錄建立 `.env`，填入 Gemini API 金鑰：

```env
GEMINI_API_KEY=填入你的_Gemini_API_Key
```

金鑰可在 [Google AI Studio](https://aistudio.google.com/) 建立。伺服器透過 `dotenv` 讀取 `.env`；不要把 Gemini 金鑰寫進前端程式或提交到版本庫。

啟動開發環境：

```bash
npm run dev
```

開啟終端機顯示的網址，預設為 <http://localhost:3000>。停止伺服器請在終端機按 `Ctrl+C`。

正式建置及啟動：

```bash
npm run build
npm start
```

伺服器預設使用 3000 埠，也可以透過 `PORT` 環境變數指定其他埠。

## Firebase 設定

Firebase 前端設定位於 `firebase-applet-config.json`。目前檔案包含此專案原有的 Firebase 專案識別設定；若要改用自己的 Firebase 專案，請換成自己的 Web App 設定，並在 Firebase Console：

1. 啟用 Google 登入。
2. 建立程式所指定的 Firestore 資料庫，並確認授權網域包含本機或正式網站網域。
3. 部署 `firestore.rules`，讓使用者只能存取自己的資料。

Firebase Web API key 會隨前端設定提供給瀏覽器，請在 Firebase／Google Cloud 設定適當的 API 限制，並以 Firestore Security Rules 保護資料。Gemini API 金鑰則只放在伺服器端 `.env`。

## 專案結構

```text
.
├── src/
│   ├── components/       # 儀表板、圖表、新聞、排行、投資組合等 UI
│   ├── hooks/            # Firebase 登入與雲端同步
│   ├── lib/              # Firebase 初始化
│   ├── App.tsx           # 主要頁面與應用狀態
│   └── main.tsx          # 前端入口
├── server.ts             # Express API、Gemini 與行情資料整合
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── .env.example
└── package.json
```

## 常用指令

| 指令 | 用途 |
| --- | --- |
| `npm run dev` | 啟動整合 Vite 的開發伺服器 |
| `npm run build` | 建置前端並打包 Express 伺服器 |
| `npm start` | 啟動正式環境伺服器（需先建置） |
| `npm run clean` | 移除 `dist/` 建置輸出 |
| `npm run typecheck` | 執行 TypeScript 型別檢查 |

## API 路由

後端提供 `/api/stocks/` 底下的搜尋、報價、公司資訊、新聞、分析、比較、排行、動能、回測及 AI 產業鏈分析路由。前端以同源請求呼叫，不需要另外設定 API 網址。

## 資料與使用提醒

- 行情與新聞依賴第三方服務，資料可用性、更新頻率及內容可能變動。
- 未設定 Gemini API 金鑰或服務發生錯誤時，部分功能會回傳備援或合成資料；這些資料不代表即時市場資訊。
- 此專案提供資訊整理與分析參考，不構成投資建議。投資決策前請自行核對原始資料。
