export interface Material {
  id: string;
  name: string;
  /** 稀有度 R1–R6；查不到為 null（顯示未知，不編造） */
  rarity: number | null;
  /** 分類標籤：魔物名或「通用素材」 */
  category: string;
  /** 素材來源（可多個） */
  sources: string[];
}

export interface GradeCost {
  grade: number;
  /** 該階 Lv1–Lv5 合計（含升階）；最低階包含製作 */
  cost: { materialId: string; quantity: number }[];
  zenny: number;
}

/** 成本模板：魔物家族 × 裝備類別（武器／防具每部位） */
export interface CostTemplate {
  id: string;
  family: string;
  kind: 'weapon' | 'armor';
  grades: GradeCost[];
  source: string;
  verifiedAt: string;
}

export interface Equipment {
  id: string;
  name: string;
  family: string;
  kind: 'weapon' | 'armor';
  /** 武器種類或防具部位 */
  slot: string;
  /** 對應成本模板；null = 資料未齊、不可計算 */
  templateId: string | null;
  minGrade: number | null;
  maxGrade: number;
  note?: string;
}

export interface Catalog {
  version: string;
  updatedAt: string;
  sourceNote: string;
  materials: Material[];
  templates: CostTemplate[];
  equipment: Equipment[];
}

export interface InventoryEntry {
  quantity: number;
  updatedAt: string;
}

export interface RecentEntry {
  equipmentId: string;
  /** null = 未製作；數字 = 已完成階級 */
  currentGrade: number | null;
  targetGrade: number;
  viewedAt: string;
}

export interface UserData {
  schemaVersion: 1;
  inventory: Record<string, InventoryEntry>;
  recentEquipment: RecentEntry[];
  lastModifiedAt: string;
}

export const emptyUserData = (now = new Date().toISOString()): UserData => ({
  schemaVersion: 1,
  inventory: {},
  recentEquipment: [],
  lastModifiedAt: now,
});
