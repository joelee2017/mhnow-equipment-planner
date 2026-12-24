import type { Catalog, Plan, PlanItem } from './types';

/** 分享計畫內容：只含計畫本身，不含庫存數量（個人資料預設不分享） */
export interface SharedPlan {
  v: 1;
  name: string;
  family?: string;
  items: PlanItem[];
}

const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (s: string): string => {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

/** 計畫 → URL hash 片段（#plan=...），不經伺服器 */
export function encodeSharedPlan(plan: Plan): string {
  const shared: SharedPlan = {
    v: 1,
    name: plan.name,
    ...(plan.family ? { family: plan.family } : {}),
    items: plan.items,
  };
  return `#plan=${toBase64Url(JSON.stringify(shared))}`;
}

export interface DecodedSharedPlan {
  name: string;
  family?: string;
  /** 已知裝備的項目 */
  items: PlanItem[];
  /** 未知裝備 id（資料版本不同），略過並回報 */
  unknownEquipmentIds: string[];
}

const validGrade = (g: unknown): g is number =>
  typeof g === 'number' && Number.isInteger(g) && g >= 1 && g <= 10;
const validLevel = (l: unknown): l is number =>
  typeof l === 'number' && Number.isInteger(l) && l >= 1 && l <= 5;

/** 解析分享 hash；格式錯誤回 null，未知裝備 id 容錯略過 */
export function decodeSharedPlan(hash: string, catalog: Catalog): DecodedSharedPlan | null {
  const match = hash.match(/#plan=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(fromBase64Url(match[1]));
  } catch {
    return null;
  }
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.v !== 1 || typeof obj.name !== 'string' || !Array.isArray(obj.items)) return null;
  const known = new Set(catalog.equipment.map((e) => e.id));
  const items: PlanItem[] = [];
  const unknownEquipmentIds: string[] = [];
  for (const entry of obj.items) {
    if (!entry || typeof entry !== 'object') continue;
    const it = entry as Record<string, unknown>;
    if (typeof it.equipmentId !== 'string' || !validGrade(it.targetGrade)) continue;
    if (!known.has(it.equipmentId)) { unknownEquipmentIds.push(it.equipmentId); continue; }
    items.push({
      equipmentId: it.equipmentId,
      currentGrade: validGrade(it.currentGrade) ? it.currentGrade : null,
      currentLevel: validLevel(it.currentLevel) ? it.currentLevel : null,
      targetGrade: it.targetGrade,
      targetLevel: validLevel(it.targetLevel) ? it.targetLevel : 5,
    });
  }
  return {
    name: obj.name.slice(0, 60) || '分享計畫',
    ...(typeof obj.family === 'string' ? { family: obj.family } : {}),
    items,
    unknownEquipmentIds,
  };
}

/** 同名計畫避讓：名稱已存在時加「（2）」「（3）」… */
export function uniquePlanName(name: string, existing: string[]): string {
  if (!existing.includes(name)) return name;
  let n = 2;
  while (existing.includes(`${name}（${n}）`)) n += 1;
  return `${name}（${n}）`;
}
