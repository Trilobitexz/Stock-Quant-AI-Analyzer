# Stock Quant AI Analyzer

以 Google AI Studio 建立的台股與美股分析工具，使用 React、TypeScript、Vite 與 Express。前端提供行情儀表板，後端整合 Yahoo Finance 與 Google Gemini，並可使用 Firebase 登入及同步部分資料。

## 功能

- **台股與美股行情：** 搜尋股票代碼、查看報價與公司資料，並以走勢圖檢視不同期間的價格變化。
- **自選股與投資組合：** 分別整理台股、美股觀察清單；投資組合持倉保存在目前瀏覽器的 `localStorage`。
- **市場資訊：** 查看台股與全球漲跌排行、強勢股動能、ETF 排名及財經新聞摘要。
- **分析工具：** 比較多檔股票、查看個股 AI 分析，或輸入股票代碼／匯入篩選器 CSV 進行 AI 產業鏈整理。
- **Firebase 功能：** 登入 Google 帳號後同步自選股及價格警示；此功能需要有效的 Firebase Authentication 與 Firestore 設定。
- **備援資料：** 外部資料或 AI 服務不可用時，部分畫面會改用備援或模擬資料，請依畫面標示確認資料來源。

## 開始使用

需求：Node.js 20 LTS（建議）及 npm。

```bash
npm install
cp .env.example .env
```

Windows PowerShell 可用 `Copy-Item .env.example .env` 複製環境變數範本。接著開啟 `.env`，設定 Gemini API 金鑰：

```env
GEMINI_API_KEY=填入你的_Gemini_API_Key
```

金鑰可在 [Google AI Studio](https://aistudio.google.com/) 建立。Express 伺服器透過 `dotenv` 讀取 `.env`；此檔已列入 `.gitignore`，請勿把 Gemini 金鑰貼進前端程式或提交到版本庫。

啟動開發環境：

```bash
npm run dev
```

開啟終端機顯示的網址，預設為 <http://localhost:3000>。開發期間前端由 Vite 提供，Express 同時處理 `/api` 請求。停止伺服器請在終端機按 `Ctrl+C`。

正式建置及啟動：

```bash
npm run build
npm start
```

伺服器預設使用 3000 埠，也可以透過 `PORT` 環境變數指定其他埠。

## Firebase 設定

Firebase 前端設定位於 `firebase-applet-config.json`。目前檔案包含此專案原有的 Firebase 專案識別設定；若要改用自己的 Firebase 專案，請換成自己的 Web App 設定，並在 Firebase Console：

1. 建立 Firebase 專案及 Web App，將 Web App 設定填入 `firebase-applet-config.json`。
2. 在 Authentication 啟用 Google 登入，並將 `localhost` 和正式網站網域加入授權網域。
3. 建立 Firestore 資料庫，確認資料庫 ID 與設定檔相符。
4. 部署 `firestore.rules`，讓登入者只可讀寫自己的資料。

Firebase Web API key 會隨前端設定提供給瀏覽器，請在 Firebase／Google Cloud 設定適當的 API 限制，並以 Firestore Security Rules 保護資料。Gemini API 金鑰只放在伺服器端 `.env`，不要使用 `VITE_` 前綴將它打包到瀏覽器。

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
| `npm run lint` | 執行型別檢查（目前與 `typecheck` 相同） |
| `npm test` | 依序執行型別檢查與正式建置 |

## API 路由

前端以同源方式呼叫 Express API，不需要另外設定 API 網址。

| 方法 | 路徑 | 用途 |
| --- | --- | --- |
| `GET` | `/api/stocks/search` | 搜尋股票 |
| `GET` | `/api/stocks/quote/:symbol` | 取得報價與歷史資料 |
| `GET` | `/api/stocks/profile/:symbol` | 取得公司資料 |
| `POST` | `/api/stocks/news` | 取得或分析財經新聞 |
| `POST` | `/api/stocks/analyze` | 產生個股分析 |
| `POST` | `/api/stocks/compare` | 比較股票 |
| `GET` | `/api/stocks/strong-momentum` | 取得強勢股動能資訊 |
| `GET` | `/api/stocks/rankings`、`/api/stocks/global-rankings` | 取得市場排行 |
| `POST` | `/api/stocks/backtest` | 執行策略回測 |
| `POST` | `/api/stocks/ai-chain` | 產生 AI 產業鏈分析 |

## 建置與部署

`npm run build` 會先建置 Vite 前端，再將 Express 伺服器打包到 `dist/server.cjs`；正式環境用 `npm start` 啟動。部署平台需支援 Node.js 伺服器，並設定 `GEMINI_API_KEY` 及平台提供的 `PORT`。GitHub Pages 只提供靜態檔案，無法執行本專案的 Express API，因此不能單獨承載完整功能。

## 資料與使用提醒

- 行情與新聞依賴第三方服務，資料可用性、更新頻率及內容可能變動。
- Yahoo Finance 或 Gemini 不可用、未設定 Gemini API 金鑰或遇到配額限制時，部分功能會回傳備援或合成資料；這些資料不代表即時市場資訊，請核對原始來源。
- 自選股與價格警示使用 Firebase 雲端同步；投資組合持倉存在瀏覽器本機，清除瀏覽器資料可能會一併移除。
- 此專案提供資訊整理與分析參考，不構成投資建議。投資決策前請自行核對原始資料。
