import type { Catalog, Equipment, GradeLevel, InventoryEntry, Plan, PlanItem } from './types';

export const ZENNY_ID = 'zenny';

/**
 * 素材顯示排序：稀有度 R1→R6，同稀有度依 catalog 順序穩定排列；
 * 無稀有度者（ZENNY）排最後。倉庫預設、規劃頁與計畫彙總小磚共用。
 */
export function createRarityComparator(
  catalog: Catalog,
  descending = false,
): (aId: string, bId: string) => number {
  const order = new Map(catalog.materials.map((m, i) => [m.id, i]));
  const rarity = new Map(catalog.materials.map((m) => [m.id, m.rarity ?? 99]));
  return (aId, bId) => {
    if (aId === bId) return 0;
    if (aId === ZENNY_ID) return 1;
    if (bId === ZENNY_ID) return -1;
    const diff = (rarity.get(aId) ?? 99) - (rarity.get(bId) ?? 99);
    if (diff !== 0) return descending ? -diff : diff;
    return (order.get(aId) ?? 999) - (order.get(bId) ?? 999);
  };
}

export type RequirementResult =
  | { status: 'ok'; items: { materialId: string; quantity: number }[] }
  | { status: 'incomplete'; reason: string }
  | { status: 'invalid'; reason: string };

/**
 * 逐級（階級+Lv）累積需求。
 * current: null = 未製作（從 steps[0] 製作到最低階 Lv1 算起）；
 * 位置 pos = (grade - minGrade) × 5 + (level - 1)，steps[pos] 為到達該狀態的成本，
 * 需求 = 目前位置之後到目標位置的 steps 加總；相同位置需求為 0。
 */
export function getRequirement(
  catalog: Catalog,
  equipment: Equipment,
  current: GradeLevel | null,
  target: GradeLevel,
): RequirementResult {
  if (!equipment.templateId || equipment.minGrade === null) {
    return { status: 'incomplete', reason: '資料未齊，無法可靠計算' };
  }
  const template = catalog.templates.find((t) => t.id === equipment.templateId);
  if (!template) return { status: 'incomplete', reason: '成本模板缺失，無法可靠計算' };
  const isValidPos = (p: GradeLevel) =>
    Number.isInteger(p.grade) &&
    p.grade >= equipment.minGrade! &&
    p.grade <= equipment.maxGrade &&
    Number.isInteger(p.level) &&
    p.level >= 1 &&
    p.level <= 5;
  if (!isValidPos(target)) return { status: 'invalid', reason: '目標階級／等級超出可用範圍' };
  if (current !== null && !isValidPos(current)) {
    return { status: 'invalid', reason: '目前階級／等級超出可用範圍' };
  }
  const pos = (p: GradeLevel) => (p.grade - equipment.minGrade!) * 5 + (p.level - 1);
  const targetPos = pos(target);
  const currentPos = current === null ? -1 : pos(current);
  if (targetPos < currentPos) return { status: 'invalid', reason: '目標不得低於目前狀態' };
  if (targetPos === currentPos) return { status: 'ok', items: [] };
  const totals = new Map<string, number>();
  for (let k = currentPos + 1; k <= targetPos; k++) {
    const step = template.steps[k];
    if (!step) return { status: 'incomplete', reason: '逐級成本資料缺失，無法可靠計算' };
    for (const c of step.cost) totals.set(c.materialId, (totals.get(c.materialId) ?? 0) + c.quantity);
    if (step.zenny > 0) totals.set(ZENNY_ID, (totals.get(ZENNY_ID) ?? 0) + step.zenny);
  }
  // 稀有度 R1→R6 排序，ZENNY 排最後
  const byRarity = createRarityComparator(catalog);
  const items = [...totals.entries()]
    .map(([materialId, quantity]) => ({ materialId, quantity }))
    .sort((a, b) => byRarity(a.materialId, b.materialId));
  return { status: 'ok', items };
}

export interface AggregateResult {
  /** 所有可計算裝備的素材總需求加總（ZENNY 在最後） */
  items: { materialId: string; quantity: number }[];
  /** 每種素材由哪幾件裝備各需要多少（展開明細用） */
  breakdown: Record<string, { equipmentId: string; quantity: number }[]>;
  /** 資料未齊／階級不合法而未計入彙總的裝備（呼叫端必須提示，不可假裝已包含） */
  skipped: { equipmentId: string; reason: string }[];
}

/**
 * 多件裝備需求彙總：逐件 getRequirement 後同素材加總。
 * 缺口判斷交給 evaluateRequirement 對彙總結果做一次，共用庫存只扣一次。
 */
