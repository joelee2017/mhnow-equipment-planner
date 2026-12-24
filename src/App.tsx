import { useEffect, useMemo, useRef, useState } from 'react';
import { catalog } from './data/catalog';
import {
  aggregateRequirements,
  assessPlan,
  estimateHunts,
  EXPECTED_PER_HUNT,
  type HuntEstimateMode,
  collectPlanUpdateEntries,
  createRarityComparator,
  evaluateRequirement,
  getRequirement,
  parseQuantityInput,
  sortUpdateEntriesByRarity,
  staleInventoryEntries,
  ZENNY_ID,
  type PlanAssessment,
  type PlanItemStatus,
  type PlanUpdateEntry,
  type RequirementRow,
  type Verdict,
} from './domain/calc';
import {
  addInventoryQuantity,
  addRecent,
  clearInventoryEntry,
  createPlan,
  deletePlan,
  groupInventoryStats,
  parseImportText,
  registerMissingAsZero,
  removePlanItem,
  renamePlan,
  setInventoryQuantity,
  upsertPlanItem,
  type ImportResult,
} from './domain/userData';
import type { Equipment, Plan, PlanItem, RecentEntry, UserData } from './domain/types';
import { loadUserData, saveUserData } from './storage';
import { decodeSharedPlan, encodeSharedPlan, uniquePlanName, type DecodedSharedPlan } from './domain/share';
import { QuantityInput } from './components/QuantityInput';

const materialById = new Map(catalog.materials.map((m) => [m.id, m]));
const equipmentById = new Map(catalog.equipment.map((e) => [e.id, e]));
const categories = [...new Set(catalog.materials.map((m) => m.category))];
const allFamilies = [...new Set(catalog.equipment.map((e) => e.family))];

/** 階層選擇器預算：kind → 家族清單（件數、是否全數資料未齊），家族順序依 catalog */
type PickerKind = Equipment['kind'];
const kindLabel = (k: PickerKind) => (k === 'weapon' ? '武器' : '防具');
const familiesByKind: Record<PickerKind, { family: string; count: number; incomplete: boolean }[]> = {
  weapon: [],
  armor: [],
};
for (const kind of ['weapon', 'armor'] as const) {
  const byFamily = new Map<string, Equipment[]>();
  for (const e of catalog.equipment) {
    if (e.kind !== kind) continue;
    const list = byFamily.get(e.family) ?? [];
    list.push(e);
    byFamily.set(e.family, list);
  }
  familiesByKind[kind] = [...byFamily.entries()].map(([family, list]) => ({
    family,
    count: list.length,
    incomplete: list.every((e) => e.templateId === null),
  }));
}
const kindCounts: Record<PickerKind, number> = {
  weapon: catalog.equipment.filter((e) => e.kind === 'weapon').length,
  armor: catalog.equipment.filter((e) => e.kind === 'armor').length,
};

