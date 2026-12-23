import type { Catalog, Equipment, GradeCost } from '../domain/types';

/**
 * 第一批資料（自用版）
 * 冰牙龍武器／防具各階成本：轉錄自 guide.ludens.com.tw 強化素材表冰牙龍段落，
 * 2026-12-23 查證。每階為 Lv1–Lv5 合計，最低階（4 階）包含製作素材。
 * 焰狐龍素材清單與稀有度：官方魔物頁面；成本數量尚未收錄，標示資料未齊。
 * 稀有度查不到的素材以 null 表示（顯示「未知」），不編造。
 */

const LUDENS = 'https://guide.ludens.com.tw/mhnow/upgrade/（冰牙龍段落，2026-12-23 查證）';

const c = (materialId: string, quantity: number) => ({ materialId, quantity });

// 冰牙龍武器（全部 14 種武器共用，4–10 階）
const bariothWeaponGrades: GradeCost[] = [
  { grade: 4, zenny: 400, cost: [c('iron-ore', 4), c('sharp-claw', 4), c('earth-crystal', 1), c('machalite-ore', 2), c('dragonite-ore', 1), c('snow-herb', 1), c('barioth-claw', 10), c('barioth-spike', 1), c('barioth-primeclaw', 1), c('barioth-tail', 2)] },
  { grade: 5, zenny: 500, cost: [c('iron-ore', 8), c('sharp-claw', 8), c('earth-crystal', 1), c('machalite-ore', 3), c('dragonite-ore', 1), c('snow-herb', 2), c('barioth-claw', 25), c('barioth-spike', 2), c('barioth-primeclaw', 2), c('barioth-tail', 3)] },
  { grade: 6, zenny: 600, cost: [c('iron-ore', 10), c('sharp-claw', 16), c('earth-crystal', 4), c('machalite-ore', 4), c('dragonite-ore', 1), c('weapon-refining-parts', 1), c('snow-herb', 4), c('barioth-claw', 45), c('barioth-spike', 10), c('barioth-primeclaw', 4), c('barioth-tail', 10), c('amber-tusk', 2)] },
  { grade: 7, zenny: 700, cost: [c('iron-ore', 12), c('sharp-claw', 20), c('earth-crystal', 6), c('machalite-ore', 6), c('dragonite-ore', 2), c('weapon-refining-parts', 1), c('snow-herb', 5), c('barioth-claw', 75), c('barioth-spike', 12), c('barioth-primeclaw', 8), c('barioth-tail', 20), c('amber-tusk', 3)] },
  { grade: 8, zenny: 800, cost: [c('iron-ore', 20), c('sharp-claw', 24), c('earth-crystal', 8), c('machalite-ore', 8), c('dragonite-ore', 2), c('weapon-refining-parts', 1), c('wyvern-gem-shard', 6), c('snow-herb', 6), c('barioth-claw', 50), c('barioth-spike', 20), c('barioth-primeclaw', 14), c('barioth-tail', 30), c('amber-tusk', 5)] },
  { grade: 9, zenny: 900, cost: [c('iron-ore', 24), c('sharp-claw', 28), c('earth-crystal', 10), c('machalite-ore', 8), c('dragonite-ore', 4), c('weapon-refining-parts', 1), c('wyvern-gem-shard', 9), c('snow-herb', 10), c('barioth-claw', 80), c('barioth-spike', 30), c('barioth-primeclaw', 20), c('barioth-tail', 40), c('amber-tusk', 10)] },
  { grade: 10, zenny: 1000, cost: [c('iron-ore', 32), c('sharp-claw', 40), c('earth-crystal', 15), c('machalite-ore', 10), c('dragonite-ore', 6), c('weapon-refining-parts', 1), c('wyvern-gem-shard', 12), c('snow-herb', 15), c('barioth-claw', 120), c('barioth-spike', 40), c('barioth-primeclaw', 30), c('barioth-tail', 50), c('amber-tusk', 20)] },
];