export function aggregateRequirements(catalog: Catalog, items: PlanItem[]): AggregateResult {
  const totals = new Map<string, number>();
  const breakdown: AggregateResult['breakdown'] = {};
  const skipped: AggregateResult['skipped'] = [];
  for (const item of items) {
    const equipment = catalog.equipment.find((e) => e.id === item.equipmentId);
    if (!equipment) {
      skipped.push({ equipmentId: item.equipmentId, reason: '裝備不在目前資料中' });
      continue;
    }
    const req = getRequirement(
      catalog,
      equipment,
      item.currentGrade === null ? null : { grade: item.currentGrade, level: item.currentLevel ?? 5 },
      { grade: item.targetGrade, level: item.targetLevel },
    );
    if (req.status !== 'ok') {
      skipped.push({ equipmentId: item.equipmentId, reason: req.reason });
      continue;
    }
    for (const r of req.items) {
      totals.set(r.materialId, (totals.get(r.materialId) ?? 0) + r.quantity);
      (breakdown[r.materialId] ??= []).push({ equipmentId: item.equipmentId, quantity: r.quantity });
    }
  }
  const byRarity = createRarityComparator(catalog);
  const aggregated = [...totals.entries()]
    .map(([materialId, quantity]) => ({ materialId, quantity }))
    .sort((a, b) => byRarity(a.materialId, b.materialId));
  return { items: aggregated, breakdown, skipped };
}

export interface RequirementRow {
  materialId: string;
  required: number;
  /** undefined = 未設定（待確認），與 0 不同 */
  owned: number | undefined;
  /** 未設定時為 null，不顯示確定缺口 */
  shortage: number | null;
  status: 'sufficient' | 'insufficient' | 'unknown';
}

export type Verdict = 'sufficient' | 'insufficient' | 'unknown' | 'incomplete' | 'zero';

export function evaluateRequirement(
  requirement: RequirementResult,
  inventory: Record<string, InventoryEntry>,
): { rows: RequirementRow[]; verdict: Verdict } {
  if (requirement.status !== 'ok') return { rows: [], verdict: 'incomplete' };
  if (requirement.items.length === 0) return { rows: [], verdict: 'zero' };
  const rows: RequirementRow[] = requirement.items.map((item) => {
    const entry = inventory[item.materialId];
    if (!entry) {
      return { materialId: item.materialId, required: item.quantity, owned: undefined, shortage: null, status: 'unknown' };
    }
    const shortage = Math.max(item.quantity - entry.quantity, 0);
    return {
      materialId: item.materialId,
      required: item.quantity,
      owned: entry.quantity,
      shortage,
      status: shortage === 0 ? 'sufficient' : 'insufficient',
    };
  });
  // 只要有未登記素材，就不給確定結論
  if (rows.some((r) => r.status === 'unknown')) return { rows, verdict: 'unknown' };
  return { rows, verdict: rows.every((r) => r.status === 'sufficient') ? 'sufficient' : 'insufficient' };
}

/** 解析數量輸入：只接受非負安全整數；空白不是 0 */
export function parseQuantityInput(
  text: string,
): { ok: true; value: number } | { ok: false; reason: 'blank' | 'invalid' } {
  const trimmed = text.trim();
  if (trimmed === '') return { ok: false, reason: 'blank' };
  if (!/^\d+$/.test(trimmed)) return { ok: false, reason: 'invalid' };
  const value = Number(trimmed);
  if (!Number.isSafeInteger(value)) return { ok: false, reason: 'invalid' };
  return { ok: true, value };
}

/* ---------------- 計畫驅動更新清單 ---------------- */

export interface PlanUpdateEntry {
  materialId: string;
  /** 計畫彙總需求；fallback（無計畫）時為 null */
  required: number | null;
  /** undefined = 未登記（與 0 不同） */
  owned: number | undefined;
  /** 最後更新時間 ISO；未登記為 null */
  updatedAt: string | null;
}

/**
 * 更新清單排序：未登記最前，其餘最後更新時間舊→新（最舊的先更新），
 * 同時間依 catalog 素材順序穩定排列。
 */
function sortUpdateEntries(
  catalog: Catalog,
  entries: PlanUpdateEntry[],
): PlanUpdateEntry[] {
  const order = new Map(catalog.materials.map((m, i) => [m.id, i]));
  return [...entries].sort((a, b) => {
    if ((a.updatedAt === null) !== (b.updatedAt === null)) return a.updatedAt === null ? -1 : 1;
    if (a.updatedAt !== null && b.updatedAt !== null) {
      const diff = Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
      if (diff !== 0) return diff;
    }
    return (order.get(a.materialId) ?? 999) - (order.get(b.materialId) ?? 999);
  });
}

