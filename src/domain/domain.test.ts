import { describe, expect, it } from 'vitest';
import { catalog } from '../data/catalog';
import {
  aggregateRequirements,
  assessPlan,
  collectPlanUpdateEntries,
  createRarityComparator,
  estimateHunts,
  type HuntingGroup,
  evaluateRequirement,
  getRequirement,
  parseQuantityInput,
  sortUpdateEntriesByRarity,
  staleInventoryEntries,
} from './calc';
import { emptyUserData, type Plan, type PlanItem } from './types';
import { decodeSharedPlan, encodeSharedPlan, uniquePlanName } from './share';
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
  restoreUserData,
  setInventoryQuantity,
  upsertPlanItem,
  validateImport,
} from './userData';

const bariothHbg = catalog.equipment.find((e) => e.id === 'barioth-weapon-12')!;
const bariothArmor = catalog.equipment.find((e) => e.id === 'barioth-armor-0')!;
const violetHbg = catalog.equipment.find((e) => e.id === 'violet-mizutsune-hbg')!;
const NOW = '2026-12-23T10:00:00+08:00';

describe('累積需求（逐級 Lv1–Lv5）', () => {
  it('未製作 → G4 Lv5 等於舊版 4 階合計（含製作）', () => {
    const req = getRequirement(catalog, bariothHbg, null, { grade: 4, level: 5 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'barioth-claw', quantity: 10 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 400 });
  });

  it('G8 Lv5 → G10 Lv5 等於舊版 9、10 兩階合計', () => {
    const req = getRequirement(catalog, bariothHbg, { grade: 8, level: 5 }, { grade: 10, level: 5 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    // 冰牙龍的爪 80 + 120；ZENNY 900 + 1000；龍玉碎片 9 + 12
    expect(req.items).toContainEqual({ materialId: 'barioth-claw', quantity: 200 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 1900 });
    expect(req.items).toContainEqual({ materialId: 'wyvern-gem-shard', quantity: 21 });
  });

  it('防具每部位模板獨立計算', () => {
    const req = getRequirement(catalog, bariothArmor, { grade: 9, level: 5 }, { grade: 10, level: 5 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'barioth-shell', quantity: 210 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 250000 });
  });

  it('目前與目標相同位置需求為 0', () => {
    const req = getRequirement(catalog, bariothHbg, { grade: 10, level: 5 }, { grade: 10, level: 5 });
    expect(req).toEqual({ status: 'ok', items: [] });
    expect(evaluateRequirement(req, {}).verdict).toBe('zero');
  });

  it('目標低於目前為 invalid（跨階與同階 Lv 都算）', () => {
    expect(getRequirement(catalog, bariothHbg, { grade: 9, level: 1 }, { grade: 8, level: 5 }).status).toBe('invalid');
    expect(getRequirement(catalog, bariothHbg, { grade: 9, level: 3 }, { grade: 9, level: 2 }).status).toBe('invalid');
    expect(getRequirement(catalog, bariothHbg, { grade: 9, level: 6 }, { grade: 10, level: 5 }).status).toBe('invalid');
  });

  it('未製作 → G4 Lv1 只算製作那一步', () => {
    const req = getRequirement(catalog, bariothHbg, null, { grade: 4, level: 1 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'barioth-claw', quantity: 2 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 400 });
  });

  it('跨階一步：G7 Lv5 → G8 Lv1 只算到達 G8 Lv1 那一步', () => {
    const req = getRequirement(catalog, bariothHbg, { grade: 7, level: 5 }, { grade: 8, level: 1 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'amber-tusk', quantity: 5 });
    expect(req.items).toContainEqual({ materialId: 'wyvern-gem-shard', quantity: 2 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 800 });
    expect(req.items.find((i) => i.materialId === 'barioth-claw')).toBeUndefined();
  });

  it('逐級加總等於舊每階合計（冰牙武器與防具逐階）', () => {
    // 舊版 catalog 每階 ZENNY 合計（2026-12-23 轉錄）
    const weaponZenny = [400, 500, 600, 700, 800, 900, 1000];
    const armorZenny = [3000, 5000, 10000, 20000, 40000, 100000, 250000];
    for (let g = 4; g <= 10; g++) {
      const from = g === 4 ? null : { grade: g - 1, level: 5 };
      const w = getRequirement(catalog, bariothHbg, from, { grade: g, level: 5 });
      const a = getRequirement(catalog, bariothArmor, from, { grade: g, level: 5 });
      if (w.status !== 'ok' || a.status !== 'ok') throw new Error('req');
      expect(w.items.find((i) => i.materialId === 'zenny')?.quantity).toBe(weaponZenny[g - 4]);
      expect(a.items.find((i) => i.materialId === 'zenny')?.quantity).toBe(armorZenny[g - 4]);
    }
    // 素材抽查：冰牙武器 G6 合計爪 45、防具 G8 合計甲殼 70
    const w6 = getRequirement(catalog, bariothHbg, { grade: 5, level: 5 }, { grade: 6, level: 5 });
    const a8 = getRequirement(catalog, bariothArmor, { grade: 7, level: 5 }, { grade: 8, level: 5 });
    if (w6.status !== 'ok' || a8.status !== 'ok') throw new Error('req');
    expect(w6.items).toContainEqual({ materialId: 'barioth-claw', quantity: 45 });
    expect(a8.items).toContainEqual({ materialId: 'barioth-shell', quantity: 70 });
  });

  it('新家族可計算：鋼龍武器（G6 起）與蠻顎龍防具', () => {
    const kushala = catalog.equipment.find((e) => e.family === '鋼龍' && e.kind === 'weapon')!;
    expect(kushala.minGrade).toBe(6);
    const req = getRequirement(catalog, kushala, null, { grade: 10, level: 5 });
    expect(req.status).toBe('ok');
    const anjanathArmor = catalog.equipment.find((e) => e.family === '蠻顎龍' && e.kind === 'armor')!;
    expect(getRequirement(catalog, anjanathArmor, null, { grade: 10, level: 5 }).status).toBe('ok');
    // 碎龍（mhn.quest 補充）G5 起可計算
    const brachy = catalog.equipment.find((e) => e.family === '碎龍')!;
    expect(brachy.minGrade).toBe(5);
    expect(getRequirement(catalog, brachy, null, { grade: 10, level: 5 }).status).toBe('ok');
  });

  it('全家族收錄：72 家族可計算、多模板與特殊系列抽查', () => {
    const families = new Set(catalog.equipment.filter((e) => e.templateId).map((e) => e.family));
    expect(families.size).toBe(72);
    expect(catalog.equipment.length).toBeGreaterThan(1000);
    // 礦石武器多模板：大劍 G1 起、重弩槍 G2 起，皆可計算
    const oreGs = catalog.equipment.find((e) => e.family === '礦石武器' && e.slot === '大劍')!;
    const oreHbg = catalog.equipment.find((e) => e.family === '礦石武器' && e.slot === '重弩槍')!;
    expect(oreGs.minGrade).toBe(1);
    expect(oreHbg.minGrade).toBe(2);
    expect(oreGs.templateId).not.toBe(oreHbg.templateId);
    expect(getRequirement(catalog, oreGs, null, { grade: 10, level: 5 }).status).toBe('ok');
    expect(getRequirement(catalog, oreHbg, null, { grade: 10, level: 5 }).status).toBe('ok');
    // 皮製系列只有防具、雷狼龍武器防具皆可計算
    const leather = catalog.equipment.filter((e) => e.family === '皮製系列');
    expect(leather).toHaveLength(5);
    expect(leather.every((e) => e.kind === 'armor')).toBe(true);
    const zinogre = catalog.equipment.find((e) => e.family === '雷狼龍' && e.slot === '重弩槍')!;
    expect(getRequirement(catalog, zinogre, null, { grade: 10, level: 5 }).status).toBe('ok');
    // 所有模板/素材參照可解析、ID 無重複
    const templateIds = new Set(catalog.templates.map((t) => t.id));
    const materialIds = new Set(catalog.materials.map((m) => m.id));
    expect(templateIds.size).toBe(catalog.templates.length);
    expect(materialIds.size).toBe(catalog.materials.length);
    expect(new Set(catalog.equipment.map((e) => e.id)).size).toBe(catalog.equipment.length);
    for (const e of catalog.equipment) {
      if (e.templateId) expect(templateIds.has(e.templateId)).toBe(true);
    }
    for (const t of catalog.templates) {
      for (const step of t.steps) {
        for (const c of step.cost) expect(materialIds.has(c.materialId)).toBe(true);
      }
    }
  });

  it('素材稀有度全覆蓋：除 ZENNY 外皆 R1–R6（mhn.quest 2026-12-23 查證）', () => {
    const mats = catalog.materials.filter((m) => m.id !== 'zenny');
    expect(mats.length).toBe(445);
    for (const m of mats) {
      expect(m.rarity, m.name).not.toBeNull();
      expect(m.rarity!).toBeGreaterThanOrEqual(1);
      expect(m.rarity!).toBeLessThanOrEqual(6);
    }
    const byName = new Map(mats.map((m) => [m.name, m.rarity]));
    expect(byName.get('冰牙龍的爪')).toBe(1);
    expect(byName.get('冰牙龍的尾巴')).toBe(2);
    expect(byName.get('冰牙龍的棘')).toBe(3);
    expect(byName.get('冰牙龍的優質利爪')).toBe(4);
    expect(byName.get('琥珀色的牙')).toBe(5);
    expect(byName.get('焰狐龍的逆鱗')).toBe(6);
    expect(byName.get('龍玉碎片')).toBe(6);
    expect(catalog.materials.find((m) => m.id === 'zenny')!.rarity).toBeNull();
  });

  it('素材排序：稀有度 R1→R6、同稀有度依 catalog 順序、ZENNY 最後', () => {
    const byRarity = createRarityComparator(catalog);
    const rarityOf = new Map(catalog.materials.map((m) => [m.id, m.rarity]));
    // 單件需求（規劃頁小磚）
    const req = getRequirement(catalog, bariothHbg, null, { grade: 10, level: 5 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    const reqRarities = req.items.filter((i) => i.materialId !== 'zenny').map((i) => rarityOf.get(i.materialId)!);
    expect(reqRarities).toEqual([...reqRarities].sort((a, b) => a - b));
    expect(req.items[req.items.length - 1].materialId).toBe('zenny');
    // 計畫彙總（彙總小磚）
    const agg = aggregateRequirements(catalog, [
      { equipmentId: bariothHbg.id, currentGrade: null, currentLevel: null, targetGrade: 10, targetLevel: 5 },
      { equipmentId: bariothArmor.id, currentGrade: null, currentLevel: null, targetGrade: 10, targetLevel: 5 },
    ]);
    const aggRarities = agg.items.filter((i) => i.materialId !== 'zenny').map((i) => rarityOf.get(i.materialId)!);
    expect(aggRarities).toEqual([...aggRarities].sort((a, b) => a - b));
    expect(agg.items[agg.items.length - 1].materialId).toBe('zenny');
    // 倉庫預設排序（同一比較器）：全素材 R1→R6，ZENNY 最後
    const sortedIds = catalog.materials.map((m) => m.id).sort(byRarity);
    const sortedRarities = sortedIds.filter((id) => id !== 'zenny').map((id) => rarityOf.get(id)!);
    expect(sortedRarities).toEqual([...sortedRarities].sort((a, b) => a - b));
    expect(sortedIds[sortedIds.length - 1]).toBe('zenny');
    // 同稀有度維持 catalog 順序（反向輸入也回到 catalog 順序）
    const sameRarity = catalog.materials.filter((m) => m.rarity === 1).slice(0, 5).map((m) => m.id);
    expect([...sameRarity].reverse().sort(byRarity)).toEqual(sameRarity);
    // R6→R1 模式：ZENNY 仍最後
    const byRarityDesc = createRarityComparator(catalog, true);
    const descIds = catalog.materials.map((m) => m.id).sort(byRarityDesc);
    expect(rarityOf.get(descIds[0])).toBe(6);
    expect(descIds[descIds.length - 1]).toBe('zenny');
  });

  it('既有 ID 不變：擴充收錄不使庫存失效', () => {
    for (const id of ['barioth-weapon-12', 'barioth-armor-0', 'kushala-weapon-0', 'anjanath-armor-4', 'violet-mizutsune-hbg', 'brachydios-armor-0']) {
      expect(catalog.equipment.some((e) => e.id === id)).toBe(true);
    }
    for (const id of ['barioth-claw', 'amber-tusk', 'iron-ore', 'weapon-refining-parts', 'wyvern-gem-shard', 'zenny', 'violet-mizutsune-scale', 'violet-mizutsune-fur', 'violet-mizutsune-plate', 'brachydios-mat-0', 'brachydios-mat-6']) {
      expect(catalog.materials.some((m) => m.id === id)).toBe(true);
    }
    for (const id of ['barioth-weapon', 'barioth-armor', 'kushala-weapon', 'azurerathalos-armor']) {
      expect(catalog.templates.some((t) => t.id === id)).toBe(true);
    }
  });

  it('焰狐龍武防可計算：武器 G6.1→G10.5 加總吻合 mhn.quest 截圖樣本', () => {
    expect(violetHbg.minGrade).toBe(6);
    expect(catalog.equipment.filter((e) => e.family === '焰狐龍')).toHaveLength(19);
    const req = getRequirement(catalog, violetHbg, { grade: 6, level: 1 }, { grade: 10, level: 5 });
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    const byName = Object.fromEntries(
      req.items.map((i) => [catalog.materials.find((m) => m.id === i.materialId)!.name, i.quantity]),
    );
    expect(byName).toEqual({
      '鐵礦石': 522, '燕雀石': 198, '輝龍石': 87, '大地結晶': 207, '火炎草': 207,
      '尖爪': 634, '焰狐龍的鱗': 396, '焰狐龍的尾巴': 152, '焰狐龍的爪': 115,
      '焰狐龍的優質白毛': 73, '焰狐龍的優質利爪': 43, '焰狐龍的逆鱗': 27,
      '武器精鍊素材': 24, ZENNY: 417000,
    });
    // 生產 → G6 Lv1（mhn.quest forge 表）
    const forge = getRequirement(catalog, violetHbg, null, { grade: 6, level: 1 });
    if (forge.status !== 'ok') throw new Error('req');
    expect(forge.items).toContainEqual({ materialId: 'violet-mizutsune-scale', quantity: 9 });
    expect(forge.items).toContainEqual({ materialId: 'zenny', quantity: 3000 });
    // 防具每部位 G6 起，白毛（a1）取代鱗（a2）
    const armor = catalog.equipment.find((e) => e.family === '焰狐龍' && e.kind === 'armor')!;
    const armorReq = getRequirement(catalog, armor, { grade: 6, level: 1 }, { grade: 10, level: 5 });
    if (armorReq.status !== 'ok') throw new Error('req');
    expect(armorReq.items).toContainEqual({ materialId: 'violet-mizutsune-fur', quantity: 269 });
    expect(armorReq.items).toContainEqual({ materialId: 'violet-mizutsune-plate', quantity: 18 });
    expect(armorReq.items).toContainEqual({ materialId: 'zenny', quantity: 417000 });
  });

  it('碎龍武防可計算：G5 起，生產與升滿總量抽查', () => {
    expect(catalog.equipment.filter((e) => e.family === '碎龍')).toHaveLength(19);
    const weapon = catalog.equipment.find((e) => e.family === '碎龍' && e.kind === 'weapon')!;
    const forge = getRequirement(catalog, weapon, null, { grade: 5, level: 1 });
    if (forge.status !== 'ok') throw new Error('req');
    expect(forge.items).toContainEqual({ materialId: 'brachydios-mat-0', quantity: 4 }); // 黑曜甲
    expect(forge.items).toContainEqual({ materialId: 'zenny', quantity: 1500 });
    const req = getRequirement(catalog, weapon, { grade: 5, level: 1 }, { grade: 10, level: 5 });
    if (req.status !== 'ok') throw new Error('req');
    expect(req.items).toContainEqual({ materialId: 'brachydios-mat-2', quantity: 27 }); // 高品質頭殼
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 423500 });
    const armor = catalog.equipment.find((e) => e.id === 'brachydios-armor-0')!;
    const armorReq = getRequirement(catalog, armor, { grade: 5, level: 1 }, { grade: 10, level: 5 });
    if (armorReq.status !== 'ok') throw new Error('req');
    expect(armorReq.items).toContainEqual({ materialId: 'brachydios-mat-1', quantity: 291 }); // 甲殼
    expect(armorReq.items).toContainEqual({ materialId: 'brachydios-mat-2', quantity: 18 });
  });
});

describe('缺口與達標判斷', () => {
  const req = getRequirement(catalog, bariothHbg, { grade: 9, level: 5 }, { grade: 10, level: 5 }); // 只需 10 階

  it('首次使用：全部未設定 → 待確認、不給確定結論', () => {
    const { rows, verdict } = evaluateRequirement(req, {});
    expect(verdict).toBe('unknown');
    expect(rows.every((r) => r.owned === undefined && r.shortage === null)).toBe(true);
  });

  it('需求 120、持有 5 → 尚缺 115；持有足夠 → 達標', () => {
    if (req.status !== 'ok') throw new Error('req');
    const inv = Object.fromEntries(
      req.items.map((i) => [i.materialId, { quantity: i.quantity, updatedAt: NOW }]),
    );
    inv['barioth-claw'] = { quantity: 5, updatedAt: NOW };
    const lack = evaluateRequirement(req, inv);
    expect(lack.verdict).toBe('insufficient');
    expect(lack.rows.find((r) => r.materialId === 'barioth-claw')?.shortage).toBe(115);

    inv['barioth-claw'] = { quantity: 999, updatedAt: NOW };
    expect(evaluateRequirement(req, inv).verdict).toBe('sufficient');
  });

  it('部分登記仍為待確認（不假裝不足／足夠）', () => {
    const { verdict } = evaluateRequirement(req, {
      'barioth-claw': { quantity: 0, updatedAt: NOW },
    });
    expect(verdict).toBe('unknown');
  });
});

describe('庫存：未設定 ≠ 0、子更新母', () => {
  it('設定後讀得到同一份庫存（計算頁與倉庫頁共用）', () => {
    const data = setInventoryQuantity(emptyUserData(NOW), 'barioth-claw', 5, NOW);
    expect(data.inventory['barioth-claw']).toEqual({ quantity: 5, updatedAt: NOW });
    // 另一件裝備的計算也讀到 5
    const req = getRequirement(catalog, bariothHbg, { grade: 9, level: 5 }, { grade: 10, level: 5 });
    const row = evaluateRequirement(req, data.inventory).rows.find((r) => r.materialId === 'barioth-claw');
    expect(row?.owned).toBe(5);
  });

  it('0 是已知為零；清除後回到未設定', () => {
    let data = setInventoryQuantity(emptyUserData(NOW), 'barioth-claw', 0, NOW);
    expect(data.inventory['barioth-claw'].quantity).toBe(0);
    data = clearInventoryEntry(data, 'barioth-claw', NOW);
    expect('barioth-claw' in data.inventory).toBe(false);
  });

  it('全部登記為 0：只補未登記，已登記的不動', () => {
    let data = setInventoryQuantity(emptyUserData(NOW), 'barioth-claw', 5, NOW);
    data = registerMissingAsZero(data, ['barioth-claw', 'barioth-tail', 'zenny'], NOW);
    expect(data.inventory['barioth-claw'].quantity).toBe(5);
    expect(data.inventory['barioth-tail'].quantity).toBe(0);
    expect(data.inventory['zenny'].quantity).toBe(0);
    // 全部已登記時不產生新資料
    expect(registerMissingAsZero(data, ['barioth-claw'], NOW)).toBe(data);
  });

  it('分組統計：已登記種數（含 0）與最後更新時間取最大值', () => {
    const ids = ['barioth-claw', 'barioth-tail', 'barioth-spike'];
    expect(groupInventoryStats(ids, {})).toEqual({ registered: 0, total: 3, lastUpdatedAt: null });

    let data = setInventoryQuantity(emptyUserData(NOW), 'barioth-claw', 0, '2026-12-20T09:00:00+08:00');
    data = setInventoryQuantity(data, 'barioth-tail', 5, '2026-12-23T11:53:00+08:00');
    expect(groupInventoryStats(ids, data.inventory)).toEqual({
      registered: 2,
      total: 3,
      lastUpdatedAt: '2026-12-23T11:53:00+08:00',
    });
    // 組外素材不計入
    expect(groupInventoryStats(['barioth-spike'], data.inventory).registered).toBe(0);
  });

  it('輸入解析：空白不是 0、負數與小數不接受', () => {
    expect(parseQuantityInput('')).toEqual({ ok: false, reason: 'blank' });
    expect(parseQuantityInput('  ')).toEqual({ ok: false, reason: 'blank' });
    expect(parseQuantityInput('-1').ok).toBe(false);
    expect(parseQuantityInput('1.5').ok).toBe(false);
    expect(parseQuantityInput('abc').ok).toBe(false);
    expect(parseQuantityInput('0')).toEqual({ ok: true, value: 0 });
    expect(parseQuantityInput(' 42 ')).toEqual({ ok: true, value: 42 });
  });
});

describe('近期瀏覽', () => {
  it('同裝備不重複、更新條件並移至最前；最多 10 件', () => {
    let data = emptyUserData(NOW);
    for (let i = 0; i < 12; i++) {
      data = addRecent(data, { equipmentId: `eq-${i}`, currentGrade: null, currentLevel: null, targetGrade: 10, targetLevel: 5 }, NOW);
    }
    expect(data.recentEquipment).toHaveLength(10);
    expect(data.recentEquipment[0].equipmentId).toBe('eq-11');

    data = addRecent(data, { equipmentId: 'eq-5', currentGrade: 8, currentLevel: 3, targetGrade: 9, targetLevel: 2 }, NOW);
    expect(data.recentEquipment).toHaveLength(10);
    expect(data.recentEquipment[0]).toMatchObject({ equipmentId: 'eq-5', currentGrade: 8, currentLevel: 3, targetGrade: 9, targetLevel: 2 });
    expect(data.recentEquipment.filter((r) => r.equipmentId === 'eq-5')).toHaveLength(1);
  });
});

describe('匯入安全', () => {
  const valid = {
    schemaVersion: 1,
    inventory: { 'barioth-claw': { quantity: 5, updatedAt: NOW } },
    recentEquipment: [],
    lastModifiedAt: NOW,
  };

  it('合法備份可匯入並給摘要', () => {
    const result = validateImport(valid);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.summary.inventoryCount).toBe(1);
  });

  it('錯誤格式、負數、小數、未知 schemaVersion 全部拒絕', () => {
    expect(parseImportText('not json').ok).toBe(false);
    expect(validateImport({ ...valid, schemaVersion: 99 }).ok).toBe(false);
    expect(
      validateImport({ ...valid, inventory: { x: { quantity: -1, updatedAt: NOW } } }).ok,
    ).toBe(false);
    expect(
      validateImport({ ...valid, inventory: { x: { quantity: 1.5, updatedAt: NOW } } }).ok,
    ).toBe(false);
    expect(validateImport(null).ok).toBe(false);
  });

  it('舊版備份（recent 無 Lv 欄位）相容：目前與目標都視為 Lv5', () => {
    const old = {
      ...valid,
      recentEquipment: [
        { equipmentId: 'barioth-weapon-12', currentGrade: 8, targetGrade: 10, viewedAt: NOW },
        { equipmentId: 'barioth-armor-0', currentGrade: null, targetGrade: 9, viewedAt: NOW },
      ],
    };
    const result = validateImport(old);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.recentEquipment[0]).toMatchObject({ currentLevel: 5, targetLevel: 5 });
    expect(result.data.recentEquipment[1]).toMatchObject({ currentLevel: null, targetLevel: 5 });
    // Lv 超出 1–5 拒絕
    expect(
      validateImport({
        ...valid,
        recentEquipment: [
          { equipmentId: 'x', currentGrade: 8, currentLevel: 6, targetGrade: 10, targetLevel: 5, viewedAt: NOW },
        ],
      }).ok,
    ).toBe(false);
  });

  it('localStorage 損壞資料還原為空資料不丟例外', () => {
    expect(restoreUserData(null).inventory).toEqual({});
    expect(restoreUserData('{broken').inventory).toEqual({});
    expect(restoreUserData(JSON.stringify(valid)).inventory['barioth-claw'].quantity).toBe(5);
  });
});

