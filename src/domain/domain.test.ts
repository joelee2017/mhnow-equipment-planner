import { describe, expect, it } from 'vitest';
import { catalog } from '../data/catalog';
import { evaluateRequirement, getRequirement, parseQuantityInput } from './calc';
import { emptyUserData } from './types';
import {
  addRecent,
  clearInventoryEntry,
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

describe('累積需求（階級對階級）', () => {
  it('未製作 → G4 只算 4 階（含製作）', () => {
    const req = getRequirement(catalog, bariothHbg, null, 4);
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'barioth-claw', quantity: 10 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 400 });
  });

  it('已完成 G8 → G10 加總 9、10 兩階', () => {
    const req = getRequirement(catalog, bariothHbg, 8, 10);
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    // 冰牙龍的爪 80 + 120；ZENNY 900 + 1000；龍玉碎片 9 + 12
    expect(req.items).toContainEqual({ materialId: 'barioth-claw', quantity: 200 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 1900 });
    expect(req.items).toContainEqual({ materialId: 'wyvern-gem-shard', quantity: 21 });
  });

  it('防具每部位模板獨立計算', () => {
    const req = getRequirement(catalog, bariothArmor, 9, 10);
    expect(req.status).toBe('ok');
    if (req.status !== 'ok') return;
    expect(req.items).toContainEqual({ materialId: 'barioth-shell', quantity: 210 });
    expect(req.items).toContainEqual({ materialId: 'zenny', quantity: 250000 });
  });

  it('目前與目標同階需求為 0', () => {
    const req = getRequirement(catalog, bariothHbg, 10, 10);
    expect(req).toEqual({ status: 'ok', items: [] });
    expect(evaluateRequirement(req, {}).verdict).toBe('zero');
  });

  it('目標低於目前為 invalid', () => {
    expect(getRequirement(catalog, bariothHbg, 9, 8).status).toBe('invalid');
  });

  it('焰狐龍資料未齊不可計算、不給達標', () => {
    const req = getRequirement(catalog, violetHbg, null, 10);
    expect(req.status).toBe('incomplete');
    expect(evaluateRequirement(req, {}).verdict).toBe('incomplete');
  });
});

describe('缺口與達標判斷', () => {
  const req = getRequirement(catalog, bariothHbg, 9, 10); // 只需 10 階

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
    const req = getRequirement(catalog, bariothHbg, 9, 10);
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
      data = addRecent(data, { equipmentId: `eq-${i}`, currentGrade: null, targetGrade: 10 }, NOW);
    }
    expect(data.recentEquipment).toHaveLength(10);
    expect(data.recentEquipment[0].equipmentId).toBe('eq-11');

    data = addRecent(data, { equipmentId: 'eq-5', currentGrade: 8, targetGrade: 9 }, NOW);
    expect(data.recentEquipment).toHaveLength(10);
    expect(data.recentEquipment[0]).toMatchObject({ equipmentId: 'eq-5', currentGrade: 8, targetGrade: 9 });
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

  it('localStorage 損壞資料還原為空資料不丟例外', () => {
    expect(restoreUserData(null).inventory).toEqual({});
    expect(restoreUserData('{broken').inventory).toEqual({});
    expect(restoreUserData(JSON.stringify(valid)).inventory['barioth-claw'].quantity).toBe(5);
  });
});