/**
 * 更新清單改依稀有度 R1→R6 排序（ZENNY 最後），供排序切換用；
 * 不改原陣列，已確認／改動狀態以 materialId 記錄，切換不遺失進度。
 */
export function sortUpdateEntriesByRarity(
  catalog: Catalog,
  entries: PlanUpdateEntry[],
): PlanUpdateEntry[] {
  const byRarity = createRarityComparator(catalog);
  return [...entries].sort((a, b) => byRarity(a.materialId, b.materialId));
}

const toUpdateEntry = (
  materialId: string,
  required: number | null,
  inventory: Record<string, InventoryEntry>,
): PlanUpdateEntry => {
  const entry = inventory[materialId];
  return {
    materialId,
    required,
    owned: entry?.quantity,
    updatedAt: entry?.updatedAt ?? null,
  };
};

/**
 * 計畫驅動更新清單：所有計畫（或指定單一計畫）彙總需求中出現的素材＋ZENNY，去重。
 * 需求量為各計畫裝備需求加總；資料未齊裝備不計入（與彙總一致）。
 */
export function collectPlanUpdateEntries(
  catalog: Catalog,
  plans: Plan[],
  inventory: Record<string, InventoryEntry>,
  planId?: string,
): PlanUpdateEntry[] {
  const selected = planId ? plans.filter((p) => p.id === planId) : plans;
  const items = selected.flatMap((p) => p.items);
  if (items.length === 0) return [];
  const aggregate = aggregateRequirements(catalog, items);
  return sortUpdateEntries(
    catalog,
    aggregate.items.map((item) => toUpdateEntry(item.materialId, item.quantity, inventory)),
  );
}

/**
 * 無計畫（或計畫無需求素材）時的 fallback：已登記素材中最舊的先列，
 * 讓使用者至少能刷新最久沒更新的數量。
 */
export function staleInventoryEntries(
  catalog: Catalog,
  inventory: Record<string, InventoryEntry>,
  limit = 30,
): PlanUpdateEntry[] {
  const known = new Set(catalog.materials.map((m) => m.id));
  const entries = Object.keys(inventory)
    .filter((id) => known.has(id))
    .map((id) => toUpdateEntry(id, null, inventory));
  return sortUpdateEntries(catalog, entries).slice(0, limit);
}

/* ---------------- 可製作評估＋狩獵建議 ---------------- */

/** 「差一點」門檻：缺的素材種類 ≤ 3 且單件素材覆蓋率 ≥ 80%（UI 必須明示） */
export const NEAR_MAX_SHORTAGE_KINDS = 3;
export const NEAR_MIN_COVERAGE = 0.8;

export type PlanItemStatus = 'ready' | 'done' | 'near' | 'far' | 'unknown' | 'incomplete';

export interface PlanItemAssessment {
  equipmentId: string;
  status: PlanItemStatus;
  /** 單件素材覆蓋率 0–1（僅依已登記者計算）；無已登記素材或需求為 0 時為 null */
  coverage: number | null;
  /** 已登記但不足的素材種類數 */
  shortageKinds: number;
  /** 未登記的素材種類數 */
  unknownKinds: number;
}

export interface HuntingGroup {
  /** 來源家族（素材 category）；通用素材為「通用素材」 */
  category: string;
  isGeneric: boolean;
  /** 缺口素材（R1→R6 排序） */
  shortages: { materialId: string; shortage: number }[];
  shortageKinds: number;
  totalShortage: number;
}

export interface PlanAssessment {
  /**
   * 素材覆蓋率 0–1：Σ min(持有, 需求) / Σ 需求，僅計已登記素材、ZENNY 不計入。
   * 有未登記者時這只是「已登記部分」的覆蓋率，呼叫端必須標示待確認種類數，
   * 不可當作整體完成度。無已登記素材或需求為 0 時為 null。
   */
  coverage: number | null;
  unknownKinds: number;
  shortageKinds: number;
  /** ZENNY 另列（不計入覆蓋率與可製作判定） */
  zenny: { required: number; owned: number | undefined; shortage: number | null };
  /** 逐件狀態（單獨看該件 vs 共用庫存），已排序：可製作/已達目標 → 差一點 → 待確認 → 還差很多 → 資料未齊 */
  items: PlanItemAssessment[];
  /**
   * 競合提醒：多件「單獨看可製作」合計需求超過庫存的素材 id 清單。
   * 非空表示不能同時全做，UI 必須提醒，不要誤導。
   */
  contentionMaterialIds: string[];
  /** 狩獵建議：缺口依來源家族分組，魔物組依缺口種類→總缺口量排名，通用素材組排最後 */
  hunting: HuntingGroup[];
  /** 素材全部足夠且無未登記（可全部製作） */
  allReady: boolean;
}

