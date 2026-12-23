import type { Catalog, Equipment, InventoryEntry } from './types';

export const ZENNY_ID = 'zenny';

export type RequirementResult =
  | { status: 'ok'; items: { materialId: string; quantity: number }[] }
  | { status: 'incomplete'; reason: string }
  | { status: 'invalid'; reason: string };

/**
 * 階級對階級累積需求。
 * currentGrade: null = 未製作（從最低階含製作算起）；數字 = 已完成該階。
 * 需求 = (currentGrade, targetGrade] 各階成本加總；相同階級需求為 0。
 */
export function getRequirement(
  catalog: Catalog,
  equipment: Equipment,
  currentGrade: number | null,
  targetGrade: number,
): RequirementResult {
  if (!equipment.templateId || equipment.minGrade === null) {
    return { status: 'incomplete', reason: '資料未齊，無法可靠計算' };
  }
  const template = catalog.templates.find((t) => t.id === equipment.templateId);
  if (!template) return { status: 'incomplete', reason: '成本模板缺失，無法可靠計算' };
  if (!Number.isInteger(targetGrade) || targetGrade < equipment.minGrade || targetGrade > equipment.maxGrade) {
    return { status: 'invalid', reason: '目標階級超出可用範圍' };
  }
  if (currentGrade !== null) {
    if (!Number.isInteger(currentGrade) || currentGrade < equipment.minGrade || currentGrade > equipment.maxGrade) {
      return { status: 'invalid', reason: '目前階級超出可用範圍' };
    }
    if (targetGrade < currentGrade) return { status: 'invalid', reason: '目標階級不得低於目前階級' };
    if (targetGrade === currentGrade) return { status: 'ok', items: [] };
  }
  const from = currentGrade === null ? equipment.minGrade : currentGrade + 1;
  const totals = new Map<string, number>();
  for (let g = from; g <= targetGrade; g++) {
    const gradeCost = template.grades.find((gc) => gc.grade === g);
    if (!gradeCost) return { status: 'incomplete', reason: `${g} 階成本資料缺失，無法可靠計算` };
    for (const c of gradeCost.cost) totals.set(c.materialId, (totals.get(c.materialId) ?? 0) + c.quantity);
    if (gradeCost.zenny > 0) totals.set(ZENNY_ID, (totals.get(ZENNY_ID) ?? 0) + gradeCost.zenny);
  }
  // ZENNY 排最後，其餘依 catalog 素材順序
  const order = new Map(catalog.materials.map((m, i) => [m.id, i]));
  const items = [...totals.entries()]
    .map(([materialId, quantity]) => ({ materialId, quantity }))
    .sort((a, b) => (order.get(a.materialId) ?? 999) - (order.get(b.materialId) ?? 999));
  return { status: 'ok', items };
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