const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const pad2 = (n: number) => String(n).padStart(2, '0');
/** 分組條用：MM/DD HH:mm */
const fmtGroupTime = (iso: string) => {
  const d = new Date(iso);
  return `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};
/** 展開明細用：YYYY/MM/DD HH:mm */
const fmtFullTime = (iso: string) => `${new Date(iso).getFullYear()}/${fmtGroupTime(iso)}`;

/** 稀有度小標：R1 灰／R2 綠／R3 藍／R4 紫／R5 金／R6 紅，接近遊戲框色；ZENNY（null）不顯示 */
function RarityBadge({ rarity }: { rarity: number | null | undefined }) {
  if (rarity === null || rarity === undefined) return null;
  return (
    <span className={`rarity-badge rarity-${rarity}`} aria-label={`稀有度 R${rarity}`}>
      R{rarity}
    </span>
  );
}

type Page = 'planner' | 'plans' | 'inventory';
type SortMode = 'rarity-asc' | 'rarity-desc' | 'qty-asc' | 'qty-desc' | 'unregistered-first';

interface PageProps {
  data: UserData;
  apply: (next: UserData) => boolean;
  commitQuantity: (materialId: string, quantity: number) => boolean;
  clearQuantity: (materialId: string) => boolean;
}

export default function App() {
  const [page, setPage] = useState<Page>('planner');
  const [data, setData] = useState<UserData>(() => loadUserData());
  const [saveError, setSaveError] = useState(false);
  const [sharedPlan, setSharedPlan] = useState<DecodedSharedPlan | null>(() =>
    typeof window !== 'undefined' ? decodeSharedPlan(window.location.hash, catalog) : null,
  );

  /** 套用新資料並持久化；回傳是否儲存成功 */
  const apply = (next: UserData): boolean => {
    setData(next);
    const ok = saveUserData(next);
    setSaveError(!ok);
    return ok;
  };

  const commitQuantity = (materialId: string, quantity: number) =>
    apply(setInventoryQuantity(data, materialId, quantity));
  const clearQuantity = (materialId: string) => apply(clearInventoryEntry(data, materialId));

  return (
    <div className="app">
      <header className="app-header">
        <h1>MHNow 裝備規劃</h1>
        <p className="subtitle">非官方自用工具 · 逐級計算（階級＋Lv1–Lv5）</p>
        <nav className="tabs" aria-label="主要頁面">
          <button type="button" className={page === 'planner' ? 'tab active' : 'tab'} onClick={() => setPage('planner')}>
            裝備規劃
          </button>
          <button type="button" className={page === 'plans' ? 'tab active' : 'tab'} onClick={() => setPage('plans')}>
            計畫
          </button>
          <button type="button" className={page === 'inventory' ? 'tab active' : 'tab'} onClick={() => setPage('inventory')}>
            素材倉庫
          </button>
        </nav>
        {saveError && (
          <p className="banner-error" role="alert">
            本機儲存失敗（可能空間不足或瀏覽器限制），資料尚未保存，請匯出 JSON 備份後重試。
          </p>
        )}
      </header>

      <main>
        {sharedPlan && (
          <SharedPlanPreview
            shared={sharedPlan}
            onCopy={() => {
              const name = uniquePlanName(sharedPlan.name, data.plans.map((p) => p.name));
              const created = createPlan(data, { name, family: sharedPlan.family });
              let next = created.data;
              for (const item of sharedPlan.items) next = upsertPlanItem(next, created.plan.id, item).data;
              if (apply(next)) {
                setSharedPlan(null);
                history.replaceState(null, '', window.location.pathname + window.location.search);
                setPage('plans');
              }
            }}
            onDismiss={() => {
              setSharedPlan(null);
              history.replaceState(null, '', window.location.pathname + window.location.search);
            }}
          />
        )}
        {page === 'planner' && (
          <PlannerPage data={data} apply={apply} commitQuantity={commitQuantity} clearQuantity={clearQuantity} />
        )}
        {page === 'plans' && (
          <PlansPage data={data} apply={apply} commitQuantity={commitQuantity} clearQuantity={clearQuantity} />
        )}
        {page === 'inventory' && (
          <InventoryPage data={data} apply={apply} commitQuantity={commitQuantity} clearQuantity={clearQuantity} />
        )}
        <SettingsSection data={data} apply={apply} />
      </main>

      <footer className="app-footer">
        <p>
          非官方粉絲工具，與遊戲營運方無隸屬或認可關係。資料版本 {catalog.version}（{catalog.updatedAt}）。
          {catalog.sourceNote}
        </p>
        <p>庫存以你登記的資料為準，不會自動同步遊戲內數量；清除站點資料或換裝置前請先匯出 JSON。</p>
        <p>App 版本 2026.12.24-2</p>
        <ReportProblem />
      </footer>
    </div>
  );
}

/* ---------------- 階層裝備選擇器（規劃頁與計畫共用） ---------------- */

interface EquipmentPickerProps {
  onChoose: (eq: Equipment) => void;
  /** 綁定魔物：直接進該家族武防種類層，可返回換家族 */
  boundFamily?: string | null;
  /** 重新展開時回到此裝備的種類層 */
  initialEquipment?: Equipment | null;
  /** 近期瀏覽（規劃頁第一層顯示） */
  recent?: {
    entries: RecentEntry[];
    selectedId: string | null;
    onChoose: (entry: RecentEntry) => void;
  };
}

function EquipmentPicker({ onChoose, boundFamily, initialEquipment, recent }: EquipmentPickerProps) {
  const [search, setSearch] = useState('');
  const [familySearch, setFamilySearch] = useState('');
  const [bound, setBound] = useState<string | null>(boundFamily ?? null);
  const [step, setStep] = useState<'kind' | 'family' | 'slot' | 'bound'>(
    boundFamily ? 'bound' : initialEquipment ? 'slot' : 'kind',
  );
  const [kind, setKind] = useState<PickerKind | null>(initialEquipment?.kind ?? null);
  const [family, setFamily] = useState<string | null>(initialEquipment?.family ?? null);
  const pickerRef = useRef<HTMLDivElement>(null);

  const scrollTop = () =>
    requestAnimationFrame(() => pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  const goKind = () => {
    setStep('kind');
    setKind(null);
    setFamily(null);
    setBound(null);
    setFamilySearch('');
    scrollTop();
  };
  const goFamily = (k: PickerKind) => {
    setKind(k);
    setFamily(null);
    setFamilySearch('');
    setStep('family');
    scrollTop();
  };
  const goSlot = (f: string) => {
    setFamily(f);
    setStep('slot');
    scrollTop();
  };

  const searchResults = search
    ? catalog.equipment.filter((e) => e.name.includes(search) || e.family.includes(search) || e.slot.includes(search))
    : [];
  const familyTiles = kind
    ? familiesByKind[kind].filter((f) => !familySearch || f.family.includes(familySearch))
    : [];
  const slotTiles =
    kind && family ? catalog.equipment.filter((e) => e.kind === kind && e.family === family) : [];

  const equipmentTile = (eq: Equipment, primary: 'name' | 'slot') => (
    <li key={eq.id}>
      <button type="button" className="equipment slot-tile" onClick={() => onChoose(eq)}>
        <span className="equipment-name">{primary === 'slot' ? eq.slot : eq.name}</span>
        <span className="equipment-meta">
          {primary === 'slot' ? eq.name : `${eq.family} · ${kindLabel(eq.kind)} · ${eq.slot}`}
          {eq.templateId === null && <span className="badge-warn">資料未齊</span>}
        </span>
      </button>
    </li>
  );

  return (
    <div ref={pickerRef} className="equipment-picker">
      {step === 'kind' && (
        <>
          {recent && recent.entries.length > 0 && (
            <div className="recent">
              <div className="chip-row chip-scroll" aria-label="近期瀏覽">
                <span className="chip-scroll-label">近期</span>
                {recent.entries.map((r) => {
                  const eq = equipmentById.get(r.equipmentId);
                  if (!eq) return null;
                  return (
                    <button
                      key={r.equipmentId}
                      type="button"
                      className={eq.id === recent.selectedId ? 'chip active' : 'chip'}
                      aria-pressed={eq.id === recent.selectedId}
                      onClick={() => recent.onChoose(r)}
                    >
                      {eq.name}（{r.currentGrade === null ? '未製作' : `G${r.currentGrade} Lv${r.currentLevel ?? 5}`} → G{r.targetGrade} Lv{r.targetLevel ?? 5}）
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="picker-search">
            <input
              type="search"
              placeholder="搜尋裝備名／魔物／種類（捷徑）"
              aria-label="搜尋裝備"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {search ? (
            <>
              <ul className="equipment-list">
                {searchResults.slice(0, 30).map((eq) => equipmentTile(eq, 'name'))}
                {searchResults.length === 0 && (
                  <li className="empty">沒有符合的裝備（尚未收錄的裝備不會出現在這裡）</li>
                )}
              </ul>
              {searchResults.length > 30 && (
                <p className="hint">共 {searchResults.length} 件，先顯示前 30 件；多打幾個字縮小範圍。</p>
              )}
            </>
          ) : (
            <div className="kind-grid">
              {(['weapon', 'armor'] as const).map((k) => (
                <button key={k} type="button" className="kind-tile" onClick={() => goFamily(k)}>
                  <span className="kind-tile-name">{kindLabel(k)}</span>
                  <span className="equipment-meta">
                    {familiesByKind[k].length} 個家族 · {kindCounts[k]} 件
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {step === 'bound' && bound && (
        <>
          <div className="picker-nav">
            <button type="button" className="back-btn" onClick={goKind} aria-label="選其他魔物">
              ← 其他魔物
            </button>
            <nav className="breadcrumb" aria-label="選擇路徑">
              <span className="crumb current">{bound}</span>
              <span className="crumb-sep">›</span>
              <span className="crumb-hint">選武防種類</span>
            </nav>
          </div>
          {(['weapon', 'armor'] as const).map((k) => {
            const tiles = catalog.equipment.filter((e) => e.family === bound && e.kind === k);
            if (tiles.length === 0) return null;
            return (
              <div key={k}>
                <p className="picker-section-label">{kindLabel(k)}</p>
                <ul className="equipment-list">{tiles.map((eq) => equipmentTile(eq, 'slot'))}</ul>
              </div>
            );
          })}
        </>
      )}

      {step === 'family' && kind && (
        <>
          <div className="picker-nav">
            <button type="button" className="back-btn" onClick={goKind} aria-label="返回上一層">
              ← 返回
            </button>
            <nav className="breadcrumb" aria-label="選擇路徑">
              <button type="button" className="crumb" onClick={goKind}>全部</button>
              <span className="crumb-sep">›</span>
              <span className="crumb current">{kindLabel(kind)}</span>
              <span className="crumb-sep">›</span>
              <span className="crumb-hint">選魔物</span>
            </nav>
          </div>
          <div className="picker-search">
            <input
              type="search"
              placeholder="搜尋魔物名快速定位"
              aria-label="搜尋魔物"
              value={familySearch}
              onChange={(e) => setFamilySearch(e.target.value)}
            />
          </div>
          <ul className="family-grid">
            {familyTiles.map((f) => (
              <li key={f.family}>
                <button type="button" className="family-tile" onClick={() => goSlot(f.family)}>
                  <span className="family-tile-name">{f.family}</span>
                  <span className="equipment-meta">
                    {f.count} 件
                    {f.incomplete && <span className="badge-warn">資料未齊</span>}
                  </span>
                </button>
              </li>
            ))}
            {familyTiles.length === 0 && <li className="empty">沒有符合的魔物</li>}
          </ul>
        </>
      )}

      {step === 'slot' && kind && family && (
        <>
          <div className="picker-nav">
            <button type="button" className="back-btn" onClick={() => goFamily(kind)} aria-label="返回上一層">
              ← 返回
            </button>
            <nav className="breadcrumb" aria-label="選擇路徑">
              <button type="button" className="crumb" onClick={goKind}>全部</button>
              <span className="crumb-sep">›</span>
              <button type="button" className="crumb" onClick={() => goFamily(kind)}>
                {kindLabel(kind)}
              </button>
              <span className="crumb-sep">›</span>
              <span className="crumb current">{family}</span>
            </nav>
          </div>
          <ul className="equipment-list">{slotTiles.map((eq) => equipmentTile(eq, 'slot'))}</ul>
        </>
      )}
    </div>
  );
}

/* ---------------- 共用：階級選單與需求小磚 ---------------- */

interface GradeSelectsProps {
  equipment: Equipment;
  currentGrade: number | null;
  currentLevel: number | null;
  targetGrade: number;
  targetLevel: number;
  onChange: (current: number | null, curLevel: number | null, target: number, tgtLevel: number) => void;
}

function GradeSelects({ equipment, currentGrade, currentLevel, targetGrade, targetLevel, onChange }: GradeSelectsProps) {
  const gradeOptions =
    equipment.minGrade !== null
      ? Array.from({ length: equipment.maxGrade - equipment.minGrade + 1 }, (_, i) => equipment.minGrade! + i)
      : [];
  const emit = (current: number | null, curLevel: number | null, target: number, tgtLevel: number) => {
    // 目標不得低於目前：自動把目標拉到目前位置
    const pos = (g: number, l: number) => g * 5 + (l - 1);
    if (current !== null && pos(target, tgtLevel) < pos(current, curLevel ?? 5)) {
      target = current;
      tgtLevel = curLevel ?? 5;
    }
    onChange(current, current === null ? null : (curLevel ?? 5), target, tgtLevel);
  };
  return (
    <div className="grade-selects">
      <span className="grade-label">目前</span>
      <select
        aria-label="目前階級"
        value={currentGrade === null ? 'unmade' : String(currentGrade)}
        onChange={(e) => {
          const v = e.target.value;
          if (v === 'unmade') emit(null, null, targetGrade, targetLevel);
          else emit(Number(v), currentLevel ?? 5, targetGrade, targetLevel);
        }}
      >
        <option value="unmade">未製作</option>
        {gradeOptions.map((g) => (
          <option key={g} value={g}>G{g}</option>
        ))}
      </select>
      <select
        aria-label="目前等級"
        className="level-select"
        disabled={currentGrade === null}
        value={currentLevel ?? 5}
        onChange={(e) => emit(currentGrade, Number(e.target.value), targetGrade, targetLevel)}
      >
        {[1, 2, 3, 4, 5].map((l) => (
          <option key={l} value={l}>Lv{l}</option>
        ))}
      </select>
      <span aria-hidden="true">→</span>
      <span className="grade-label">目標</span>
      <select
        aria-label="目標階級"
        value={targetGrade}
        onChange={(e) => emit(currentGrade, currentLevel, Number(e.target.value), targetLevel)}
      >
        {gradeOptions.map((g) => (
          <option key={g} value={g}>G{g}</option>
        ))}
      </select>
      <select
        aria-label="目標等級"
        className="level-select"
        value={targetLevel}
        onChange={(e) => emit(currentGrade, currentLevel, targetGrade, Number(e.target.value))}
      >
        {[1, 2, 3, 4, 5].map((l) => (
          <option key={l} value={l}>Lv{l}</option>
        ))}
      </select>
    </div>
  );
}

interface RequirementTilesProps {
  rows: RequirementRow[];
  verdict: Verdict;
  commitQuantity: (materialId: string, quantity: number) => boolean;
  clearQuantity: (materialId: string) => boolean;
  onRegisterZero: (materialIds: string[]) => void;
  /** 計畫彙總：每種素材的各裝備需求明細（展開磚顯示） */
  breakdown?: Record<string, { equipmentId: string; quantity: number }[]>;
  hint?: string;
}

/** 摘要條＋未達標篩選＋兩欄小磚；規劃頁單件與計畫彙總共用，庫存只扣一次 */
function RequirementTiles({ rows, verdict, commitQuantity, clearQuantity, onRegisterZero, breakdown, hint }: RequirementTilesProps) {
  const [reqFilter, setReqFilter] = useState<'pending' | 'all' | 'insufficient' | 'unknown' | 'sufficient'>('pending');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmZero, setConfirmZero] = useState(false);

  const countBy = (s: string) => rows.filter((r) => r.status === s).length;
  const pendingCount = countBy('insufficient') + countBy('unknown');
  const visibleRows = rows.filter((r) =>
    reqFilter === 'all' ? true : reqFilter === 'pending' ? r.status !== 'sufficient' : r.status === reqFilter,
  );
  const materialRows = rows.filter((r) => r.materialId !== ZENNY_ID);
  const lackKinds = materialRows.filter((r) => r.status === 'insufficient').length;
  const unknownKinds = materialRows.filter((r) => r.status === 'unknown').length;
  const zennyRow = rows.find((r) => r.materialId === ZENNY_ID);
  const unknownIds = rows.filter((r) => r.status === 'unknown').map((r) => r.materialId);

  return (
    <>
      <div className={`req-summary verdict-${verdict}`} aria-live="polite">
        <span className="req-summary-main">
          {verdict === 'sufficient' && '素材足夠，可以升級'}
          {verdict === 'insufficient' && `素材不足 · 缺 ${lackKinds} 種`}
          {verdict === 'unknown' && `待確認 ${unknownKinds} 種${lackKinds > 0 ? ` · 缺 ${lackKinds} 種` : ''}`}
          {zennyRow && (
            <>
              {' · Z '}
              {zennyRow.status === 'sufficient' && '足夠'}
              {zennyRow.status === 'insufficient' && `差 ${zennyRow.shortage?.toLocaleString()}`}
              {zennyRow.status === 'unknown' && `待確認（需 ${zennyRow.required.toLocaleString()}）`}
            </>
          )}
        </span>
        {unknownIds.length > 0 &&
          (confirmZero ? (
            <span className="zero-confirm">
              <button
                type="button"
                className="zero-btn confirm"
                onClick={() => {
                  onRegisterZero(unknownIds);
                  setConfirmZero(false);
                }}
              >
                確認登記 {unknownIds.length} 種為 0
              </button>
              <button type="button" className="zero-btn" onClick={() => setConfirmZero(false)}>
                取消
              </button>
            </span>
          ) : (
            <button type="button" className="zero-btn" aria-label="全部登記為 0" onClick={() => setConfirmZero(true)}>
              登記為 0
            </button>
          ))}
      </div>

      <div className="chip-row chip-scroll req-filter" role="group" aria-label="素材篩選">
        {(
          [
            ['pending', `未達標 ${pendingCount}`],
            ['all', `全部 ${rows.length}`],
            ['insufficient', `不足 ${countBy('insufficient')}`],
            ['unknown', `待確認 ${countBy('unknown')}`],
            ['sufficient', `已達標 ${countBy('sufficient')}`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={reqFilter === key ? 'chip active' : 'chip'}
            aria-pressed={reqFilter === key}
            onClick={() => setReqFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {visibleRows.length === 0 ? (
        <p className="empty">{reqFilter === 'pending' ? '全部達標，沒有未達標素材。' : '此篩選下沒有素材。'}</p>
      ) : (
        <ul className="req-list">
          {visibleRows.map((row) => {
            const mat = materialById.get(row.materialId);
            const name = mat?.name ?? row.materialId;
            const expanded = expandedId === row.materialId;
            const parts = breakdown?.[row.materialId];
            return (
              <li key={row.materialId} className={expanded ? 'req-tile expanded' : 'req-tile'}>
                <button
                  type="button"
                  className="req-name-btn"
                  aria-expanded={expanded}
                  aria-label={`${name}${mat?.rarity ? `，稀有度 R${mat.rarity}` : ''}，需求 ${row.required}，${expanded ? '收合' : '展開'}明細與快速增減`}
                  title={name}
                  onClick={() => setExpandedId(expanded ? null : row.materialId)}
                >
                  <RarityBadge rarity={mat?.rarity} />
                  <span className="req-name">{name}</span>
                  <span className="req-chevron" aria-hidden="true">{expanded ? '▾' : '▸'}</span>
                </button>
                <div className="req-line">
                  <span className={`req-short status ${row.status === 'sufficient' ? 'ok' : row.status === 'insufficient' ? 'lack' : 'unknown'}`}>
                    {row.status === 'sufficient' && '達標'}
                    {row.status === 'insufficient' && `缺 ${row.shortage?.toLocaleString()}`}
                    {row.status === 'unknown' && '待確認'}
                  </span>
                  <QuantityInput
                    compact
                    label={name}
                    value={row.owned}
                    onCommit={(q) => commitQuantity(row.materialId, q)}
                    onClear={() => clearQuantity(row.materialId)}
                  />
                </div>
                {expanded && (
                  <div className="req-edit">
                    <span className="req-edit-detail">
                      <RarityBadge rarity={mat?.rarity} /> {name} · 需求 {row.required.toLocaleString()} · 持有{' '}
                      {row.owned === undefined ? '未設定' : row.owned.toLocaleString()} ·{' '}
                      {row.status === 'sufficient' && '達標'}
                      {row.status === 'insufficient' && `尚缺 ${row.shortage?.toLocaleString()}`}
                      {row.status === 'unknown' && '待確認'}
                    </span>
                    {parts && parts.length > 0 && (
                      <span className="req-breakdown">
                        {parts
                          .map((p) => `${equipmentById.get(p.equipmentId)?.name ?? p.equipmentId} ×${p.quantity.toLocaleString()}`)
                          .join(' · ')}
                      </span>
                    )}
                    <span className="req-edit-label">持有量</span>
                    <QuantityInput
                      label={name}
                      value={row.owned}
                      onCommit={(q) => commitQuantity(row.materialId, q)}
                      onClear={() => clearQuantity(row.materialId)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {hint && <p className="hint req-hint">{hint}</p>}
    </>
  );
}

/* ---------------- 裝備規劃頁 ---------------- */

function PlannerPage({ data, apply, commitQuantity, clearQuantity }: PageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentGrade, setCurrentGrade] = useState<number | null>(null);
  const [currentLevel, setCurrentLevel] = useState<number | null>(null);
  const [targetGrade, setTargetGrade] = useState(10);
  const [targetLevel, setTargetLevel] = useState(5);
  const [pickerOpen, setPickerOpen] = useState(true);
  const [pickerKey, setPickerKey] = useState(0);
  const detailRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef(false);

  const selected = equipmentById.get(selectedId ?? '') ?? null;

  const choose = (eq: Equipment, current: number | null, curLevel: number | null, target: number, tgtLevel: number) => {
    setSelectedId(eq.id);
    setCurrentGrade(current);
    setCurrentLevel(current === null ? null : (curLevel ?? 5));
    setTargetGrade(target);
    setTargetLevel(tgtLevel);
    setPickerOpen(false);
    pendingScrollRef.current = true;
    apply(
      addRecent(data, {
        equipmentId: eq.id,
        currentGrade: current,
        currentLevel: current === null ? null : (curLevel ?? 5),
        targetGrade: target,
        targetLevel: tgtLevel,
      }),
    );
    // 已選同一件時 state 可能不變、effect 不觸發，直接捲動確保有回饋
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (detailRef.current) {
          pendingScrollRef.current = false;
          detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }),
    );
  };

  // 選取後等清單縮合、詳情渲染完成，再捲到詳情頂部（近期瀏覽同樣適用）
  useEffect(() => {
    if (!pendingScrollRef.current || pickerOpen || !selectedId) return;
    pendingScrollRef.current = false;
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [selectedId, pickerOpen, currentGrade, currentLevel, targetGrade, targetLevel]);

  const reopenPicker = () => {
    setPickerKey((k) => k + 1);
    setPickerOpen(true);
  };

  const changeGrades = (current: number | null, curLevel: number | null, target: number, tgtLevel: number) => {
    if (!selected) return;
    setCurrentGrade(current);
    setCurrentLevel(current === null ? null : (curLevel ?? 5));
    setTargetGrade(target);
    setTargetLevel(tgtLevel);
    apply(
      addRecent(data, {
        equipmentId: selected.id,
        currentGrade: current,
        currentLevel: current === null ? null : (curLevel ?? 5),
        targetGrade: target,
        targetLevel: tgtLevel,
      }),
    );
  };

  const requirement = selected
    ? getRequirement(
        catalog,
        selected,
        currentGrade === null ? null : { grade: currentGrade, level: currentLevel ?? 5 },
        { grade: targetGrade, level: targetLevel },
      )
    : null;
  const evaluation = requirement ? evaluateRequirement(requirement, data.inventory) : null;

  return (
    <section aria-label="裝備規劃">
      {selected && !pickerOpen ? (
        <div className="selected-summary">
          <span className="selected-summary-name">
            {selected.name}{' '}
            <span className="equipment-meta">
              {selected.family} · {kindLabel(selected.kind)} · {selected.slot}
            </span>
          </span>
          <button type="button" className="change-equipment" onClick={reopenPicker}>
            更換裝備
          </button>
        </div>
      ) : (
        <EquipmentPicker
          key={pickerKey}
          initialEquipment={selected}
          recent={{
            entries: data.recentEquipment,
            selectedId,
            onChoose: (r) => {
              const eq = equipmentById.get(r.equipmentId);
              if (eq) choose(eq, r.currentGrade, r.currentLevel ?? 5, r.targetGrade, r.targetLevel ?? 5);
            },
          }}
          onChoose={(eq) => choose(eq, null, null, eq.maxGrade, 5)}
        />
      )}

      {selected && (
        <div className="planner-detail" ref={detailRef}>
          {selected.note && <p className="note-warn">{selected.note}</p>}
          {selected.minGrade !== null ? (
            <>
              <GradeSelects
                equipment={selected}
                currentGrade={currentGrade}
                currentLevel={currentLevel}
                targetGrade={targetGrade}
                targetLevel={targetLevel}
                onChange={changeGrades}
              />
              <AddToPlan
                key={selected.id}
                data={data}
                apply={apply}
                equipment={selected}
                item={{
                  equipmentId: selected.id,
                  currentGrade,
                  currentLevel,
                  targetGrade,
                  targetLevel,
                }}
              />
              {requirement?.status === 'invalid' && <p className="note-warn">{requirement.reason}</p>}
              {requirement?.status === 'incomplete' && (
                <p className="note-warn">資料不完整／無法可靠計算，不提供達標判斷。</p>
              )}
              {evaluation?.verdict === 'zero' && <p className="verdict ok">目前與目標相同位置，升級需求為 0。</p>}
              {evaluation && evaluation.rows.length > 0 && (
                <RequirementTiles
                  key={selected.id}
                  rows={evaluation.rows}
                  verdict={evaluation.verdict}
                  commitQuantity={commitQuantity}
                  clearQuantity={clearQuantity}
                  onRegisterZero={(ids) => apply(registerMissingAsZero(data, ids))}
                  hint={`逐級計算：需求為目前位置之後到目標位置的每一步成本加總${
                    currentGrade === null ? '，未製作含製作到最低階 Lv1 的素材' : ''
                  }。`}
                />
              )}
            </>
          ) : (
            <>
              <p className="note-warn">此裝備資料未齊，暫不可計算，也不會給出達標判斷。</p>
              <AddToPlan
                key={selected.id}
                data={data}
                apply={apply}
                equipment={selected}
                item={{
                  equipmentId: selected.id,
                  currentGrade: null,
                  currentLevel: null,
                  targetGrade: selected.maxGrade,
                  targetLevel: 5,
                }}
              />
            </>
          )}
        </div>
      )}
    </section>
  );
}

/** 裝備詳情「加入計畫」：選既有計畫或新建（綁定該魔物）加入目前階級設定 */
function AddToPlan({
  data,
  apply,
  equipment,
  item,
}: {
  data: UserData;
  apply: (next: UserData) => boolean;
  equipment: Equipment;
  item: PlanItem;
}) {
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const addTo = (plan: Plan, base: UserData) => {
    const { data: next, replaced } = upsertPlanItem(base, plan.id, item);
    apply(next);
    setOpen(false);
    setNotice(replaced ? `已更新「${plan.name}」中這件的階級` : `已加入「${plan.name}」`);
  };

  return (
    <div className="add-to-plan">
      <button
        type="button"
        className="add-to-plan-btn"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setNotice('');
        }}
      >
        ＋ 加入計畫
      </button>
      {notice && (
        <span className="plan-notice" aria-live="polite">
          {notice}
        </span>
      )}
      {open && (
        <div className="add-to-plan-panel">
          {data.plans.map((plan) => (
            <button key={plan.id} type="button" className="plan-pick-btn" onClick={() => addTo(plan, data)}>
              {plan.name}
              <span className="equipment-meta">
                {plan.family ? `${plan.family} · ` : ''}
                {plan.items.length} 件
                {plan.items.some((i) => i.equipmentId === equipment.id) ? ' · 已在計畫（更新階級）' : ''}
              </span>
            </button>
          ))}
          <button
            type="button"
            className="plan-pick-btn new"
            onClick={() => {
              const { data: withPlan, plan } = createPlan(data, { family: equipment.family });
              addTo(plan, withPlan);
            }}
          >
            新建「{equipment.family}計畫」並加入
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- 更新數量模式（計畫驅動） ---------------- */

/**
 * 更新清單快照：進入模式（或切換計畫範圍）時凍結順序，
 * 更新後 updatedAt 改變也不跳列；無計畫需求素材時 fallback 列最舊已登記。
 */
function buildUpdateSnapshot(data: UserData, planId: string | null) {
  const entries = collectPlanUpdateEntries(catalog, data.plans, data.inventory, planId ?? undefined);
  if (entries.length > 0) return { entries, fallback: false };
  return { entries: staleInventoryEntries(catalog, data.inventory), fallback: true };
}

interface UpdateRowProps {
  entry: PlanUpdateEntry;
  /** 即時庫存值（寫入後更新）；undefined = 未登記 */
  owned: number | undefined;
  updatedAt: string | null;
  changed: boolean;
  confirmed: boolean;
  isLast: boolean;
  inputRef: (el: HTMLInputElement | null) => void;
  onCommit: (quantity: number) => boolean;
  onQuick: (delta: number) => void;
  onAdvance: () => void;
}

function UpdateRow({ entry, owned, updatedAt, changed, confirmed, isLast, inputRef, onCommit, onQuick, onAdvance }: UpdateRowProps) {
  const mat = materialById.get(entry.materialId);
  const name = mat?.name ?? entry.materialId;
  const [text, setText] = useState(owned === undefined ? '' : String(owned));
  const [invalid, setInvalid] = useState(false);
  const focused = useRef(false);

  // 快捷增減／外部寫入後同步輸入框（聚焦中不覆寫）
  useEffect(() => {
    if (!focused.current) setText(owned === undefined ? '' : String(owned));
  }, [owned]);

  /** 提交輸入框總數；空白視為跳過不登記。回傳是否可前進下一列 */
  const commitText = (): boolean => {
    const parsed = parseQuantityInput(text);
    if (!parsed.ok) {
      if (parsed.reason === 'invalid') {
        setInvalid(true);
        return false;
      }
      setInvalid(false);
      return true;
    }
    setInvalid(false);
    return onCommit(parsed.value);
  };

  return (
    <li className={`update-row${confirmed ? ' confirmed' : ''}`}>
      <div className="update-row-main">
        <span className="update-name">
          <RarityBadge rarity={mat?.rarity} /> {name}
          {changed && (
            <span className="update-check" aria-label="本次已改動">
              ✓
            </span>
          )}
        </span>
        <span className="update-meta">
          {entry.required !== null && <>計畫需求 {entry.required.toLocaleString()} · </>}
          {owned === undefined ? '未登記' : `目前 ${owned.toLocaleString()}`}
          {updatedAt && <> · {fmtGroupTime(updatedAt)} 更新</>}
        </span>
        <input
          ref={inputRef}
          className="update-input"
          inputMode="numeric"
          pattern="[0-9]*"
          enterKeyHint={isLast ? 'done' : 'next'}
          aria-label={`${name} 新總數`}
          placeholder="未登記"
          value={text}
          onFocus={(e) => {
            focused.current = true;
            e.target.select();
          }}
          onChange={(e) => {
            setText(e.target.value);
            setInvalid(false);
          }}
          onBlur={() => {
            focused.current = false;
            // 失焦只提交有效輸入，不前進；空白不登記、格式錯誤恢復原值
            const parsed = parseQuantityInput(text);
            if (parsed.ok && parsed.value !== owned) onCommit(parsed.value);
            else if (!parsed.ok && parsed.reason === 'invalid') setText(owned === undefined ? '' : String(owned));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              if (commitText()) onAdvance();
            }
          }}
        />
      </div>
      <div className="update-row-actions">
        {[1, 10, 50].map((delta) => (
          <button
            key={delta}
            type="button"
            className="update-quick"
            aria-label={`${name} 增加 ${delta}`}
            onClick={() => onQuick(delta)}
          >
            +{delta}
          </button>
        ))}
        <button
          type="button"
          className="update-next"
          aria-label={isLast ? `${name} 確認並完成` : `${name} 確認並下一種`}
          onClick={() => {
            if (commitText()) onAdvance();
          }}
        >
          {isLast ? '完成' : '下一種 →'}
        </button>
      </div>
      {invalid && (
        <p className="update-invalid" role="alert">
          請輸入非負整數，或清空跳過此種。
        </p>
      )}
    </li>
  );
}

interface UpdateQuantitiesProps {
  data: UserData;
  apply: (next: UserData) => boolean;
  /** null = 全部計畫；指定計畫 id = 只更新該計畫素材 */
  initialPlanId: string | null;
  onDone: () => void;
}

/**
 * 計畫驅動更新清單：只列計畫彙總需求出現的素材＋ZENNY（去重），
 * 最後更新舊→新（未登記最前），一種一列填新總數或 +1/+10/+50 增量，
 * Enter／下一種自動跳列；寫入即時存共用庫存。
 */
function UpdateQuantitiesPage({ data, apply, initialPlanId, onDone }: UpdateQuantitiesProps) {
  const [scopePlanId, setScopePlanId] = useState<string | null>(initialPlanId);
  // 排序：預設最舊優先（未登記最前）；可切稀有度 R1→R6，已確認／改動以 materialId 記錄不遺失
  const [updateSort, setUpdateSort] = useState<'stale' | 'rarity'>('stale');
  const [snapshot, setSnapshot] = useState(() => buildUpdateSnapshot(data, initialPlanId));
  const [confirmed, setConfirmed] = useState<ReadonlySet<string>>(new Set());
  const [changed, setChanged] = useState<ReadonlySet<string>>(new Set());
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const doneRef = useRef<HTMLButtonElement>(null);

  const { entries, fallback } = snapshot;
  const displayedEntries = useMemo(
    () => (updateSort === 'rarity' ? sortUpdateEntriesByRarity(catalog, entries) : entries),
    [entries, updateSort],
  );
  const initialOwned = useMemo(
    () => new Map(entries.map((e) => [e.materialId, e.owned])),
    [entries],
  );

  const changeScope = (planId: string | null) => {
    setScopePlanId(planId);
    setSnapshot(buildUpdateSnapshot(data, planId));
    setConfirmed(new Set());
    setChanged(new Set());
    inputRefs.current = [];
  };

  const mark = (materialId: string, newValue: number) => {
    setConfirmed((prev) => new Set(prev).add(materialId));
    if (newValue !== initialOwned.get(materialId)) {
      setChanged((prev) => new Set(prev).add(materialId));
    }
  };

  const commit = (materialId: string, quantity: number): boolean => {
    const ok = apply(setInventoryQuantity(data, materialId, quantity));
    if (ok) mark(materialId, quantity);
    return ok;
  };

  const quick = (materialId: string, delta: number) => {
    const next = Math.max((data.inventory[materialId]?.quantity ?? 0) + delta, 0);
    if (apply(addInventoryQuantity(data, materialId, delta))) mark(materialId, next);
  };

  const advance = (index: number) => {
    const next = inputRefs.current[index + 1];
    if (next) {
      next.focus();
      next.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else {
      doneRef.current?.focus();
      doneRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  };

  return (
    <section aria-label="更新數量">
      <div className="update-head">
        <button type="button" className="back-btn" onClick={onDone} aria-label="結束更新並返回">
          ← 返回
        </button>
        <span className="update-title">更新數量</span>
        <span className="update-progress" aria-live="polite">
          已確認 {confirmed.size}/{entries.length}
          {changed.size > 0 && ` · 改動 ${changed.size}`}
        </span>
        <button type="button" ref={doneRef} className="change-equipment" onClick={onDone}>
          完成
        </button>
      </div>

      {data.plans.length > 0 && (
        <div className="chip-row chip-scroll" role="group" aria-label="更新範圍">
          <button
            type="button"
            className={scopePlanId === null ? 'chip active' : 'chip'}
            aria-pressed={scopePlanId === null}
            onClick={() => changeScope(null)}
          >
            全部計畫
          </button>
          {data.plans.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={scopePlanId === plan.id ? 'chip active' : 'chip'}
              aria-pressed={scopePlanId === plan.id}
              onClick={() => changeScope(plan.id)}
            >
              {plan.name}
            </button>
          ))}
        </div>
      )}

      {entries.length > 0 && (
        <div className="chip-row chip-scroll" role="group" aria-label="更新清單排序">
          <span className="chip-scroll-label">排序</span>
          <button
            type="button"
            className={updateSort === 'stale' ? 'chip active' : 'chip'}
            aria-pressed={updateSort === 'stale'}
            onClick={() => setUpdateSort('stale')}
          >
            最舊優先
          </button>
          <button
            type="button"
            className={updateSort === 'rarity' ? 'chip active' : 'chip'}
            aria-pressed={updateSort === 'rarity'}
            onClick={() => setUpdateSort('rarity')}
          >
            稀有度 R1→R6
          </button>
        </div>
      )}

      {fallback ? (
        <p className="note-warn update-fallback">
          {entries.length > 0
            ? '目前沒有計畫需求素材，先列最久沒更新的已登記素材。建立計畫後，這裡會只列計畫用得到的素材。'
            : '尚無計畫、也還沒有登記過素材。先到「計畫」建立一組計畫（例如同一隻魔物的武防），再回來更新數量最省時間。'}
        </p>
      ) : (
        <p className="hint update-hint">
          只列計畫用得到的素材，預設依最後更新舊→新排（未登記最前），可切稀有度 R1→R6。填新總數按 Enter 跳下一種，或用 +1/+10/+50 只記狩獵增量；寫入即時同步共用倉庫。
        </p>
      )}

      {entries.length > 0 && (
        <ul className="update-list">
          {displayedEntries.map((entry, index) => {
            const live = data.inventory[entry.materialId];
            return (
              <UpdateRow
                key={entry.materialId}
                entry={entry}
                owned={live?.quantity}
                updatedAt={live?.updatedAt ?? null}
                changed={changed.has(entry.materialId)}
                confirmed={confirmed.has(entry.materialId)}
                isLast={index === displayedEntries.length - 1}
                inputRef={(el) => {
                  inputRefs.current[index] = el;
                }}
                onCommit={(q) => commit(entry.materialId, q)}
                onQuick={(delta) => quick(entry.materialId, delta)}
                onAdvance={() => advance(index)}
              />
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ---------------- 計畫分頁 ---------------- */

/** 計畫彙總狀態摘要（列表磚與詳情共用計算） */
function planSummary(plan: Plan, inventory: UserData['inventory']) {
  const aggregate = aggregateRequirements(catalog, plan.items);
  const evaluation = evaluateRequirement({ status: 'ok', items: aggregate.items }, inventory);
  const materialRows = evaluation.rows.filter((r) => r.materialId !== ZENNY_ID);
  return {
    aggregate,
    evaluation,
    lackKinds: materialRows.filter((r) => r.status === 'insufficient').length,
    unknownKinds: materialRows.filter((r) => r.status === 'unknown').length,
  };
}

function PlansPage({ data, apply, commitQuantity, clearQuantity }: PageProps) {
  const [openPlanId, setOpenPlanId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createFamily, setCreateFamily] = useState('');
  // 更新數量模式：undefined = 關閉，null = 全部計畫，字串 = 單一計畫
  const [updatePlanId, setUpdatePlanId] = useState<string | null | undefined>(undefined);

  if (updatePlanId !== undefined) {
    return (
      <UpdateQuantitiesPage
        data={data}
        apply={apply}
        initialPlanId={updatePlanId}
        onDone={() => setUpdatePlanId(undefined)}
      />
    );
  }

  const openPlan = data.plans.find((p) => p.id === openPlanId) ?? null;
  if (openPlan) {
    return (
      <PlanDetail
        key={openPlan.id}
        plan={openPlan}
        data={data}
        apply={apply}
        commitQuantity={commitQuantity}
        clearQuantity={clearQuantity}
        onBack={() => setOpenPlanId(null)}
        onUpdateQuantities={() => setUpdatePlanId(openPlan.id)}
      />
    );
  }

  const create = () => {
    const { data: next, plan } = createPlan(data, {
      name: createName,
      family: createFamily || undefined,
    });
    apply(next);
    setCreateName('');
    setCreateFamily('');
    setShowCreate(false);
    setOpenPlanId(plan.id);
  };

  return (
    <section aria-label="計畫清單">
      <div className="plan-list-head">
        <span className="plan-list-title">我的計畫（{data.plans.length} 組）</span>
        <button type="button" className="add-to-plan-btn" onClick={() => setUpdatePlanId(null)}>
          更新數量
        </button>
        <button
          type="button"
          className="change-equipment"
          aria-expanded={showCreate}
          onClick={() => setShowCreate(!showCreate)}
        >
          ＋ 新增計畫
        </button>
      </div>

      {showCreate && (
        <form
          className="plan-create"
          onSubmit={(e) => {
            e.preventDefault();
            create();
          }}
        >
          <input
            type="text"
            placeholder="計畫名稱（可留空）"
            aria-label="計畫名稱"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
          />
          <select aria-label="綁定魔物（可選）" value={createFamily} onChange={(e) => setCreateFamily(e.target.value)}>
            <option value="">不綁定魔物</option>
            {allFamilies.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <button type="submit" className="change-equipment">
            建立
          </button>
          <p className="hint plan-create-hint">
            綁定魔物後，名稱預設「{createFamily || '魔物'}計畫」，加入裝備時直接進該魔物的武防種類層。
          </p>
        </form>
      )}

      {data.plans.length === 0 ? (
        <p className="empty">
          尚無計畫。新增一組，把同一隻魔物的多件武器防具加進來，彙總看總缺口；也可以在裝備詳情按「＋ 加入計畫」。
        </p>
      ) : (
        <ul className="plan-list">
          {data.plans.map((plan) => {
            const { aggregate, evaluation, lackKinds, unknownKinds } = planSummary(plan, data.inventory);
            return (
              <li key={plan.id}>
                <button type="button" className="plan-tile" onClick={() => setOpenPlanId(plan.id)}>
                  <span className="plan-tile-name">{plan.name}</span>
                  <span className="equipment-meta">
                    {plan.family ? `${plan.family} · ` : ''}
                    {plan.items.length} 件 · 更新 {fmtGroupTime(plan.updatedAt)}
                  </span>
                  <span className="plan-tile-status">
                    {plan.items.length === 0 && '尚無裝備'}
                    {plan.items.length > 0 && evaluation.verdict === 'sufficient' && (
                      <span className="status ok">素材足夠</span>
                    )}
                    {plan.items.length > 0 && evaluation.verdict === 'zero' && (
                      <span className="status ok">需求為 0</span>
                    )}
                    {plan.items.length > 0 && evaluation.verdict === 'insufficient' && (
                      <span className="status lack">缺 {lackKinds} 種素材</span>
                    )}
                    {plan.items.length > 0 && evaluation.verdict === 'unknown' && (
                      <span className="status unknown">
                        待確認 {unknownKinds} 種{lackKinds > 0 ? ` · 缺 ${lackKinds} 種` : ''}
                      </span>
                    )}
                    {aggregate.skipped.length > 0 && (
                      <span className="badge-warn">{aggregate.skipped.length} 件資料未齊未計入</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

const ITEM_STATUS_LABEL: Record<PlanItemStatus, string> = {
  ready: '素材可製作',
  done: '已達目標',
  near: '差一點',
  far: '還差很多',
  unknown: '待確認',
  incomplete: '資料未齊',
};

/** 可製作評估（計畫詳情頂部）：覆蓋率、逐件狀態統計、競合提醒、ZENNY 另列 */
function PlanAssessmentBlock({ assessment }: { assessment: PlanAssessment }) {
  const count = (s: PlanItemStatus) => assessment.items.filter((i) => i.status === s).length;
  const ready = count('ready') + count('done');
  const pct = assessment.coverage === null ? null : Math.round(assessment.coverage * 100);
  return (
    <div className="plan-assessment" aria-label="可製作評估">
      <div className="assessment-head">
        <span className="assessment-title">可製作評估</span>
        {pct !== null ? (
          <span className="assessment-pct">
            {assessment.unknownKinds > 0 ? '已登記素材覆蓋 ' : '素材覆蓋 '}
            {pct}%
          </span>
        ) : (
          <span className="assessment-pct">素材覆蓋待確認</span>
        )}
      </div>
      {pct !== null && (
        <div className="coverage-bar" role="img" aria-label={`素材覆蓋率 ${pct}%`}>
          <div className="coverage-fill" style={{ width: `${pct}%` }} />
        </div>
      )}
      <p className="assessment-counts">
        {ready > 0 && <span className="status ok">可製作 {ready} 件</span>}
        {count('near') > 0 && <span className="status near">差一點 {count('near')} 件</span>}
        {count('far') > 0 && <span className="status lack">還差很多 {count('far')} 件</span>}
        {count('unknown') > 0 && <span className="status unknown">待確認 {count('unknown')} 件</span>}
        {count('incomplete') > 0 && <span className="status unknown">資料未齊 {count('incomplete')} 件</span>}
      </p>
      {assessment.unknownKinds > 0 && (
        <p className="assessment-note">
          有 {assessment.unknownKinds} 種素材未登記數量，覆蓋率僅依已登記者計算；先按「更新數量」登記，評估才準。
        </p>
      )}
      {assessment.contentionMaterialIds.length > 0 && (
        <p className="assessment-note warn">
          注意：多件單獨看都可製作，但合計會搶同一批素材（
          {assessment.contentionMaterialIds
            .map((id) => materialById.get(id)?.name ?? id)
            .join('、')}
          ），不能同時全部製作，請挑先做的。
        </p>
      )}
      <p className="assessment-note">
        覆蓋率＝已登記素材持有量（上限計到需求）加總 ÷ 需求加總，ZENNY 不計入；
        「差一點」＝缺 ≤3 種且單件覆蓋 ≥80%。ZENNY 需要 {assessment.zenny.required.toLocaleString()}
        {assessment.zenny.owned === undefined
          ? '（未登記）'
          : `，持有 ${assessment.zenny.owned.toLocaleString()}${
              assessment.zenny.shortage ? `，缺 ${assessment.zenny.shortage.toLocaleString()}` : '，足夠'
            }`}
        。
      </p>
    </div>
  );
}

/** 狩獵建議：缺口依來源家族分組排名＋狩獵數預估區間（經驗模型，假設明示） */
function HuntingAdvice({ assessment }: { assessment: PlanAssessment }) {
  const [mode, setMode] = useState<HuntEstimateMode>('normal');
  const modeLabel: Record<HuntEstimateMode, string> = {
    conservative: '保守', normal: '一般', aggressive: '積極（破壞部位＋獎勵）',
  };
  return (
    <div className="hunting-advice" aria-label="狩獵建議">
      <h3 className="plan-aggregate-title">狩獵建議（下一步刷什麼）</h3>
      {assessment.allReady ? (
        <p className="verdict ok">素材齊全，這組計畫可以全部製作了。</p>
      ) : assessment.hunting.length === 0 ? (
        <p className="assessment-note">
          {assessment.unknownKinds > 0
            ? `尚有 ${assessment.unknownKinds} 種素材未登記，先登記數量才能判斷缺口與狩獵目標。`
            : '目前沒有素材缺口。'}
        </p>
      ) : (
        <>
          <p className="assessment-note">
            依缺口集中度排序，狩獵數為經驗預估區間（非官方掉率）：假設每隻期望取得
            R1 約 {EXPECTED_PER_HUNT[1]}、R2 約 {EXPECTED_PER_HUNT[2]}、R3 約 {EXPECTED_PER_HUNT[3]}、
            R4 約 {EXPECTED_PER_HUNT[4]}、R5 約 {EXPECTED_PER_HUNT[5]}、R6 約 {EXPECTED_PER_HUNT[6]} 個（單一種素材），
            實際受星級、部位破壞與運氣影響。通用素材不估狩獵數。
            {assessment.unknownKinds > 0 &&
              `另有 ${assessment.unknownKinds} 種未登記未納入預估，登記後可能改變。`}
          </p>
          <div className="chip-row" role="group" aria-label="預估模式">
            {(Object.keys(modeLabel) as HuntEstimateMode[]).map((m) => (
              <button key={m} type="button" className={mode === m ? 'chip active' : 'chip'}
                aria-pressed={mode === m} onClick={() => setMode(m)}>
                {modeLabel[m]}
              </button>
            ))}
          </div>
          <ol className="hunting-list">
            {assessment.hunting.map((group) => {
              const est = estimateHunts(catalog, group, mode);
              return (
              <li key={group.category} className="hunting-group">
                <div className="hunting-head">
                  <span className="hunting-name">
                    {group.isGeneric ? '通用素材（採集／精鍊等）' : group.category}
                  </span>
                  <span className="equipment-meta">
                    缺 {group.shortageKinds} 種 · 共 {group.totalShortage.toLocaleString()}
                    {est && ` · 預估約 ${est.low.toLocaleString()}–${est.high.toLocaleString()} 隻`}
                  </span>
                </div>
                <p className="hunting-shortages">
                  {group.shortages.map((s) => (
                    <span key={s.materialId} className="hunting-chip">
                      <RarityBadge rarity={materialById.get(s.materialId)?.rarity} />
                      {materialById.get(s.materialId)?.name ?? s.materialId} 缺{' '}
                      {s.shortage.toLocaleString()}
                      {est?.bottleneckMaterialId === s.materialId && '（瓶頸）'}
                    </span>
                  ))}
                </p>
              </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}

function PlanDetail({
  plan,
  data,
  apply,
  commitQuantity,
  clearQuantity,
  onBack,
  onUpdateQuantities,
}: PageProps & { plan: Plan; onBack: () => void; onUpdateQuantities: () => void }) {
  const [renaming, setRenaming] = useState(false);
  const [nameInput, setNameInput] = useState(plan.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(plan.items.length === 0);
  const [pickerKey, setPickerKey] = useState(0);
  const [notice, setNotice] = useState('');

  const { aggregate, evaluation } = planSummary(plan, data.inventory);
  const assessment = assessPlan(catalog, plan.items, data.inventory);
  const statusByEquipment = new Map(assessment.items.map((a) => [a.equipmentId, a]));
  // 裝備清單依評估排序：可製作排前（同狀態覆蓋率高者前）
  const sortedPlanItems = [...plan.items].sort((a, b) => {
    const order = new Map(assessment.items.map((x, i) => [x.equipmentId, i]));
    return (order.get(a.equipmentId) ?? 999) - (order.get(b.equipmentId) ?? 999);
  });

  const addEquipment = (eq: Equipment) => {
    const { data: next, replaced } = upsertPlanItem(data, plan.id, {
      equipmentId: eq.id,
      currentGrade: null,
      currentLevel: null,
      targetGrade: eq.maxGrade,
      targetLevel: 5,
    });
    apply(next);
    setNotice(replaced ? `「${eq.name}」已在計畫中，階級已重置為未製作 → G${eq.maxGrade} Lv5` : `已加入「${eq.name}」`);
  };

  return (
    <section aria-label={`計畫 ${plan.name}`}>
      <div className="picker-nav">
        <button type="button" className="back-btn" onClick={onBack} aria-label="返回計畫列表">
          ← 計畫列表
        </button>
        <span className="plan-detail-meta">
          {plan.family ? `${plan.family} · ` : ''}
          {plan.items.length} 件 · 更新 {fmtGroupTime(plan.updatedAt)}
        </span>
        <button type="button" className="add-to-plan-btn" onClick={onUpdateQuantities}>
          更新數量
        </button>
      </div>

      <div className="plan-detail-head">
        {renaming ? (
          <form
            className="plan-rename"
            onSubmit={(e) => {
              e.preventDefault();
              apply(renamePlan(data, plan.id, nameInput));
              setRenaming(false);
            }}
          >
            <input
              type="text"
              aria-label="計畫名稱"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              autoFocus
            />
            <button type="submit" className="zero-btn confirm">儲存</button>
            <button type="button" className="zero-btn" onClick={() => setRenaming(false)}>
              取消
            </button>
          </form>
        ) : (
          <>
            <h2 className="plan-detail-name">{plan.name}</h2>
            <button
              type="button"
              className="zero-btn"
              onClick={() => {
                setNameInput(plan.name);
                setRenaming(true);
              }}
            >
              改名
            </button>
            {confirmDelete ? (
              <span className="zero-confirm">
                <button
                  type="button"
                  className="zero-btn danger"
                  onClick={() => {
                    apply(deletePlan(data, plan.id));
                    onBack();
                  }}
                >
                  確認刪除計畫
                </button>
                <button type="button" className="zero-btn" onClick={() => setConfirmDelete(false)}>
                  取消
                </button>
              </span>
            ) : (
              <button type="button" className="zero-btn" onClick={() => setConfirmDelete(true)}>
                刪除
              </button>
            )}
            <SharePlanButton plan={plan} />
          </>
        )}
      </div>

      {plan.items.length > 0 && <PlanAssessmentBlock assessment={assessment} />}

      {plan.items.length > 0 && (
        <ul className="plan-items">
          {sortedPlanItems.map((item) => {
            const eq = equipmentById.get(item.equipmentId);
            if (!eq) {
              return (
                <li key={item.equipmentId} className="plan-item">
                  <div className="plan-item-head">
                    <span className="plan-item-name">{item.equipmentId}</span>
                    <span className="badge-warn">不在目前資料中</span>
                    <button
                      type="button"
                      className="zero-btn"
                      aria-label={`移除 ${item.equipmentId}`}
                      onClick={() => apply(removePlanItem(data, plan.id, item.equipmentId))}
                    >
                      移除
                    </button>
                  </div>
                </li>
              );
            }
            return (
              <li key={item.equipmentId} className="plan-item">
                <div className="plan-item-head">
                  <span className="plan-item-name">
                    {eq.name}{' '}
                    <span className="equipment-meta">
                      {eq.family} · {kindLabel(eq.kind)} · {eq.slot}
                    </span>
                  </span>
                  {statusByEquipment.get(item.equipmentId) && (
                    <span
                      className={`item-status status-${statusByEquipment.get(item.equipmentId)!.status}`}
                    >
                      {ITEM_STATUS_LABEL[statusByEquipment.get(item.equipmentId)!.status]}
                      {statusByEquipment.get(item.equipmentId)!.status === 'near' &&
                        `（缺 ${statusByEquipment.get(item.equipmentId)!.shortageKinds} 種）`}
                      {statusByEquipment.get(item.equipmentId)!.status === 'unknown' &&
                        `（${statusByEquipment.get(item.equipmentId)!.unknownKinds} 種未登記）`}
                    </span>
                  )}
                  <button
                    type="button"
                    className="zero-btn"
                    aria-label={`移除 ${eq.name}`}
                    onClick={() => apply(removePlanItem(data, plan.id, item.equipmentId))}
                  >
                    移除
                  </button>
                </div>
                {eq.minGrade !== null ? (
                  <GradeSelects
                    equipment={eq}
                    currentGrade={item.currentGrade}
                    currentLevel={item.currentLevel}
                    targetGrade={item.targetGrade}
                    targetLevel={item.targetLevel}
                    onChange={(current, curLevel, target, tgtLevel) =>
                      apply(
                        upsertPlanItem(data, plan.id, {
                          equipmentId: eq.id,
                          currentGrade: current,
                          currentLevel: curLevel,
                          targetGrade: target,
                          targetLevel: tgtLevel,
                        }).data,
                      )
                    }
                  />
                ) : (
                  <p className="hint plan-item-incomplete">資料未齊，暫不可計算，未計入下方彙總。</p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="add-to-plan">
        <button
          type="button"
          className="add-to-plan-btn"
          aria-expanded={pickerOpen}
          onClick={() => {
            if (!pickerOpen) setPickerKey((k) => k + 1);
            setPickerOpen(!pickerOpen);
            setNotice('');
          }}
        >
          {pickerOpen ? '完成加入' : '＋ 加入裝備'}
        </button>
        {notice && (
          <span className="plan-notice" aria-live="polite">
            {notice}
          </span>
        )}
      </div>
      {pickerOpen && (
        <EquipmentPicker key={pickerKey} boundFamily={plan.family ?? null} onChoose={addEquipment} />
      )}

      {plan.items.length === 0 ? (
        <p className="empty">計畫裡還沒有裝備，點「＋ 加入裝備」開始。</p>
      ) : (
        <div className="planner-detail plan-aggregate">
          <h3 className="plan-aggregate-title">彙總缺口（{plan.items.length} 件共用庫存只扣一次）</h3>
          {aggregate.skipped.length > 0 && (
            <p className="note-warn">
              {aggregate.skipped.length} 件資料未齊／無法計算，未計入彙總：
              {aggregate.skipped.map((s) => equipmentById.get(s.equipmentId)?.name ?? s.equipmentId).join('、')}
            </p>
          )}
          {evaluation.verdict === 'zero' && <p className="verdict ok">所有裝備目前與目標相同位置，升級需求為 0。</p>}
          {evaluation.rows.length > 0 && (
            <RequirementTiles
              key={plan.id}
              rows={evaluation.rows}
              verdict={evaluation.verdict}
              commitQuantity={commitQuantity}
              clearQuantity={clearQuantity}
              onRegisterZero={(ids) => apply(registerMissingAsZero(data, ids))}
              breakdown={aggregate.breakdown}
              hint="點素材磚展開可看各裝備需求明細；持有量編輯會同步共用倉庫。"
            />
          )}
          <HuntingAdvice assessment={assessment} />
        </div>
      )}
    </section>
  );
}

/* ---------------- 素材倉庫頁 ---------------- */

function InventoryPage({ data, apply, commitQuantity, clearQuantity }: PageProps) {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('rarity-asc');
  // 預設關：首次使用要能看到全部素材登記；登記多了再開，只看有庫存紀錄的組
  const [registeredOnly, setRegisteredOnly] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedTileId, setExpandedTileId] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  const visible = useMemo(() => {
    const list = catalog.materials.filter(
      (m) =>
        (!category || m.category === category) &&
        (!search || m.name.includes(search) || m.category.includes(search)) &&
        (!registeredOnly || data.inventory[m.id] !== undefined),
    );
    const qty = (id: string) => data.inventory[id]?.quantity;
    const sorted = [...list];
    switch (sort) {
      case 'rarity-asc': {
        const byRarity = createRarityComparator(catalog);
        sorted.sort((a, b) => byRarity(a.id, b.id));
        break;
      }
      case 'rarity-desc': {
        const byRarityDesc = createRarityComparator(catalog, true);
        sorted.sort((a, b) => byRarityDesc(a.id, b.id));
        break;
      }
      case 'qty-asc':
        sorted.sort((a, b) => (qty(a.id) ?? -1) - (qty(b.id) ?? -1));
        break;
      case 'qty-desc':
        sorted.sort((a, b) => (qty(b.id) ?? -1) - (qty(a.id) ?? -1));
        break;
      case 'unregistered-first':
        sorted.sort((a, b) => Number(qty(a.id) !== undefined) - Number(qty(b.id) !== undefined));
        break;
    }
    return sorted;
  }, [category, search, sort, registeredOnly, data.inventory]);

  const groups = categories
    .map((cat) => ({ cat, items: visible.filter((m) => m.category === cat) }))
    .filter((g) => g.items.length > 0);

  const isExpanded = (cat: string) =>
    search !== '' || category !== '' || registeredOnly || (expanded[cat] ?? false);

  if (updating) {
    return (
      <UpdateQuantitiesPage data={data} apply={apply} initialPlanId={null} onDone={() => setUpdating(false)} />
    );
  }

  return (
    <section aria-label="素材倉庫">
      <div className="inv-update-bar">
        <button type="button" className="change-equipment inv-update-btn" onClick={() => setUpdating(true)}>
          更新數量（只列計畫素材）
        </button>
        <span className="hint inv-update-hint">狩獵回來逐種確認，舊的先更新</span>
      </div>
      <div className="filters inv-filters inv-category-row">
        <select aria-label="素材分類" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">全部分類（{categories.length} 組）</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <button
          type="button"
          className={registeredOnly ? 'inv-tool-btn active' : 'inv-tool-btn'}
          aria-pressed={registeredOnly}
          onClick={() => setRegisteredOnly(!registeredOnly)}
        >
          只看已登記
        </button>
      </div>

      <div className="filters inv-filters">
        <input
          type="search"
          placeholder="搜尋素材／魔物"
          aria-label="搜尋素材"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select aria-label="排序方式" value={sort} onChange={(e) => setSort(e.target.value as SortMode)}>
          <option value="rarity-asc">稀有度 R1→R6</option>
          <option value="rarity-desc">稀有度 R6→R1</option>
          <option value="unregistered-first">未登記優先</option>
          <option value="qty-asc">持有量少→多</option>
          <option value="qty-desc">持有量多→少</option>
        </select>
        {(search || category) && (
          <button
            type="button"
            className="inv-tool-btn"
            aria-label="清除搜尋／篩選"
            title="清除搜尋／篩選"
            onClick={() => { setSearch(''); setCategory(''); }}
          >
            ✕
          </button>
        )}
        <button
          type="button"
          className="inv-tool-btn"
          aria-label="全部展開"
          title="全部展開"
          onClick={() => setExpanded(Object.fromEntries(categories.map((c) => [c, true])))}
        >
          全展
        </button>
        <button
          type="button"
          className="inv-tool-btn"
          aria-label="全部收合"
          title="全部收合"
          onClick={() => setExpanded(Object.fromEntries(categories.map((c) => [c, false])))}
        >
          全收
        </button>
      </div>

      {groups.length === 0 && (
        <p className="empty">{registeredOnly && !search && !category ? '尚無已登記素材，關閉「只看已登記」開始登記' : '沒有符合的素材'}</p>
      )}
      {groups.map(({ cat, items }) => {
        // 分組條統計以該組全部素材為準（不受搜尋篩選影響），一眼看出哪組資料舊了
        const stats = groupInventoryStats(
          catalog.materials.filter((m) => m.category === cat).map((m) => m.id),
          data.inventory,
        );
        return (
          <div key={cat} className="material-group">
            <button
              type="button"
              className="group-header"
              aria-expanded={isExpanded(cat)}
              aria-label={`${cat}，已登記 ${stats.registered}/${stats.total} 種，${
                stats.lastUpdatedAt ? `最後更新 ${fmtFullTime(stats.lastUpdatedAt)}` : '未登記'
              }，${isExpanded(cat) ? '收合' : '展開'}`}
              onClick={() => setExpanded({ ...expanded, [cat]: !isExpanded(cat) })}
            >
              <span className="group-name">{cat}</span>
              <span className="group-count">已登記 {stats.registered}/{stats.total} 種</span>
              <span className="group-updated">
                {stats.lastUpdatedAt ? `更新 ${fmtGroupTime(stats.lastUpdatedAt)}` : '未登記'}
              </span>
              <span aria-hidden="true">{isExpanded(cat) ? '▾' : '▸'}</span>
            </button>
            {isExpanded(cat) && (
              <ul className="inv-list">
                {items.map((m) => {
                  const entry = data.inventory[m.id];
                  const tileExpanded = expandedTileId === m.id;
                  return (
                    <li key={m.id} className={tileExpanded ? 'inv-tile expanded' : 'inv-tile'}>
                      <button
                        type="button"
                        className="inv-name-btn"
                        aria-expanded={tileExpanded}
                        aria-label={`${m.name}${m.rarity ? `，稀有度 R${m.rarity}` : ''}，${entry ? `持有 ${entry.quantity}` : '未登記'}，${
                          tileExpanded ? '收合' : '展開'
                        }明細與快速增減`}
                        title={m.name}
                        onClick={() => setExpandedTileId(tileExpanded ? null : m.id)}
                      >
                        <span className="inv-name">{m.name}</span>
                        <span className="req-chevron" aria-hidden="true">{tileExpanded ? '▾' : '▸'}</span>
                      </button>
                      <div className="inv-line">
                        <span className="inv-rarity">
                          <RarityBadge rarity={m.rarity} />
                        </span>
                        <QuantityInput
                          compact
                          placeholder="未登記"
                          label={m.name}
                          value={entry?.quantity}
                          onCommit={(q) => commitQuantity(m.id, q)}
                          onClear={() => clearQuantity(m.id)}
                        />
                      </div>
                      {tileExpanded && (
                        <div className="req-edit">
                          <span className="req-edit-detail">
                            <RarityBadge rarity={m.rarity} /> {m.name} ·{' '}
                            {entry ? `最後更新 ${fmtFullTime(entry.updatedAt)}` : '未登記'}
                          </span>
                          <span className="req-edit-label">持有量</span>
                          <QuantityInput
                            placeholder="未登記"
                            label={m.name}
                            value={entry?.quantity}
                            onCommit={(q) => commitQuantity(m.id, q)}
                            onClear={() => clearQuantity(m.id)}
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
      <p className="hint">「未登記」代表尚未登記，與「0（已確認沒有）」不同；計算缺口時未登記會顯示待確認。</p>
    </section>
  );
}

/* ---------------- 設定／資料管理 ---------------- */

function SettingsSection({ data, apply }: { data: UserData; apply: (next: UserData) => boolean }) {
  const [pending, setPending] = useState<ImportResult | null>(null);
  const [message, setMessage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mhnow-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onFile = async (file: File) => {
    setMessage('');
    setPending(parseImportText(await file.text()));
  };

  return (
    <section className="settings" aria-label="設定與資料管理">
      <h2>設定／資料管理</h2>
      <p className="hint">
        本機資料最後修改：{fmtTime(data.lastModifiedAt)} · 已登記素材 {Object.keys(data.inventory).length} 種 ·
        近期瀏覽 {data.recentEquipment.length} 件 · 計畫 {data.plans.length} 組
      </p>
      <div className="settings-actions">
        <button type="button" onClick={exportJson}>匯出 JSON 備份</button>
        <button type="button" onClick={() => fileRef.current?.click()}>匯入 JSON</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          aria-label="選擇要匯入的 JSON 檔案"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void onFile(file);
            e.target.value = '';
          }}
        />
      </div>
      {pending && !pending.ok && (
        <p className="note-warn" role="alert">匯入失敗：{pending.reason}。既有資料未更動。</p>
      )}
      {pending?.ok && (
        <div className="import-confirm">
          <p>
            匯入摘要：素材紀錄 {pending.summary.inventoryCount} 種、近期瀏覽 {pending.summary.recentCount} 件、
            計畫 {pending.summary.planCount} 組、備份時間 {fmtTime(pending.summary.lastModifiedAt)}。
            匯入將覆蓋目前本機資料，確定嗎？
          </p>
          <div className="settings-actions">
            <button
              type="button"
              onClick={() => {
                const ok = apply(pending.data);
                setPending(null);
                setMessage(ok ? '匯入完成' : '匯入後本機儲存失敗，請先匯出備份再重試');
              }}
            >
              確認覆蓋匯入
            </button>
            <button type="button" onClick={() => setPending(null)}>取消</button>
          </div>
        </div>
      )}
      {message && <p aria-live="polite">{message}</p>}
    </section>
  );
}

/** 計畫分享：內容編碼進 URL hash，不經伺服器、不含庫存數量 */
function SharePlanButton({ plan }: { plan: Plan }) {
  const [msg, setMsg] = useState('');
  const shareUrl = () => `${window.location.origin}${window.location.pathname}${encodeSharedPlan(plan)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setMsg('分享連結已複製（不含你的庫存數量）');
    } catch {
      setMsg('複製失敗，請手動複製網址列連結');
    }
  };
  const share = async () => {
    try {
      await navigator.share({ title: `MHNow 計畫：${plan.name}`, url: shareUrl() });
    } catch { /* 使用者取消 */ }
  };
  return (
    <span className="share-plan">
      <button type="button" className="zero-btn" onClick={copy}>複製分享連結</button>
      {typeof navigator !== 'undefined' && 'share' in navigator && (
        <button type="button" className="zero-btn" onClick={share}>分享</button>
      )}
      {msg && <span className="equipment-meta" aria-live="polite">{msg}</span>}
    </span>
  );
}

