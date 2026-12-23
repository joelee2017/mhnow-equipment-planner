import { emptyUserData, type RecentEntry, type UserData } from './types';

export const RECENT_LIMIT = 10;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isValidDateString = (v: unknown): v is string =>
  typeof v === 'string' && !Number.isNaN(Date.parse(v));

const isNonNegativeSafeInt = (v: unknown): v is number =>
  typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;

/** 設定庫存（覆蓋值）；回傳新 UserData，不改原物件 */
export function setInventoryQuantity(
  data: UserData,
  materialId: string,
  quantity: number,
  now = new Date().toISOString(),
): UserData {
  if (!isNonNegativeSafeInt(quantity)) throw new Error('數量必須是非負整數');
  return {
    ...data,
    inventory: { ...data.inventory, [materialId]: { quantity, updatedAt: now } },
    lastModifiedAt: now,
  };
}

/** 批次登記：只把未登記的素材登記為 0，已登記的不動 */
export function registerMissingAsZero(
  data: UserData,
  materialIds: string[],
  now = new Date().toISOString(),
): UserData {
  const inventory = { ...data.inventory };
  let changed = false;
  for (const id of materialIds) {
    if (!(id in inventory)) {
      inventory[id] = { quantity: 0, updatedAt: now };
      changed = true;
    }
  }
  if (!changed) return data;
  return { ...data, inventory, lastModifiedAt: now };
}

export interface GroupInventoryStats {
  /** 已登記（有 inventory entry，含 0）種數 */
  registered: number;
  total: number;
  /** 該組素材 updatedAt 最大值（ISO）；無任何登記為 null */
  lastUpdatedAt: string | null;
}

/** 分組統計：已登記種數與最後更新時間（倉庫頁分組條顯示用） */
export function groupInventoryStats(
  materialIds: string[],
  inventory: UserData['inventory'],
): GroupInventoryStats {
  let registered = 0;
  let lastUpdatedAt: string | null = null;
  for (const id of materialIds) {
    const entry = inventory[id];
    if (!entry) continue;
    registered += 1;
    if (lastUpdatedAt === null || Date.parse(entry.updatedAt) > Date.parse(lastUpdatedAt)) {
      lastUpdatedAt = entry.updatedAt;
    }
  }
  return { registered, total: materialIds.length, lastUpdatedAt };
}

/** 清除紀錄 → 回到未設定（不是 0） */
export function clearInventoryEntry(
  data: UserData,
  materialId: string,
  now = new Date().toISOString(),
): UserData {
  const inventory = { ...data.inventory };
  delete inventory[materialId];
  return { ...data, inventory, lastModifiedAt: now };
}

/** 近期瀏覽：同裝備更新條件並移至最前，最多 10 件不同裝備 */
export function addRecent(
  data: UserData,
  entry: Omit<RecentEntry, 'viewedAt'>,
  now = new Date().toISOString(),
): UserData {
  const rest = data.recentEquipment.filter((r) => r.equipmentId !== entry.equipmentId);
  return {
    ...data,
    recentEquipment: [{ ...entry, viewedAt: now }, ...rest].slice(0, RECENT_LIMIT),
    lastModifiedAt: now,
  };
}

export type ImportResult =
  | { ok: true; data: UserData; summary: { inventoryCount: number; recentCount: number; lastModifiedAt: string } }
  | { ok: false; reason: string };

/** 驗證匯入 JSON；任何錯誤都回傳失敗，呼叫端不得更動既有資料 */
export function validateImport(raw: unknown): ImportResult {
  if (!isRecord(raw)) return { ok: false, reason: '檔案內容不是 JSON 物件' };
  if (raw.schemaVersion !== 1) return { ok: false, reason: `不支援的 schemaVersion：${String(raw.schemaVersion)}` };
  if (!isRecord(raw.inventory)) return { ok: false, reason: 'inventory 格式錯誤' };
  const inventory: UserData['inventory'] = {};
  for (const [id, entry] of Object.entries(raw.inventory)) {
    if (!isRecord(entry) || !isNonNegativeSafeInt(entry.quantity) || !isValidDateString(entry.updatedAt)) {
      return { ok: false, reason: `素材 ${id} 的紀錄格式錯誤（數量須為非負整數）` };
    }
    inventory[id] = { quantity: entry.quantity, updatedAt: entry.updatedAt };
  }
  if (!Array.isArray(raw.recentEquipment)) return { ok: false, reason: 'recentEquipment 格式錯誤' };
  const isLevel = (v: unknown): v is number =>
    typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5;
  const recent: RecentEntry[] = [];
  for (const r of raw.recentEquipment) {
    if (
      !isRecord(r) ||
      typeof r.equipmentId !== 'string' ||
      !(r.currentGrade === null || isNonNegativeSafeInt(r.currentGrade)) ||
      !isNonNegativeSafeInt(r.targetGrade) ||
      // Lv 欄位為逐級版新增；舊資料沒有，視為 Lv5（舊版目前=已完成該階、目標=升滿該階）
      !(r.currentLevel === undefined || r.currentLevel === null || isLevel(r.currentLevel)) ||
      !(r.targetLevel === undefined || isLevel(r.targetLevel)) ||
      !isValidDateString(r.viewedAt)
    ) {
      return { ok: false, reason: '近期瀏覽紀錄格式錯誤' };
    }
    const currentGrade = r.currentGrade as number | null;
    recent.push({
      equipmentId: r.equipmentId,
      currentGrade,
      currentLevel:
        currentGrade === null ? null : isLevel(r.currentLevel) ? r.currentLevel : 5,
      targetGrade: r.targetGrade,
      targetLevel: isLevel(r.targetLevel) ? r.targetLevel : 5,
      viewedAt: r.viewedAt,
    });
  }
  if (!isValidDateString(raw.lastModifiedAt)) return { ok: false, reason: 'lastModifiedAt 格式錯誤' };
  const data: UserData = {
    schemaVersion: 1,
    inventory,
    recentEquipment: recent.slice(0, RECENT_LIMIT),
    lastModifiedAt: raw.lastModifiedAt,
  };
  return {
    ok: true,
    data,
    summary: {
      inventoryCount: Object.keys(inventory).length,
      recentCount: data.recentEquipment.length,
      lastModifiedAt: data.lastModifiedAt,
    },
  };
}

export function parseImportText(text: string): ImportResult {
  try {
    return validateImport(JSON.parse(text));
  } catch {
    return { ok: false, reason: 'JSON 解析失敗' };
  }
}

/** 從 localStorage 讀回的原始值還原；損壞時回傳空資料（不丟例外） */
export function restoreUserData(raw: string | null): UserData {
  if (!raw) return emptyUserData();
  const result = parseImportText(raw);
  return result.ok ? result.data : emptyUserData();
}
