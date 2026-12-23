import { useEffect, useMemo, useRef, useState } from 'react';
import { catalog } from './data/catalog';
import { evaluateRequirement, getRequirement, ZENNY_ID } from './domain/calc';
import {
  addRecent,
  clearInventoryEntry,
  groupInventoryStats,
  parseImportText,
  registerMissingAsZero,
  setInventoryQuantity,
  type ImportResult,
} from './domain/userData';
import type { Equipment, UserData } from './domain/types';
import { loadUserData, saveUserData } from './storage';
import { QuantityInput } from './components/QuantityInput';

const materialById = new Map(catalog.materials.map((m) => [m.id, m]));
const categories = [...new Set(catalog.materials.map((m) => m.category))];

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

type Page = 'planner' | 'inventory';
type SortMode = 'default' | 'rarity-asc' | 'rarity-desc' | 'qty-asc' | 'qty-desc' | 'unregistered-first';

export default function App() {
  const [page, setPage] = useState<Page>('planner');
  const [data, setData] = useState<UserData>(() => loadUserData());
  const [saveError, setSaveError] = useState(false);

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
        {page === 'planner' ? (
          <PlannerPage data={data} apply={apply} commitQuantity={commitQuantity} clearQuantity={clearQuantity} />
        ) : (
          <InventoryPage data={data} commitQuantity={commitQuantity} clearQuantity={clearQuantity} />
        )}
        <SettingsSection data={data} apply={apply} />
      </main>

      <footer className="app-footer">
        <p>
          非官方粉絲工具，與遊戲營運方無隸屬或認可關係。資料版本 {catalog.version}（{catalog.updatedAt}）。
          {catalog.sourceNote}
        </p>
        <p>庫存以你登記的資料為準，不會自動同步遊戲內數量；清除站點資料或換裝置前請先匯出 JSON。</p>
        <p>App 版本 2026.12.23-11</p>
      </footer>
    </div>
  );
}

/* ---------------- 裝備規劃頁 ---------------- */

interface PageProps {
  data: UserData;
  apply: (next: UserData) => boolean;
  commitQuantity: (materialId: string, quantity: number) => boolean;
  clearQuantity: (materialId: string) => boolean;
}