const GENERIC_CATEGORY = '通用素材';

/** 覆蓋率：僅已登記素材列，Σ min(持有,需求)/Σ需求；無已登記列回 null */
function coverageOf(rows: RequirementRow[]): number | null {
  const registered = rows.filter((r) => r.owned !== undefined);
  const required = registered.reduce((s, r) => s + r.required, 0);
  if (required === 0) return null;
  const covered = registered.reduce((s, r) => s + Math.min(r.owned!, r.required), 0);
  return covered / required;
}

const STATUS_ORDER: Record<PlanItemStatus, number> = {
  ready: 0,
  done: 0,
  near: 1,
  unknown: 2,
  far: 3,
  incomplete: 4,
};

/**
 * 計畫可製作評估＋狩獵建議。
 * 可製作判定以素材為準（ZENNY 另列不擋判定，UI 明示）。
 * 逐件狀態是「單獨看」；多件合計超過庫存時以 contentionMaterialIds 提醒。
 * 狩獵建議只依缺口集中度排序，沒有掉率數據、不估「還要刷幾隻」。
 */
export function assessPlan(
  catalog: Catalog,
  items: PlanItem[],
  inventory: Record<string, InventoryEntry>,
): PlanAssessment {
  const aggregate = aggregateRequirements(catalog, items);
  const evaluation = evaluateRequirement({ status: 'ok', items: aggregate.items }, inventory);
  const materialRows = evaluation.rows.filter((r) => r.materialId !== ZENNY_ID);
  const zennyRow = evaluation.rows.find((r) => r.materialId === ZENNY_ID);

  // 逐件評估（單獨看）
  const itemAssessments: PlanItemAssessment[] = items.map((item) => {
    const equipment = catalog.equipment.find((e) => e.id === item.equipmentId);
    if (!equipment) {
      return { equipmentId: item.equipmentId, status: 'incomplete', coverage: null, shortageKinds: 0, unknownKinds: 0 };
    }
    const req = getRequirement(
      catalog,
      equipment,
      item.currentGrade === null ? null : { grade: item.currentGrade, level: item.currentLevel ?? 5 },
      { grade: item.targetGrade, level: item.targetLevel },
    );
    if (req.status !== 'ok') {
      return { equipmentId: item.equipmentId, status: 'incomplete', coverage: null, shortageKinds: 0, unknownKinds: 0 };
    }
    const rows = evaluateRequirement(req, inventory).rows.filter((r) => r.materialId !== ZENNY_ID);
    if (rows.length === 0) {
      return { equipmentId: item.equipmentId, status: 'done', coverage: null, shortageKinds: 0, unknownKinds: 0 };
    }
    const shortageKinds = rows.filter((r) => r.status === 'insufficient').length;
    const unknownKinds = rows.filter((r) => r.status === 'unknown').length;
    const coverage = coverageOf(rows);
    let status: PlanItemStatus;
    if (unknownKinds > 0) status = 'unknown';
    else if (shortageKinds === 0) status = 'ready';
    else if (
      shortageKinds <= NEAR_MAX_SHORTAGE_KINDS &&
      coverage !== null &&
      coverage >= NEAR_MIN_COVERAGE
    )
      status = 'near';
    else status = 'far';
    return { equipmentId: item.equipmentId, status, coverage, shortageKinds, unknownKinds };
  });
  const sortedItems = [...itemAssessments].sort((a, b) => {
    const diff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    if (diff !== 0) return diff;
    // 同狀態覆蓋率高者排前（差一點先看到最接近的）
    return (b.coverage ?? -1) - (a.coverage ?? -1);
  });

  // 競合：單獨看可製作的多件，合計需求是否超過庫存
  const readyIds = new Set(
    itemAssessments.filter((a) => a.status === 'ready').map((a) => a.equipmentId),
  );
  let contentionMaterialIds: string[] = [];
  if (readyIds.size >= 2) {
    const readyAggregate = aggregateRequirements(
      catalog,
      items.filter((i) => readyIds.has(i.equipmentId)),
    );
    contentionMaterialIds = readyAggregate.items
      .filter((r) => r.materialId !== ZENNY_ID)
      .filter((r) => (inventory[r.materialId]?.quantity ?? 0) < r.quantity)
      .map((r) => r.materialId);
  }

  // 狩獵建議：缺口依來源家族分組
  const categoryById = new Map(catalog.materials.map((m) => [m.id, m.category]));
  const groups = new Map<string, HuntingGroup>();
  for (const row of materialRows) {
    if (row.status !== 'insufficient' || row.shortage === null) continue;
    const category = categoryById.get(row.materialId) ?? GENERIC_CATEGORY;
    let group = groups.get(category);
    if (!group) {
      group = {
        category,
        isGeneric: category === GENERIC_CATEGORY,
        shortages: [],
        shortageKinds: 0,
        totalShortage: 0,
      };
      groups.set(category, group);
    }
    group.shortages.push({ materialId: row.materialId, shortage: row.shortage });
    group.shortageKinds += 1;
    group.totalShortage += row.shortage;
  }
  const byRarity = createRarityComparator(catalog);
  const hunting = [...groups.values()]
    .map((g) => ({
      ...g,
      shortages: [...g.shortages].sort((a, b) => byRarity(a.materialId, b.materialId)),
    }))
    .sort((a, b) => {
      if (a.isGeneric !== b.isGeneric) return a.isGeneric ? 1 : -1;
      if (b.shortageKinds !== a.shortageKinds) return b.shortageKinds - a.shortageKinds;
      return b.totalShortage - a.totalShortage;
    });

  const unknownKinds = materialRows.filter((r) => r.status === 'unknown').length;
  const shortageKinds = materialRows.filter((r) => r.status === 'insufficient').length;
  return {
    coverage: coverageOf(materialRows),
    unknownKinds,
    shortageKinds,
    zenny: {
      required: zennyRow?.required ?? 0,
      owned: zennyRow?.owned,
      shortage: zennyRow?.shortage ?? null,
    },
    items: sortedItems,
    contentionMaterialIds,
    hunting,
    allReady: materialRows.length > 0 && unknownKinds === 0 && shortageKinds === 0,
  };
}