/** 開啟分享連結的預覽：顯示裝備與總需求，一鍵複製為我的計畫 */
function SharedPlanPreview({ shared, onCopy, onDismiss }: {
  shared: DecodedSharedPlan; onCopy: () => void; onDismiss: () => void;
}) {
  const aggregate = aggregateRequirements(catalog, shared.items);
  const gradeLabel = (g: number | null, l: number | null) =>
    g === null ? '未製作' : `G${g} Lv${l ?? 5}`;
  return (
    <section className="shared-preview" aria-label="分享計畫預覽">
      <h2>分享計畫：{shared.name}</h2>
      <p className="assessment-note">
        {shared.family ? `${shared.family} · ` : ''}{shared.items.length} 件裝備（不含分享者的庫存數量）
        {shared.unknownEquipmentIds.length > 0 &&
          `；有 ${shared.unknownEquipmentIds.length} 件裝備在此版本資料中不存在，已略過`}
      </p>
      <ul className="shared-items">
        {shared.items.map((item) => (
          <li key={item.equipmentId}>
            {equipmentById.get(item.equipmentId)?.name ?? item.equipmentId}
            <span className="equipment-meta">
              {' '}{gradeLabel(item.currentGrade, item.currentLevel)} → G{item.targetGrade} Lv{item.targetLevel}
            </span>
          </li>
        ))}
      </ul>
      <p className="hunting-shortages">
        {aggregate.items.map((r) => (
          <span key={r.materialId} className="hunting-chip">
            <RarityBadge rarity={materialById.get(r.materialId)?.rarity} />
            {materialById.get(r.materialId)?.name ?? r.materialId} 共 {r.quantity.toLocaleString()}
          </span>
        ))}
      </p>
      <div className="settings-actions">
        <button type="button" className="zero-btn confirm" onClick={onCopy}>複製為我的計畫</button>
        <button type="button" className="zero-btn" onClick={onDismiss}>關閉</button>
      </div>
    </section>
  );
}

/** 錯誤回報：GitHub Issue 預填連結或複製回報文字，不自動送出任何資料 */
function ReportProblem() {
  const [msg, setMsg] = useState('');
  const reportText = [
    '【MHNow 裝備規劃問題回報】',
    'App 版本：2026.12.24-2',
    `資料版本：${catalog.version}（${catalog.updatedAt}）`,
    '問題類型：（數據錯誤／功能異常／建議）',
    '發生頁面：',
    '問題描述：',
    '預期結果：',
  ].join('\n');
  const issueUrl =
    'https://github.com/joelee2017/mhnow-equipment-planner/issues/new' +
    `?title=${encodeURIComponent('[回報] ')}&body=${encodeURIComponent(reportText)}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText);
      setMsg('回報文字已複製，可貼到社群');
    } catch {
      setMsg('複製失敗');
    }
  };
  return (
    <p className="report-problem">
      <a href={issueUrl} target="_blank" rel="noreferrer">回報問題（GitHub Issue）</a>
      {' · '}
      <button type="button" className="link-btn" onClick={copy}>複製回報文字</button>
      {msg && <span aria-live="polite"> {msg}</span>}
    </p>
  );
}