describe('計畫清單彙總', () => {
  const item = (equipmentId: string, currentGrade: number | null, targetGrade: number): PlanItem => ({
    equipmentId,
    currentGrade,
    currentLevel: currentGrade === null ? null : 5,
    targetGrade,
    targetLevel: 5,
  });
  // 冰牙重弩 G9 Lv5→G10 Lv5：爪 120、鐵礦石 32、ZENNY 1,000
  // 冰牙防具 G9 Lv5→G10 Lv5：甲殼 210、鐵礦石 102、ZENNY 250,000

  it('武防混合多件同素材加總，breakdown 記各裝備明細', () => {
    const agg = aggregateRequirements(catalog, [
      item('barioth-weapon-12', 9, 10),
      item('barioth-armor-0', 9, 10),
    ]);
    expect(agg.skipped).toEqual([]);
    expect(agg.items).toContainEqual({ materialId: 'iron-ore', quantity: 134 }); // 32 + 102
    expect(agg.items).toContainEqual({ materialId: 'barioth-claw', quantity: 120 });
    expect(agg.items).toContainEqual({ materialId: 'barioth-shell', quantity: 210 });
    expect(agg.items).toContainEqual({ materialId: 'zenny', quantity: 251000 });
    expect(agg.breakdown['iron-ore']).toEqual([
      { equipmentId: 'barioth-weapon-12', quantity: 32 },
      { equipmentId: 'barioth-armor-0', quantity: 102 },
    ]);
  });

  it('共用庫存只扣一次：持有 100 鐵礦石，彙總缺 34（不是逐件各扣）', () => {
    const agg = aggregateRequirements(catalog, [
      item('barioth-weapon-12', 9, 10),
      item('barioth-armor-0', 9, 10),
    ]);
    const inv = Object.fromEntries(
      agg.items.map((i) => [i.materialId, { quantity: i.quantity, updatedAt: NOW }]),
    );
    inv['iron-ore'] = { quantity: 100, updatedAt: NOW };
    const { rows, verdict } = evaluateRequirement({ status: 'ok', items: agg.items }, inv);
    expect(verdict).toBe('insufficient');
    expect(rows.find((r) => r.materialId === 'iron-ore')?.shortage).toBe(34);
  });

  it('不存在的裝備不計入彙總並列入 skipped，不假裝包含', () => {
    const agg = aggregateRequirements(catalog, [
      item('barioth-weapon-12', 9, 10),
      item('not-exist', null, 10),
    ]);
    expect(agg.items).toContainEqual({ materialId: 'barioth-claw', quantity: 120 });
    expect(agg.skipped.map((s) => s.equipmentId)).toEqual(['not-exist']);
  });

  it('計畫增刪改：建立綁定魔物預設名、改名、移除項目、刪除', () => {
    const { data, plan } = createPlan(emptyUserData(NOW), { family: '冰牙龍' }, NOW, 'plan-1');
    expect(plan.name).toBe('冰牙龍計畫');
    expect(data.plans).toHaveLength(1);

    let next = upsertPlanItem(data, 'plan-1', item('barioth-weapon-12', null, 10), NOW).data;
    next = upsertPlanItem(next, 'plan-1', item('barioth-armor-0', 8, 10), NOW).data;
    expect(next.plans[0].items).toHaveLength(2);

    next = renamePlan(next, 'plan-1', '冰牙套', NOW);
    expect(next.plans[0].name).toBe('冰牙套');
    expect(renamePlan(next, 'plan-1', '  ', NOW)).toBe(next);

    next = removePlanItem(next, 'plan-1', 'barioth-armor-0', NOW);
    expect(next.plans[0].items.map((i) => i.equipmentId)).toEqual(['barioth-weapon-12']);

    expect(deletePlan(next, 'plan-1', NOW).plans).toEqual([]);
    expect(deletePlan(next, 'no-such', NOW)).toBe(next);
  });

  it('同一計畫同一裝備不重複：重複加入更新階級並回報 replaced', () => {
    const { data } = createPlan(emptyUserData(NOW), { name: '測試' }, NOW, 'plan-1');
    const first = upsertPlanItem(data, 'plan-1', item('barioth-weapon-12', null, 10), NOW);
    expect(first.replaced).toBe(false);
    const second = upsertPlanItem(first.data, 'plan-1', item('barioth-weapon-12', 8, 9), NOW);
    expect(second.replaced).toBe(true);
    expect(second.data.plans[0].items).toHaveLength(1);
    expect(second.data.plans[0].items[0]).toMatchObject({ currentGrade: 8, targetGrade: 9 });
    // 計畫不存在時不更動
    expect(upsertPlanItem(data, 'no-such', item('barioth-weapon-12', null, 10), NOW).data).toBe(data);
  });

  it('舊資料相容：無 plans 視為空清單；匯出再匯入 plans 保留', () => {
    const old = { schemaVersion: 1, inventory: {}, recentEquipment: [], lastModifiedAt: NOW };
    const restored = restoreUserData(JSON.stringify(old));
    expect(restored.plans).toEqual([]);

    const { data } = createPlan(emptyUserData(NOW), { family: '冰牙龍' }, NOW, 'plan-1');
    const withItem = upsertPlanItem(data, 'plan-1', item('barioth-weapon-12', 8, 10), NOW).data;
    const roundTrip = parseImportText(JSON.stringify(withItem));
    expect(roundTrip.ok).toBe(true);
    if (!roundTrip.ok) return;
    expect(roundTrip.summary.planCount).toBe(1);
    expect(roundTrip.data.plans[0]).toMatchObject({ id: 'plan-1', name: '冰牙龍計畫', family: '冰牙龍' });
    expect(roundTrip.data.plans[0].items[0]).toMatchObject({ equipmentId: 'barioth-weapon-12', currentGrade: 8 });
  });

  it('匯入 plans 驗證：結構或階級/Lv 超出範圍全部拒絕', () => {
    const base = { schemaVersion: 1, inventory: {}, recentEquipment: [], lastModifiedAt: NOW };
    const goodPlan = {
      id: 'p1',
      name: '冰牙套',
      family: '冰牙龍',
      items: [{ equipmentId: 'barioth-weapon-12', currentGrade: 8, currentLevel: 3, targetGrade: 10, targetLevel: 5 }],
      createdAt: NOW,
      updatedAt: NOW,
    };
    expect(validateImport({ ...base, plans: [goodPlan] }).ok).toBe(true);
    expect(validateImport({ ...base, plans: 'x' }).ok).toBe(false);
    expect(validateImport({ ...base, plans: [{ ...goodPlan, name: '' }] }).ok).toBe(false);
    expect(validateImport({ ...base, plans: [goodPlan, goodPlan] }).ok).toBe(false); // id 重複
    expect(
      validateImport({
        ...base,
        plans: [{ ...goodPlan, items: [{ ...goodPlan.items[0], currentLevel: 6 }] }],
      }).ok,
    ).toBe(false);
    expect(
      validateImport({
        ...base,
        plans: [{ ...goodPlan, items: [{ ...goodPlan.items[0], targetGrade: -1 }] }],
      }).ok,
    ).toBe(false);
    // 同計畫重複裝備保留最後一筆
    const dup = validateImport({
      ...base,
      plans: [{ ...goodPlan, items: [goodPlan.items[0], { ...goodPlan.items[0], targetGrade: 9 }] }],
    });
    expect(dup.ok).toBe(true);
    if (dup.ok) {
      expect(dup.data.plans[0].items).toHaveLength(1);
      expect(dup.data.plans[0].items[0].targetGrade).toBe(9);
    }
  });
});

