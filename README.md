# MHNow 裝備規劃（自用版 V1）

非官方粉絲工具，與遊戲營運方無隸屬或認可關係。手機優先的《Monster Hunter Now》裝備升級規劃＋共用素材倉庫，先自用，公開以後再說。

核心體驗：選裝備 → 設定目前／目標階級與 Lv → 看逐級累積需求 → 直接填持有量 → 即時算缺口 → 同一份庫存同步到倉庫頁。

## 本機執行

```bash
npm install
npm run dev      # 開發
npm test         # vitest 測試
npm run build    # 型別檢查 + 打包到 dist/
npm run preview  # 預覽打包結果
```

GitHub Pages 友善：`vite.config.ts` 的 `base: './'`，打包產物可放在子路徑。PWA manifest＋service worker（離線快取 app shell），可加到主畫面。

## 功能（V1）

- **裝備規劃頁**：搜尋／依魔物／依武器種類或防具部位篩選；目前狀態（未製作或階級+Lv1–Lv5）／目標階級+Lv；逐級累積需求含 ZENNY；持有量直接編輯寫回共用庫存；未設定顯示「待確認」且不給確定達標結論，全部登記才顯示足夠／不足。
- **素材倉庫頁**：分類下拉（魔物／通用素材共 70+ 組）、搜尋素材／魔物、只看已登記切換、稀有度與數量排序、未登記優先、全部展開／收合與分組展開（收合組不渲染磚）、數量編輯（覆蓋值＋快速增減）、清除紀錄、儲存成功／失敗回饋、每組最後更新時間。
- **共用庫存**：計算頁改的數量同步倉庫頁（子更新母），不存每件裝備的副本。未設定 ≠ 0。
- **近期瀏覽**：最多 10 件不同裝備，點擊還原條件並以最新庫存重算。
- **本機保存**：localStorage（key `mhnow-equipment-planner:v1:userData`）＋ JSON 匯出／匯入（驗證、摘要、覆蓋確認，失敗不動既有資料）。

不做：Google Drive 備份、三語、遊戲原圖圖示、多裝備需求合併、帳號連動、OCR、自動同步。

## 資料收錄與來源

- 資料模型：成本模板（魔物家族 × 武器／防具每部位，同家族武器可能多模板）存逐級 steps（到達各階 Lv1–Lv5 的成本），catalog 帶版本（`2026.12.23-self-use-4`）與來源註記，穩定 ID（擴充收錄時既有 ID 不變）。`src/data/catalog.ts` 由 `scripts/generate-catalog.mjs` 自來源頁面內嵌 DATA JSON 產生，勿手改數字。
- **已收錄家族**：來源全部 70 家族（各魔物＋礦石武器、龍骨武器、皮製系列、合金系列等特殊／活動系列）＋焰狐龍、碎龍，共 72 家族，武器全部種類＋防具五部位逐級完整，共 1,061 件可計算裝備、159 個成本模板、445 種成本素材（另加 ZENNY，倉庫共 446 種）。成本轉錄自 [guide.ludens.com.tw 強化素材計算](https://guide.ludens.com.tw/mhnow/upgrade/) 內嵌逐級資料，2026-12-23 查證；逐級加總與每階合計已抽查吻合。
- **焰狐龍（G6 起）、碎龍（G5 起）**：guide.ludens.com.tw 尚未收錄其成本，改轉錄自 [mhn.quest](https://mhn.quest/) 計算器逐級成本模板（`scripts/extract-mhn-quest.mjs` 擷取至 `scripts/mhn-quest-supplement.json`，2026-12-23 查證；焰狐龍武器 G6.1→G10.5 加總與截圖樣本逐項吻合）。
- 通用素材稀有度依 monsterhunterwiki.org MHNow 素材表查證；其餘素材稀有度未查證，顯示「未知」，不編造。
- **授權狀態**：第三方攻略資料無授權聲明，目前僅轉錄供自用並註明來源；若日後公開，需取得同意或自行驗證重建，不可整站複製。網站不使用遊戲原始圖示，僅文字標籤＋中性 CSS 圖示。

## 已知限制

- **逐級計算**：目前／目標以「階級+Lv1–Lv5」為準，需求為目前位置之後到目標位置的每一步成本加總；未製作含製作到最低階 Lv1。
- 精鍊／風格化／飾品等特殊機制成本暫不支援。
- 庫存以使用者登記資料為準，不會自動同步遊戲內數量；清除站點資料、無痕模式、跨瀏覽器或換裝置，資料不保證保留，請用 JSON 匯出備份。
- 官方逐季調整素材減免，成本可能變動；catalog 更新時須同步更新版本與查證日期。

## 檔案結構

```text
src/
  data/catalog.ts          # 靜態 catalog（腳本產生，勿手改）
scripts/generate-catalog.mjs # 自來源頁面產生 catalog（註明來源與查證日期）
scripts/extract-mhn-quest.mjs # 自 mhn.quest 擷取焰狐龍/碎龍成本至 mhn-quest-supplement.json
  domain/types.ts          # 型別定義
  domain/calc.ts           # 累積需求、缺口判斷、輸入解析（純函式）
  domain/userData.ts       # 庫存操作、近期瀏覽、匯入驗證（純函式）
  domain/domain.test.ts    # vitest 測試（規格第 8 節 P0 情境）
  storage.ts               # localStorage adapter
  components/QuantityInput.tsx
  App.tsx                  # 規劃頁／倉庫頁／設定區
  styles.css
public/                    # manifest、service worker、icon
v1-self-use-plan.md        # V1 自用版修訂計畫
data-spike-report.md       # 資料 spike 報告
```