// 冰牙龍防具（每個部位共用，4–10 階）
const bariothArmorGrades: GradeCost[] = [
  { grade: 4, zenny: 3000, cost: [c('iron-ore', 12), c('earth-crystal', 6), c('machalite-ore', 4), c('dragonite-ore', 2), c('wingdrake-hide', 24), c('snow-herb', 3), c('barioth-spike', 1), c('barioth-primeclaw', 2), c('barioth-tail', 4), c('barioth-shell', 18)] },
  { grade: 5, zenny: 5000, cost: [c('iron-ore', 22), c('earth-crystal', 9), c('machalite-ore', 6), c('dragonite-ore', 3), c('wingdrake-hide', 30), c('snow-herb', 9), c('barioth-spike', 3), c('barioth-primeclaw', 3), c('barioth-tail', 5), c('barioth-shell', 30)] },
  { grade: 6, zenny: 10000, cost: [c('iron-ore', 44), c('earth-crystal', 14), c('machalite-ore', 14), c('dragonite-ore', 5), c('wingdrake-hide', 62), c('armor-refining-parts', 1), c('snow-herb', 14), c('barioth-spike', 8), c('barioth-primeclaw', 3), c('barioth-tail', 10), c('amber-tusk', 2), c('barioth-shell', 65)] },
  { grade: 7, zenny: 20000, cost: [c('iron-ore', 58), c('earth-crystal', 22), c('machalite-ore', 21), c('dragonite-ore', 8), c('wingdrake-hide', 72), c('armor-refining-parts', 3), c('snow-herb', 22), c('barioth-spike', 10), c('barioth-primeclaw', 6), c('barioth-tail', 15), c('amber-tusk', 2), c('barioth-shell', 85)] },
  { grade: 8, zenny: 40000, cost: [c('iron-ore', 74), c('earth-crystal', 29), c('machalite-ore', 28), c('dragonite-ore', 12), c('wyvern-gem-shard', 6), c('wingdrake-hide', 90), c('armor-refining-parts', 5), c('snow-herb', 29), c('barioth-spike', 15), c('barioth-primeclaw', 10), c('barioth-tail', 20), c('amber-tusk', 3), c('barioth-shell', 70)] },
  { grade: 9, zenny: 100000, cost: [c('iron-ore', 86), c('earth-crystal', 36), c('machalite-ore', 34), c('dragonite-ore', 15), c('wyvern-gem-shard', 9), c('wingdrake-hide', 102), c('armor-refining-parts', 7), c('snow-herb', 36), c('barioth-spike', 20), c('barioth-primeclaw', 15), c('barioth-tail', 25), c('amber-tusk', 5), c('barioth-shell', 140)] },
  { grade: 10, zenny: 250000, cost: [c('iron-ore', 102), c('earth-crystal', 44), c('machalite-ore', 41), c('dragonite-ore', 22), c('wyvern-gem-shard', 30), c('wingdrake-hide', 120), c('armor-refining-parts', 9), c('snow-herb', 44), c('barioth-spike', 25), c('barioth-primeclaw', 20), c('barioth-tail', 30), c('amber-tusk', 10), c('barioth-shell', 210)] },
];

const weaponTypes = [
  '大劍', '單手劍', '雙劍', '太刀', '大錘', '狩獵笛', '長槍',
  '銃槍', '斬擊斧', '充能斧', '操蟲棍', '弓', '重弩槍', '輕弩槍',
] as const;

const armorSlots = ['頭盔', '鎧甲', '腕甲', '腰甲', '護腿'] as const;

const bariothWeapons: Equipment[] = weaponTypes.map((slot, i) => ({
  id: `barioth-weapon-${i}`,
  name: `冰牙龍${slot}`,
  family: '冰牙龍',
  kind: 'weapon',
  slot,
  templateId: 'barioth-weapon',
  minGrade: 4,
  maxGrade: 10,
}));

const bariothArmor: Equipment[] = armorSlots.map((slot, i) => ({
  id: `barioth-armor-${i}`,
  name: `冰牙龍${slot}`,
  family: '冰牙龍',
  kind: 'armor',
  slot,
  templateId: 'barioth-armor',
  minGrade: 4,
  maxGrade: 10,
}));