describe('計畫驅動更新清單與快速增減', () => {
  const item = (equipmentId: string): PlanItem => ({
    equipmentId,
    currentGrade: null,
    currentLevel: null,
    targetGrade: 10,
    targetLevel: 5,
  });
  const planA = {
    id: 'plan-a',
    name: '冰牙計畫',
    items: [item(bariothHbg.id), item(bariothArmor.id)],
    createdAt: NOW,
    updatedAt: NOW,
  };
  const planB = {
    id: 'plan-b',
    name: '冰牙武器',
    items: [item(bariothHbg.id)],
    createdAt: NOW,
    updatedAt: NOW,
  };

  it('彙總素材去重（含 ZENNY），未登記最前、其餘最後更新舊→新', () => {
    const inventory = {
      zenny: { quantity: 1000, updatedAt: '2026-12-20T10:00:00+08:00' },
      'barioth-claw': { quantity: 5, updatedAt: '2026-12-22T10:00:00+08:00' },
      'iron-ore': { quantity: 9, updatedAt: '2026-12-21T10:00:00+08:00' },
    };
    const entries = collectPlanUpdateEntries(catalog, [planA, planB], inventory);
    const ids = entries.map((e) => e.materialId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('zenny');
    // 未登記全部排在已登記之前
    const firstRegistered = entries.findIndex((e) => e.updatedAt !== null);
    expect(entries.slice(0, firstRegistered).every((e) => e.owned === undefined)).toBe(true);
    // 已登記依最後更新舊→新
    expect(entries.slice(firstRegistered).map((e) => e.materialId)).toEqual([
      'zenny',
      'iron-ore',
      'barioth-claw',
    ]);
    // 需求量為兩組計畫加總（同裝備跨計畫各算一份需求，素材只列一次）
    const expected = aggregateRequirements(catalog, [...planA.items, ...planB.items]).items;
    for (const e of entries) {
      expect(e.required).toBe(expected.find((i) => i.materialId === e.materialId)?.quantity);
    }
  });

  it('可只列單一計畫；無計畫或計畫無裝備回空清單', () => {
    const only = collectPlanUpdateEntries(catalog, [planA, planB], {}, planB.id);
    const expected = aggregateRequirements(catalog, planB.items).items;
    expect(only.map((e) => e.materialId).sort()).toEqual(expected.map((i) => i.materialId).sort());
    expect(collectPlanUpdateEntries(catalog, [], {})).toEqual([]);
    expect(collectPlanUpdateEntries(catalog, [{ ...planA, items: [] }], {})).toEqual([]);
  });

  it('更新清單可切稀有度 R1→R6 排序（ZENNY 最後），不改原順序', () => {
    const entries = collectPlanUpdateEntries(catalog, [planA], {});
    const staleIds = entries.map((e) => e.materialId);
    const sorted = sortUpdateEntriesByRarity(catalog, entries);
    const rarityOf = new Map(catalog.materials.map((m) => [m.id, m.rarity ?? 99]));
    const rarities = sorted.filter((e) => e.materialId !== 'zenny').map((e) => rarityOf.get(e.materialId)!);
    expect(rarities).toEqual([...rarities].sort((a, b) => a - b));
    expect(sorted[sorted.length - 1].materialId).toBe('zenny');
    expect(sorted.map((e) => e.materialId).sort()).toEqual([...staleIds].sort());
    // 原陣列（最舊優先順序）不被更動，切回不遺失
    expect(entries.map((e) => e.materialId)).toEqual(staleIds);
  });

  it('fallback：已登記素材最舊先列，排除未知 id 並套用上限', () => {
    const inventory = {
      zenny: { quantity: 1, updatedAt: '2026-12-22T10:00:00+08:00' },
      'iron-ore': { quantity: 2, updatedAt: '2026-12-20T10:00:00+08:00' },
      'barioth-claw': { quantity: 3, updatedAt: '2026-12-21T10:00:00+08:00' },
      'not-a-material': { quantity: 4, updatedAt: '2026-12-19T10:00:00+08:00' },
    };
    const entries = staleInventoryEntries(catalog, inventory, 2);
    expect(entries.map((e) => e.materialId)).toEqual(['iron-ore', 'barioth-claw']);
    expect(entries.every((e) => e.required === null)).toBe(true);
    expect(staleInventoryEntries(catalog, {})).toEqual([]);
  });

  it('快速增減：未登記 +10 視為從 0 登記，已登記 +50 累加並更新時間', () => {
    const empty = emptyUserData(NOW);
    const added = addInventoryQuantity(empty, 'iron-ore', 10, NOW);
    expect(added.inventory['iron-ore']).toEqual({ quantity: 10, updatedAt: NOW });
    const more = addInventoryQuantity(added, 'iron-ore', 50, '2026-12-23T11:00:00+08:00');
    expect(more.inventory['iron-ore'].quantity).toBe(60);
    expect(more.inventory['iron-ore'].updatedAt).toBe('2026-12-23T11:00:00+08:00');
    expect(empty.inventory).toEqual({}); // 不改原物件
  });

  it('快速增減：未登記負增量不登記（維持未設定≠0），減過頭夾 0，非整數拋錯', () => {
    const empty = emptyUserData(NOW);
    expect(addInventoryQuantity(empty, 'iron-ore', -1, NOW)).toBe(empty);
    const five = setInventoryQuantity(empty, 'iron-ore', 5, NOW);
    expect(addInventoryQuantity(five, 'iron-ore', -50, NOW).inventory['iron-ore'].quantity).toBe(0);
    expect(() => addInventoryQuantity(empty, 'iron-ore', 1.5, NOW)).toThrow();
  });
});

describe('可製作評估＋狩獵建議', () => {
  const item = (equipmentId: string, targetGrade = 10): PlanItem => ({
    equipmentId,
    currentGrade: null,
    currentLevel: null,
    targetGrade,
    targetLevel: 5,
  });
  /** 依彙總需求全額登記庫存（可選倍率與排除素材） */
  const fullInventory = (items: PlanItem[], factor = 1, exclude: string[] = []) => {
    const agg = aggregateRequirements(catalog, items);
    const inventory: Record<string, { quantity: number; updatedAt: string }> = {};
    for (const r of agg.items) {
      if (exclude.includes(r.materialId)) continue;
      inventory[r.materialId] = { quantity: Math.floor(r.quantity * factor), updatedAt: NOW };
    }
    return inventory;
  };

  it('素材全足夠：覆蓋率 100%、逐件可製作、allReady、狩獵無缺口', () => {
    const items = [item(bariothHbg.id), item(bariothArmor.id)];
    const a = assessPlan(catalog, items, fullInventory(items));
    expect(a.coverage).toBe(1);
    expect(a.unknownKinds).toBe(0);
    expect(a.allReady).toBe(true);
    expect(a.items.every((i) => i.status === 'ready')).toBe(true);
    expect(a.hunting).toEqual([]);
    expect(a.contentionMaterialIds).toEqual([]);
    expect(a.zenny.shortage).toBe(0);
  });

  it('ZENNY 不計入覆蓋率與可製作判定，另列缺口', () => {
    const items = [item(bariothHbg.id)];
    const inventory = fullInventory(items, 1, ['zenny']);
    inventory['zenny'] = { quantity: 0, updatedAt: NOW };
    const a = assessPlan(catalog, items, inventory);
    expect(a.coverage).toBe(1);
    expect(a.items[0].status).toBe('ready');
    expect(a.zenny.required).toBeGreaterThan(0);
    expect(a.zenny.shortage).toBe(a.zenny.required);
  });

  it('未登記：狀態待確認、覆蓋率僅依已登記者、unknownKinds 明示', () => {
    const items = [item(bariothHbg.id)];
    const agg = aggregateRequirements(catalog, items);
    const materialIds = agg.items.filter((r) => r.materialId !== 'zenny').map((r) => r.materialId);
    const inventory = fullInventory(items, 1, materialIds.slice(0, 2));
    const a = assessPlan(catalog, items, inventory);
    expect(a.unknownKinds).toBe(2);
    expect(a.items[0].status).toBe('unknown');
    expect(a.items[0].unknownKinds).toBe(2);
    expect(a.coverage).toBe(1); // 已登記部分全覆蓋，但 unknownKinds 標示不可當整體
    expect(a.allReady).toBe(false);
    // 全未登記時覆蓋率為 null，不給假百分比
    const none = assessPlan(catalog, items, {});
    expect(none.coverage).toBeNull();
    expect(none.items[0].status).toBe('unknown');
  });

  it('差一點門檻：缺 ≤3 種且覆蓋 ≥80% 為 near，覆蓋太低為 far', () => {
    const items = [item(bariothHbg.id)];
    // 只少登記一種素材的一小部分 → near
    const inventory = fullInventory(items);
    const agg = aggregateRequirements(catalog, items);
    const biggest = agg.items
      .filter((r) => r.materialId !== 'zenny')
      .sort((x, y) => y.quantity - x.quantity)[0];
    inventory[biggest.materialId] = { quantity: biggest.quantity - 1, updatedAt: NOW };
    const near = assessPlan(catalog, items, inventory);
    expect(near.items[0].status).toBe('near');
    expect(near.items[0].shortageKinds).toBe(1);
    // 全部只登記 10% → far
    const far = assessPlan(catalog, items, fullInventory(items, 0.1));
    expect(far.items[0].status).toBe('far');
    expect(far.coverage).toBeLessThan(0.8);
  });

  it('競合提醒：兩件單獨可製作但合計搶素材時標示', () => {
    const items = [item(bariothHbg.id), item(bariothArmor.id)];
    // 庫存只夠其中較大的一件（逐件看都夠、合計不夠）
    const single = [item(bariothArmor.id)];
    const inventory = fullInventory(single);
    // 補齊武器獨有素材到武器需求量，讓武器單獨也夠
    const weaponAgg = aggregateRequirements(catalog, [item(bariothHbg.id)]);
    for (const r of weaponAgg.items) {
      // 每種素材取兩件需求的較大值：逐件看都夠、合計不夠
      const current = inventory[r.materialId]?.quantity ?? 0;
      inventory[r.materialId] = { quantity: Math.max(current, r.quantity), updatedAt: NOW };
    }
    const a = assessPlan(catalog, items, inventory);
    expect(a.items.every((i) => i.status === 'ready')).toBe(true);
    expect(a.contentionMaterialIds.length).toBeGreaterThan(0);
    expect(a.allReady).toBe(false);
  });

  it('狩獵建議：依來源家族分組、缺口種類多者排前、通用素材最後、組內 R1→R6', () => {
    const items = [item(bariothHbg.id), item(violetHbg.id)];
    const a = assessPlan(catalog, items, fullInventory(items, 0));
    expect(a.hunting.length).toBeGreaterThanOrEqual(3);
    const generic = a.hunting[a.hunting.length - 1];
    expect(generic.isGeneric).toBe(true);
    expect(generic.category).toBe('通用素材');
    const monsters = a.hunting.filter((g) => !g.isGeneric);
    const kinds = monsters.map((g) => g.shortageKinds);
    expect(kinds).toEqual([...kinds].sort((x, y) => y - x));
    const rarityOf = new Map(catalog.materials.map((m) => [m.id, m.rarity ?? 99]));
    for (const g of a.hunting) {
      const rarities = g.shortages.map((s) => rarityOf.get(s.materialId)!);
      expect(rarities).toEqual([...rarities].sort((x, y) => x - y));
      expect(g.totalShortage).toBe(g.shortages.reduce((s, x) => s + x.shortage, 0));
    }
    // 未登記者不進狩獵缺口（不知道缺多少）
    const unknown = assessPlan(catalog, items, {});
    expect(unknown.hunting).toEqual([]);
    expect(unknown.unknownKinds).toBeGreaterThan(0);
  });

  it('逐件排序：可製作排前、還差很多排後', () => {
    const readyItem = item(bariothHbg.id, 5);
    const farItem = item(violetHbg.id);
    const inventory = fullInventory([readyItem]);
    // 焰狐素材全登記 0 → far（與冰牙共用通用素材已足夠，但焰狐專屬全缺）
    const violetAgg = aggregateRequirements(catalog, [farItem]);
    for (const r of violetAgg.items) {
      if (!inventory[r.materialId]) inventory[r.materialId] = { quantity: 0, updatedAt: NOW };
    }
    const a = assessPlan(catalog, [farItem, readyItem], inventory);
    expect(a.items[0].equipmentId).toBe(readyItem.equipmentId);
    expect(a.items[0].status).toBe('ready');
    expect(a.items[1].status).toBe('far');
  });
});

describe('狩獵數預估', () => {
  const r6 = catalog.materials.find((m) => m.rarity === 6 && m.category !== '通用素材')!;
  const r1 = catalog.materials.find((m) => m.category === r6.category && m.rarity === 1)!;
  const group: HuntingGroup = {
    category: r6.category, isGeneric: false,
    shortages: [
      { materialId: r1.id, shortage: 25 },
      { materialId: r6.id, shortage: 8 },
    ],
    shortageKinds: 2, totalShortage: 33,
  };
  it('區間與瓶頸：R6 缺 8 決定隻數，給區間不給單一數字', () => {
    const est = estimateHunts(catalog, group, 'normal')!;
    // R6 期望 8/0.08=100 隻；區間 ceil(100/1.4)=72 ~ ceil(100/0.65)=154
    expect(est).toEqual({ low: 72, high: 154, bottleneckMaterialId: r6.id });
    expect(est.low).toBeLessThan(est.high);
  });
  it('三檔倍率：積極比保守少、一般居中', () => {
    const c = estimateHunts(catalog, group, 'conservative')!;
    const n = estimateHunts(catalog, group, 'normal')!;
    const a = estimateHunts(catalog, group, 'aggressive')!;
    expect(a.high).toBeLessThan(n.high);
    expect(n.high).toBeLessThan(c.high);
  });
  it('通用素材不估', () => {
    expect(estimateHunts(catalog, { ...group, isGeneric: true })).toBeNull();
  });
});

describe('計畫分享編解碼', () => {
  const eq = catalog.equipment[0];
  const plan: Plan = {
    id: 'p1', name: '焰狐計畫', family: '焰狐龍',
    items: [{ equipmentId: eq.id, currentGrade: null, currentLevel: null, targetGrade: 10, targetLevel: 5 }],
    createdAt: NOW, updatedAt: NOW,
  };
  it('往返一致且不含庫存', () => {
    const hash = encodeSharedPlan(plan);
    expect(hash.startsWith('#plan=')).toBe(true);
    const decoded = decodeSharedPlan(hash, catalog)!;
    expect(decoded.name).toBe('焰狐計畫');
    expect(decoded.items).toEqual(plan.items);
    expect(decoded.unknownEquipmentIds).toEqual([]);
  });
  it('未知裝備 id 容錯略過並回報；壞格式回 null', () => {
    const bad: Plan = { ...plan, items: [...plan.items, { equipmentId: 'no-such-eq', currentGrade: null, currentLevel: null, targetGrade: 10, targetLevel: 5 }] };
    const decoded = decodeSharedPlan(encodeSharedPlan(bad), catalog)!;
    expect(decoded.items).toHaveLength(1);
    expect(decoded.unknownEquipmentIds).toEqual(['no-such-eq']);
    expect(decodeSharedPlan('#plan=!!!', catalog)).toBeNull();
    expect(decodeSharedPlan('#other', catalog)).toBeNull();
  });
  it('同名避讓', () => {
    expect(uniquePlanName('A', [])).toBe('A');
    expect(uniquePlanName('A', ['A', 'A（2）'])).toBe('A（3）');
  });
});
