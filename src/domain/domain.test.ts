import { describe, expect, it } from 'vitest';
import { catalog } from '../data/catalog';
import { evaluateRequirement, getRequirement, parseQuantityInput } from './calc';
import { emptyUserData } from './types';
import {
  addRecent,
  clearInventoryEntry,
  groupInventoryStats,
  parseImportText,
  registerMissingAsZero,
  restoreUserData,
  setInventoryQuantity,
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
    // 碎龍成本未齊不可計算
    const brachy = catalog.equipment.find((e) => e.family === '碎龍')!;
    expect(getRequirement(catalog, brachy, null, { grade: 10, level: 5 }).status).toBe('incomplete');
  });

  it('全家族收錄：70 家族可計算、多模板與特殊系列抽查', () => {
    const families = new Set(catalog.equipment.filter((e) => e.templateId).map((e) => e.family));
    expect(families.size).toBe(70);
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

  it('既有 ID 不變：擴充收錄不使庫存失效', () => {
    for (const id of ['barioth-weapon-12', 'barioth-armor-0', 'kushala-weapon-0', 'anjanath-armor-4', 'violet-mizutsune-hbg', 'brachydios-armor-0']) {
      expect(catalog.equipment.some((e) => e.id === id)).toBe(true);
    }
    for (const id of ['barioth-claw', 'amber-tusk', 'iron-ore', 'weapon-refining-parts', 'wyvern-gem-shard', 'zenny']) {
      expect(catalog.materials.some((m) => m.id === id)).toBe(true);
    }
    for (const id of ['barioth-weapon', 'barioth-armor', 'kushala-weapon', 'azurerathalos-armor']) {
      expect(catalog.templates.some((t) => t.id === id)).toBe(true);
    }
  });

  it('焰狐龍資料未齊不可計算、不給達標', () => {
    const req = getRequirement(catalog, violetHbg, null, { grade: 10, level: 5 });
    expect(req.status).toBe('incomplete');
    expect(evaluateRequirement(req, {}).verdict).toBe('incomplete');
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
