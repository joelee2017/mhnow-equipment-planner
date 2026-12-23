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
