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

export interface StepCost {
  /** 到達該狀態（階級+Lv）的成本；steps[0] 為製作到最低階 Lv1 */
  cost: { materialId: string; quantity: number }[];
  zenny: number;
}

/** 成本模板：魔物家族 × 裝備類別（武器／防具每部位），逐級 Lv1–Lv5 */
export interface CostTemplate {
  id: string;
  family: string;
  kind: 'weapon' | 'armor';
  /** 起始階級；steps 長度 = (11 - minGrade) × 5，依序為到達各階 Lv1–Lv5 的成本 */
  minGrade: number;
  steps: StepCost[];
  source: string;
  verifiedAt: string;
}

/** 裝備狀態位置：階級 + 階內等級 Lv1–Lv5 */
export interface GradeLevel {
  grade: number;
  level: number;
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
  /** null = 未製作；數字 = 目前階級 */
  currentGrade: number | null;
  /** 目前階內等級 Lv1–Lv5；未製作時為 null。舊資料無此欄位時視為 Lv5（舊版「已完成該階」） */
  currentLevel: number | null;
  targetGrade: number;
  /** 目標階內等級 Lv1–Lv5。舊資料無此欄位時視為 Lv5（舊版「升滿該階」） */
  targetLevel: number;
  viewedAt: string;
}

/** 計畫清單中的一件裝備與其目前→目標位置 */
export interface PlanItem {
  equipmentId: string;
  /** null = 未製作 */
  currentGrade: number | null;
  /** 未製作時為 null */
  currentLevel: number | null;
  targetGrade: number;
  targetLevel: number;
}

/** 一組計畫清單：通常一隻魔物多種武防混合彙總；可選綁定魔物家族 */
export interface Plan {
  id: string;
  name: string;
  /** 綁定的魔物家族；未綁定為 undefined（加入裝備時選擇器預設該家族） */
  family?: string;
  items: PlanItem[];
  createdAt: string;
  updatedAt: string;
}

export interface UserData {
  schemaVersion: 1;
  inventory: Record<string, InventoryEntry>;
  recentEquipment: RecentEntry[];
  /** 多組計畫清單；舊資料無此欄位時視為空清單 */
  plans: Plan[];
  lastModifiedAt: string;
}

export const emptyUserData = (now = new Date().toISOString()): UserData => ({
  schemaVersion: 1,
  inventory: {},
  recentEquipment: [],
  plans: [],
  lastModifiedAt: now,
});