/* ---------------- 狩獵數預估 ---------------- */
/**
 * 掉落數據查證（2026-12-24）：mhn.quest data chunk 有 drop-rate 表
 * （依星級 1–9 的報酬稀有度機率，如 8 星 R1 67.8%…R6 1.2%），
 * 但沒有「每種素材每隻期望量」、部位破壞與數量倍率數據；
 * ludens 亦無掉落表。故採經驗區間模型：假設每隻狩獵對「某一種」
 * 素材的期望取得量依稀有度如下（一般檔），區間以期望量 ×1.4（順）
 * 與 ×0.65（不順）換算，絕不呈現單一精確隻數。假設必須明示於 UI。
 */
export const EXPECTED_PER_HUNT: Record<number, number> = {
  1: 2.5, 2: 1.2, 3: 0.6, 4: 0.35, 5: 0.18, 6: 0.08,
};
export type HuntEstimateMode = 'conservative' | 'normal' | 'aggressive';
export const HUNT_MODE_MULTIPLIER: Record<HuntEstimateMode, number> = {
  conservative: 0.7, // 少破壞部位、無獎勵加成
  normal: 1,
  aggressive: 1.6, // 積極破壞部位＋獎勵加成
};

export interface HuntEstimate {
  /** 預估狩獵數區間 [低, 高]，皆為整數隻 */
  low: number;
  high: number;
  /** 瓶頸素材 id（期望隻數最高者，決定區間） */
  bottleneckMaterialId: string;
}

/** 依缺口估狩獵數區間；通用素材與無稀有度者不估。無可估缺口回 null */
export function estimateHunts(
  catalog: Catalog,
  group: HuntingGroup,
  mode: HuntEstimateMode = 'normal',
): HuntEstimate | null {
  if (group.isGeneric) return null;
  const rarityById = new Map(catalog.materials.map((m) => [m.id, m.rarity]));
  const mult = HUNT_MODE_MULTIPLIER[mode];
  let bottleneck: string | null = null;
  let maxExpected = 0;
  for (const s of group.shortages) {
    const rarity = rarityById.get(s.materialId);
    if (!rarity || !EXPECTED_PER_HUNT[rarity]) continue;
    const expected = s.shortage / (EXPECTED_PER_HUNT[rarity] * mult);
    if (expected > maxExpected) { maxExpected = expected; bottleneck = s.materialId; }
  }
  if (!bottleneck) return null;
  return {
    low: Math.max(1, Math.ceil(maxExpected / 1.4)),
    high: Math.max(1, Math.ceil(maxExpected / 0.65)),
    bottleneckMaterialId: bottleneck,
  };
}