export const catalog: Catalog = {
  version: '2026.12.23-self-use-1',
  updatedAt: '2026-12-23',
  sourceNote:
    '冰牙龍成本轉錄自 guide.ludens.com.tw 強化素材表（2026-12-23 查證）；焰狐龍素材清單與稀有度來自官方魔物頁面，成本數量尚未收錄。第三方資料無授權聲明，僅供自用。',
  materials: [
    // 冰牙龍（稀有度未查證，標未知）
    { id: 'barioth-claw', name: '冰牙龍的爪', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    { id: 'barioth-shell', name: '冰牙龍的甲殼', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    { id: 'barioth-spike', name: '冰牙龍的棘', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    { id: 'barioth-tail', name: '冰牙龍的尾巴', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    { id: 'barioth-primeclaw', name: '冰牙龍的優質利爪', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    { id: 'amber-tusk', name: '琥珀色的牙', rarity: null, category: '冰牙龍', sources: ['冰牙龍'] },
    // 焰狐龍（官方頁面素材與稀有度）
    { id: 'violet-mizutsune-scale', name: '焰狐龍的鱗', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-fur', name: '焰狐龍的白毛', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-tail', name: '焰狐龍的尾巴', rarity: 2, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-claw', name: '焰狐龍的爪', rarity: 3, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-primefur', name: '焰狐龍的優質白毛', rarity: 4, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-primeclaw', name: '焰狐龍的優質利爪', rarity: 5, category: '焰狐龍', sources: ['焰狐龍'] },
    { id: 'violet-mizutsune-plate', name: '焰狐龍的逆鱗', rarity: 6, category: '焰狐龍', sources: ['焰狐龍'] },
    // 通用素材（稀有度依 monsterhunterwiki.org MHNow 素材表查證）
    { id: 'iron-ore', name: '鐵礦石', rarity: 1, category: '通用素材', sources: ['採集'] },
    { id: 'sharp-claw', name: '尖爪', rarity: 1, category: '通用素材', sources: ['小型魔物'] },
    { id: 'wingdrake-hide', name: '翼龍的皮', rarity: 1, category: '通用素材', sources: ['小型魔物'] },
    { id: 'snow-herb', name: '霜降草', rarity: 1, category: '通用素材', sources: ['採集'] },
    { id: 'machalite-ore', name: '燕雀石', rarity: 2, category: '通用素材', sources: ['採集'] },
    { id: 'earth-crystal', name: '大地結晶', rarity: 3, category: '通用素材', sources: ['採集'] },
    { id: 'dragonite-ore', name: '輝龍石', rarity: 3, category: '通用素材', sources: ['採集'] },
    { id: 'weapon-refining-parts', name: '武器精鍊素材', rarity: 3, category: '通用素材', sources: ['活動／任務'] },
    { id: 'armor-refining-parts', name: '防具精鍊素材', rarity: 3, category: '通用素材', sources: ['活動／任務'] },
    { id: 'wyvern-gem-shard', name: '龍玉碎片', rarity: 6, category: '通用素材', sources: ['大型魔物'] },
    { id: 'zenny', name: 'ZENNY', rarity: null, category: '通用素材', sources: ['狩獵／任務'] },
  ],
  templates: [
    {
      id: 'barioth-weapon',
      family: '冰牙龍',
      kind: 'weapon',
      grades: bariothWeaponGrades,
      source: LUDENS,
      verifiedAt: '2026-12-23',
    },
    {
      id: 'barioth-armor',
      family: '冰牙龍',
      kind: 'armor',
      grades: bariothArmorGrades,
      source: LUDENS,
      verifiedAt: '2026-12-23',
    },
  ],
  equipment: [
    ...bariothWeapons,
    ...bariothArmor,
    {
      id: 'violet-mizutsune-hbg',
      name: '焰狐龍重弩槍',
      family: '焰狐龍',
      kind: 'weapon',
      slot: '重弩槍',
      templateId: null,
      minGrade: null,
      maxGrade: 10,
      note: '資料未齊：2026-12-17 季度 12 新登場，成本數量尚未收錄，不可計算。',
    },
  ],
};