function PlannerPage({ data, apply, commitQuantity, clearQuantity }: PageProps) {
  const [search, setSearch] = useState('');
  const [familySearch, setFamilySearch] = useState('');
  const [pickerStep, setPickerStep] = useState<'kind' | 'family' | 'slot'>('kind');
  const [pickerKind, setPickerKind] = useState<PickerKind | null>(null);
  const [pickerFamily, setPickerFamily] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currentGrade, setCurrentGrade] = useState<number | null>(null);
  const [currentLevel, setCurrentLevel] = useState<number | null>(null);
  const [targetGrade, setTargetGrade] = useState(10);
  const [targetLevel, setTargetLevel] = useState(5);
  const [pickerOpen, setPickerOpen] = useState(true);
  const [reqFilter, setReqFilter] = useState<'pending' | 'all' | 'insufficient' | 'unknown' | 'sufficient'>('pending');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmZero, setConfirmZero] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef(false);

  const searchResults = search
    ? catalog.equipment.filter(
        (e) => e.name.includes(search) || e.family.includes(search) || e.slot.includes(search),
      )
    : [];
  const familyTiles = pickerKind
    ? familiesByKind[pickerKind].filter((f) => !familySearch || f.family.includes(familySearch))
    : [];
  const slotTiles =
    pickerKind && pickerFamily
      ? catalog.equipment.filter((e) => e.kind === pickerKind && e.family === pickerFamily)
      : [];
  const selected = catalog.equipment.find((e) => e.id === selectedId) ?? null;

  const scrollPickerTop = () =>
    requestAnimationFrame(() =>
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  const goKind = () => {
    setPickerStep('kind');
    setPickerKind(null);
    setPickerFamily(null);
    setFamilySearch('');
    scrollPickerTop();
  };
  const goFamily = (kind: PickerKind) => {
    setPickerKind(kind);
    setPickerFamily(null);
    setFamilySearch('');
    setPickerStep('family');
    scrollPickerTop();
  };
  const goSlot = (family: string) => {
    setPickerFamily(family);
    setPickerStep('slot');
    scrollPickerTop();
  };

  const choose = (
    eq: Equipment,
    current: number | null,
    curLevel: number | null,
    target: number,
    tgtLevel: number,
  ) => {
    setSelectedId(eq.id);
    setCurrentGrade(current);
    setCurrentLevel(current === null ? null : (curLevel ?? 5));
    setTargetGrade(target);
    setTargetLevel(tgtLevel);
    setPickerOpen(false);
    setExpandedId(null);
    setConfirmZero(false);
    pendingScrollRef.current = true;
    apply(addRecent(data, { equipmentId: eq.id, currentGrade: current, currentLevel: current === null ? null : (curLevel ?? 5), targetGrade: target, targetLevel: tgtLevel }));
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
    // 回到已選裝備的種類層（同家族換種類最快），麵包屑可一鍵跳回上層或首頁
    if (selected) {
      setPickerKind(selected.kind);
      setPickerFamily(selected.family);
      setPickerStep('slot');
    } else {
      setPickerStep('kind');
      setPickerKind(null);
      setPickerFamily(null);
    }
    setSearch('');
    setFamilySearch('');
    setPickerOpen(true);
    scrollPickerTop();
  };

  const changeGrades = (
    current: number | null,
    curLevel: number | null,
    target: number,
    tgtLevel: number,
  ) => {
    if (!selected) return;
    // 目標不得低於目前：自動把目標拉到目前位置
    const pos = (g: number, l: number) => g * 5 + (l - 1);
    if (current !== null && pos(target, tgtLevel) < pos(current, curLevel ?? 5)) {
      target = current;
      tgtLevel = curLevel ?? 5;
    }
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

  const rows = evaluation?.rows ?? [];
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

  const gradeOptions = selected && selected.minGrade !== null
    ? Array.from({ length: selected.maxGrade - selected.minGrade + 1 }, (_, i) => selected.minGrade! + i)
    : [];

  return (
    <section aria-label="裝備規劃">
      {data.recentEquipment.length > 0 && (!selected || pickerOpen) && pickerStep === 'kind' && (
        <div className="recent">
          <div className="chip-row chip-scroll" aria-label="近期瀏覽">
            <span className="chip-scroll-label">近期</span>
            {data.recentEquipment.map((r) => {
              const eq = catalog.equipment.find((e) => e.id === r.equipmentId);
              if (!eq) return null;
              return (
                <button
                  key={r.equipmentId}
                  type="button"
                  className={eq.id === selectedId ? 'chip active' : 'chip'}
                  aria-pressed={eq.id === selectedId}
                  onClick={() => choose(eq, r.currentGrade, r.currentLevel ?? 5, r.targetGrade, r.targetLevel ?? 5)}
                >
                  {eq.name}（{r.currentGrade === null ? '未製作' : `G${r.currentGrade} Lv${r.currentLevel ?? 5}`} → G{r.targetGrade} Lv{r.targetLevel ?? 5}）
                </button>
              );
            })}
          </div>
        </div>
      )}

      {selected && !pickerOpen ? (
        <div className="selected-summary">
          <span className="selected-summary-name">
            {selected.name}{' '}
            <span className="equipment-meta">
              {selected.family} · {selected.kind === 'weapon' ? '武器' : '防具'} · {selected.slot}
            </span>
          </span>
          <button type="button" className="change-equipment" onClick={reopenPicker}>
            更換裝備
          </button>
        </div>
      ) : (
      <div ref={pickerRef} className="equipment-picker">
        {pickerStep === 'kind' && (
          <>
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
                  {searchResults.slice(0, 30).map((eq) => (
                    <li key={eq.id}>
                      <button
                        type="button"
                        className={eq.id === selectedId ? 'equipment active' : 'equipment'}
                        onClick={() => choose(eq, null, null, eq.maxGrade, 5)}
                      >
                        <span className="equipment-name">{eq.name}</span>
                        <span className="equipment-meta">
                          {eq.family} · {kindLabel(eq.kind)} · {eq.slot}
                          {eq.templateId === null && <span className="badge-warn">資料未齊</span>}
                        </span>
                      </button>
                    </li>
                  ))}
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
                {(['weapon', 'armor'] as const).map((kind) => (
                  <button key={kind} type="button" className="kind-tile" onClick={() => goFamily(kind)}>
                    <span className="kind-tile-name">{kindLabel(kind)}</span>
                    <span className="equipment-meta">
                      {familiesByKind[kind].length} 個家族 · {kindCounts[kind]} 件
                    </span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {pickerStep === 'family' && pickerKind && (
          <>
            <div className="picker-nav">
              <button type="button" className="back-btn" onClick={goKind} aria-label="返回上一層">
                ← 返回
              </button>
              <nav className="breadcrumb" aria-label="選擇路徑">
                <button type="button" className="crumb" onClick={goKind}>全部</button>
                <span className="crumb-sep">›</span>
                <span className="crumb current">{kindLabel(pickerKind)}</span>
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

        {pickerStep === 'slot' && pickerKind && pickerFamily && (
          <>
            <div className="picker-nav">
              <button
                type="button"
                className="back-btn"
                onClick={() => goFamily(pickerKind)}
                aria-label="返回上一層"
              >
                ← 返回
              </button>
              <nav className="breadcrumb" aria-label="選擇路徑">
                <button type="button" className="crumb" onClick={goKind}>全部</button>
                <span className="crumb-sep">›</span>
                <button type="button" className="crumb" onClick={() => goFamily(pickerKind)}>
                  {kindLabel(pickerKind)}
                </button>
                <span className="crumb-sep">›</span>
                <span className="crumb current">{pickerFamily}</span>
              </nav>
            </div>
            <ul className="equipment-list">
              {slotTiles.map((eq) => (
                <li key={eq.id}>
                  <button
                    type="button"
                    className={eq.id === selectedId ? 'equipment slot-tile active' : 'equipment slot-tile'}
                    onClick={() => choose(eq, null, null, eq.maxGrade, 5)}
                  >
                    <span className="equipment-name">{eq.slot}</span>
                    <span className="equipment-meta">
                      {eq.name}
                      {eq.templateId === null && <span className="badge-warn">資料未齊</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      )}

      {selected && (
        <div className="planner-detail" ref={detailRef}>
          {selected.note && <p className="note-warn">{selected.note}</p>}
          {selected.minGrade !== null ? (
            <>
              <div className="grade-selects">
                <span className="grade-label">目前</span>
                <select aria-label="目前階級"
                  value={currentGrade === null ? 'unmade' : String(currentGrade)}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === 'unmade') changeGrades(null, null, targetGrade, targetLevel);
                    else changeGrades(Number(v), currentLevel ?? 5, targetGrade, targetLevel);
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
                  onChange={(e) => changeGrades(currentGrade, Number(e.target.value), targetGrade, targetLevel)}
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
                  onChange={(e) => changeGrades(currentGrade, currentLevel, Number(e.target.value), targetLevel)}
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>G{g}</option>
                  ))}
                </select>
                <select
                  aria-label="目標等級"
                  className="level-select"
                  value={targetLevel}
                  onChange={(e) => changeGrades(currentGrade, currentLevel, targetGrade, Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((l) => (
                    <option key={l} value={l}>Lv{l}</option>
                  ))}
                </select>
              </div>
              {requirement?.status === 'invalid' && <p className="note-warn">{requirement.reason}</p>}
              {requirement?.status === 'incomplete' && (
                <p className="note-warn">資料不完整／無法可靠計算，不提供達標判斷。</p>
              )}
              {evaluation?.verdict === 'zero' && <p className="verdict ok">目前與目標相同位置，升級需求為 0。</p>}
              {evaluation && evaluation.rows.length > 0 && (
                <>
                  <div className={`req-summary verdict-${evaluation.verdict}`} aria-live="polite">
                    <span className="req-summary-main">
                      {evaluation.verdict === 'sufficient' && '素材足夠，可以升級'}
                      {evaluation.verdict === 'insufficient' && `素材不足 · 缺 ${lackKinds} 種`}
                      {evaluation.verdict === 'unknown' &&
                        `待確認 ${unknownKinds} 種${lackKinds > 0 ? ` · 缺 ${lackKinds} 種` : ''}`}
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
                              apply(registerMissingAsZero(data, unknownIds));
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
                        <button
                          type="button"
                          className="zero-btn"
                          aria-label="全部登記為 0"
                          onClick={() => setConfirmZero(true)}
                        >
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
                    <p className="empty">
                      {reqFilter === 'pending' ? '全部達標，沒有未達標素材。' : '此篩選下沒有素材。'}
                    </p>
                  ) : (
                    <ul className="req-list">
                      {visibleRows.map((row) => {
                        const mat = materialById.get(row.materialId);
                        const name = mat?.name ?? row.materialId;
                        const expanded = expandedId === row.materialId;
                        return (
                          <li key={row.materialId} className={expanded ? 'req-tile expanded' : 'req-tile'}>
                            <button
                              type="button"
                              className="req-name-btn"
                              aria-expanded={expanded}
                              aria-label={`${name}，需求 ${row.required}，${expanded ? '收合' : '展開'}明細與快速增減`}
                              title={name}
                              onClick={() => setExpandedId(expanded ? null : row.materialId)}
                            >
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
                                  {name} · 需求 {row.required.toLocaleString()} · 持有{' '}
                                  {row.owned === undefined ? '未設定' : row.owned.toLocaleString()} ·{' '}
                                  {row.status === 'sufficient' && '達標'}
                                  {row.status === 'insufficient' && `尚缺 ${row.shortage?.toLocaleString()}`}
                                  {row.status === 'unknown' && '待確認'}
                                </span>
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
                  <p className="hint req-hint">
                    逐級計算：需求為目前位置之後到目標位置的每一步成本加總
                    {currentGrade === null ? '，未製作含製作到最低階 Lv1 的素材' : ''}。
                  </p>
                </>
              )}
            </>
          ) : (
            <p className="note-warn">此裝備資料未齊，暫不可計算，也不會給出達標判斷。</p>
          )}
        </div>
      )}
    </section>
  );
}

/* ---------------- 素材倉庫頁 ---------------- */

function InventoryPage({ data, commitQuantity, clearQuantity }: Omit<PageProps, 'apply'>) {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortMode>('default');
  // 預設關：首次使用要能看到全部素材登記；登記多了再開，只看有庫存紀錄的組
  const [registeredOnly, setRegisteredOnly] = useState(false);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [expandedTileId, setExpandedTileId] = useState<string | null>(null);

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
      case 'rarity-asc':
        sorted.sort((a, b) => (a.rarity ?? 99) - (b.rarity ?? 99));
        break;
      case 'rarity-desc':
        sorted.sort((a, b) => (b.rarity ?? -1) - (a.rarity ?? -1));
        break;
      case 'qty-asc':
        sorted.sort((a, b) => (qty(a.id) ?? -1) - (qty(b.id) ?? -1));
        break;
      case 'qty-desc':
        sorted.sort((a, b) => (qty(b.id) ?? -1) - (qty(a.id) ?? -1));
        break;
      case 'unregistered-first':
        sorted.sort((a, b) => Number(qty(a.id) !== undefined) - Number(qty(b.id) !== undefined));
        break;
      default:
        break;
    }
    return sorted;
  }, [category, search, sort, registeredOnly, data.inventory]);

  const groups = categories
    .map((cat) => ({ cat, items: visible.filter((m) => m.category === cat) }))
    .filter((g) => g.items.length > 0);

  const isExpanded = (cat: string) =>
    search !== '' || category !== '' || registeredOnly || (expanded[cat] ?? false);

  return (
    <section aria-label="素材倉庫">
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
          <option value="default">預設排序</option>
          <option value="unregistered-first">未登記優先</option>
          <option value="rarity-asc">稀有度低→高</option>
          <option value="rarity-desc">稀有度高→低</option>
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
                        aria-label={`${m.name}，${entry ? `持有 ${entry.quantity}` : '未登記'}，${
                          tileExpanded ? '收合' : '展開'
                        }明細與快速增減`}
                        title={m.name}
                        onClick={() => setExpandedTileId(tileExpanded ? null : m.id)}
                      >
                        <span className="inv-name">{m.name}</span>
                        <span className="req-chevron" aria-hidden="true">{tileExpanded ? '▾' : '▸'}</span>
                      </button>
                      <div className="inv-line">
                        <span className="inv-rarity">{m.rarity === null ? '稀有度未知' : `R${m.rarity}`}</span>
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
                            {m.name} · {m.rarity === null ? '稀有度未知' : `R${m.rarity}`} ·{' '}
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
        近期瀏覽 {data.recentEquipment.length} 件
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
            備份時間 {fmtTime(pending.summary.lastModifiedAt)}。匯入將覆蓋目前本機資料，確定嗎？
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
