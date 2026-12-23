#!/usr/bin/env node
/**
 * 產生 src/data/catalog.ts（逐級 Lv1–Lv5 成本模板）。
 *
 * 資料來源：https://guide.ludens.com.tw/mhnow/upgrade/ 頁面內嵌的 const DATA= JSON
 * （DATA.up.mats 素材名稱表、DATA.up.eq 家族逐級成本），2026-12-23 查證。
 * 第三方攻略資料無授權聲明，僅轉錄供自用並註明來源；公開前需處理授權。
 * 收錄來源全部家族（魔物＋礦石武器／龍骨武器／皮製系列／合金系列等特殊系列）。
 * 焰狐龍、碎龍該來源尚未收錄成本（2026-12-23 查證），改自 mhn.quest 計算器
 * 擷取（scripts/extract-mhn-quest.mjs → scripts/mhn-quest-supplement.json，
 * 2026-12-23 查證，焰狐龍武器加總與截圖樣本吻合）後於此合併。
 * 素材稀有度（R1–R6）同自 mhn.quest dt() 的 rare 欄位全量擷取
 * （2026-12-23 查證，覆蓋全部成本素材；ZENNY 無稀有度）。
 *
 * 用法：node scripts/generate-catalog.mjs [--from <本地 html 檔>]
 * 不帶參數時直接抓取來源頁面。產出為決定性內容（同輸入同輸出）。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SOURCE_URL = 'https://guide.ludens.com.tw/mhnow/upgrade/';
const VERIFIED_AT = '2026-12-23';

// 既有家族 slug（用於穩定 ID），確保既有裝備/模板 ID 不變；
// 其餘家族 slug 由家族名 hash 產生（不依賴來源順序）。
const EXISTING_SLUGS = {
  '冰牙龍': 'barioth',
  '鋼龍': 'kushala',
  '雪鬼獸': 'goss',
  '水妖鳥': 'coralpukei',
  '蠻顎龍': 'anjanath',
  '炎尾龍': 'quematrice',
  '蒼火龍': 'azurerathalos',
};

// 既有素材 ID（名稱 → ID），保持不變以免使用者庫存失效；稀有度保留既有查證值。
const EXISTING_MATERIALS = {
  '冰牙龍的爪': { id: 'barioth-claw', rarity: null, category: '冰牙龍' },
  '冰牙龍的甲殼': { id: 'barioth-shell', rarity: null, category: '冰牙龍' },
  '冰牙龍的棘': { id: 'barioth-spike', rarity: null, category: '冰牙龍' },
  '冰牙龍的尾巴': { id: 'barioth-tail', rarity: null, category: '冰牙龍' },
  '冰牙龍的優質利爪': { id: 'barioth-primeclaw', rarity: null, category: '冰牙龍' },
  '琥珀色的牙': { id: 'amber-tusk', rarity: null, category: '冰牙龍' },
  '鐵礦石': { id: 'iron-ore', rarity: 1, category: '通用素材' },
  '尖爪': { id: 'sharp-claw', rarity: 1, category: '通用素材' },
  '翼龍的皮': { id: 'wingdrake-hide', rarity: 1, category: '通用素材' },
  '霜降草': { id: 'snow-herb', rarity: 1, category: '通用素材' },
  '燕雀石': { id: 'machalite-ore', rarity: 2, category: '通用素材' },
  '大地結晶': { id: 'earth-crystal', rarity: 3, category: '通用素材' },
  '輝龍石': { id: 'dragonite-ore', rarity: 3, category: '通用素材' },
  '武器精鍊素材': { id: 'weapon-refining-parts', rarity: 3, category: '通用素材' },
  '防具精鍊素材': { id: 'armor-refining-parts', rarity: 3, category: '通用素材' },
  '龍玉碎片': { id: 'wyvern-gem-shard', rarity: 6, category: '通用素材' },
  // 焰狐龍（原資料未齊條目 ID，保留不變；稀有度官方頁面）
  '焰狐龍的鱗': { id: 'violet-mizutsune-scale', rarity: 1, category: '焰狐龍' },
  '焰狐龍的白毛': { id: 'violet-mizutsune-fur', rarity: 1, category: '焰狐龍' },
  '焰狐龍的尾巴': { id: 'violet-mizutsune-tail', rarity: 2, category: '焰狐龍' },
  '焰狐龍的爪': { id: 'violet-mizutsune-claw', rarity: 3, category: '焰狐龍' },
  '焰狐龍的優質白毛': { id: 'violet-mizutsune-primefur', rarity: 4, category: '焰狐龍' },
  '焰狐龍的優質利爪': { id: 'violet-mizutsune-primeclaw', rarity: 5, category: '焰狐龍' },
  '焰狐龍的逆鱗': { id: 'violet-mizutsune-plate', rarity: 6, category: '焰狐龍' },
  // 碎龍（原資料未齊條目 ID，保留不變；稀有度 mhn.quest 2026-12-23 查證）
  '碎龍的黑曜甲': { id: 'brachydios-mat-0', rarity: 1, category: '碎龍' },
  '碎龍的甲殼': { id: 'brachydios-mat-1', rarity: 1, category: '碎龍' },
  '碎龍的高品質頭殼': { id: 'brachydios-mat-2', rarity: 6, category: '碎龍' },
  '碎龍的拳部': { id: 'brachydios-mat-3', rarity: 4, category: '碎龍' },
  '碎龍的骨髓': { id: 'brachydios-mat-4', rarity: 5, category: '碎龍' },
  '碎龍的頭殼': { id: 'brachydios-mat-5', rarity: 3, category: '碎龍' },
  '碎龍的尾巴': { id: 'brachydios-mat-6', rarity: 2, category: '碎龍' },
};

// 名稱不以家族名開頭、但屬該家族的素材（分類歸屬）
const CATEGORY_OVERRIDES = {
  '古龍之血': '鋼龍',
  '鋼的龍鱗': '鋼龍',
};

const ARMOR_SLOT_NAMES = { helm: '頭盔', mail: '鎧甲', gloves: '腕甲', belt: '腰甲', greaves: '護腿' };

function fnvHash(name) {
  let h = 0x811c9dc5;
  for (const ch of name) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** 名稱 → 穩定 ID：FNV-1a hash（不依賴來源索引順序） */
function materialIdFor(name) {
  if (EXISTING_MATERIALS[name]) return EXISTING_MATERIALS[name].id;
  return `mat-${fnvHash(name)}`;
}

function slugFor(familyName) {
  return EXISTING_SLUGS[familyName] ?? `fam-${fnvHash(familyName)}`;
}

function extractData(html) {
  const marker = 'const DATA=';
  const start = html.indexOf(marker);
  if (start < 0) throw new Error('頁面中找不到 const DATA=');
  let i = start + marker.length;
  while (html[i] !== '{') i++;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let j = i; j < html.length; j++) {
    const ch = html[j];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if (ch === '{') depth++;
    else if (ch === '}') {
      depth--;
      if (depth === 0) return JSON.parse(html.slice(i, j + 1));
    }
  }
  throw new Error('DATA JSON 不完整');
}

async function loadHtml() {
  const fromIdx = process.argv.indexOf('--from');
  if (fromIdx >= 0) return readFileSync(process.argv[fromIdx + 1], 'utf8');
  const res = await fetch(SOURCE_URL);
  if (!res.ok) throw new Error(`抓取來源失敗：HTTP ${res.status}`);
  return res.text();
}

const html = await loadHtml();
const data = extractData(html);
const mats = data.up.mats;

// 收錄來源全部家族（武器全部種類＋防具五部位，依來源順序）。
// 同一家族武器可能有多個模板（不同起始階或不同武器種類成本不同）。
const FAMILIES = data.up.eq.map((e) => ({ name: e.n, slug: slugFor(e.n), eq: e }));
if (FAMILIES.some((f) => f.name === '焰狐龍' || f.name === '碎龍')) {
  throw new Error('來源已收錄焰狐龍／碎龍，請移除 mhn.quest 補充資料合併後再產生');
}
{
  const seenSlugs = new Map();
  for (const f of FAMILIES) {
    if (seenSlugs.has(f.slug)) throw new Error(`家族 slug 碰撞：${f.slug}（${seenSlugs.get(f.slug)} / ${f.name}）`);
    seenSlugs.set(f.slug, f.name);
  }
}

const usedMaterialNames = new Set();
const materialFamilies = new Map(); // 素材名 → 使用它的家族集合（分類歸屬用）
const templates = [];
const equipment = [];

for (const fam of FAMILIES) {
  for (const [kind, list] of [['weapon', fam.eq.w ?? []], ['armor', fam.eq.a ?? []]]) {
    let equipmentIndex = 0; // 跨模板連續編號，單模板家族與既有 ID 一致
    list.forEach((tpl, tplIndex) => {
      const expectedSteps = (11 - tpl.g) * 5;
      if (tpl.s.length !== expectedSteps) {
        throw new Error(`${fam.name} ${kind} steps 長度 ${tpl.s.length} ≠ ${expectedSteps}`);
      }
      const steps = tpl.s.map((step) => {
        const [zenny, ...rest] = step;
        if (rest.length % 2 !== 0) throw new Error(`${fam.name} ${kind} step 格式異常`);
        const cost = [];
        for (let k = 0; k < rest.length; k += 2) {
          const name = mats[rest[k]];
          if (!name) throw new Error(`素材索引超出範圍：${rest[k]}`);
          usedMaterialNames.add(name);
          if (!materialFamilies.has(name)) materialFamilies.set(name, new Set());
          materialFamilies.get(name).add(fam.name);
          cost.push({ materialId: materialIdFor(name), quantity: rest[k + 1] });
        }
        return { zenny, cost };
      });
      // 單模板沿用既有 ID 形式（slug-kind），多模板加序號
      const templateId = list.length === 1 ? `${fam.slug}-${kind}` : `${fam.slug}-${kind}-${tplIndex}`;
      templates.push({ id: templateId, family: fam.name, kind, minGrade: tpl.g, steps, source: 'LUDENS' });
      const slots =
        kind === 'weapon' ? tpl.t : tpl.p.map((code) => ARMOR_SLOT_NAMES[code] ?? code);
      for (const slot of slots) {
        equipment.push({
          id: `${fam.slug}-${kind}-${equipmentIndex++}`,
          name: `${fam.name}${slot}`,
          family: fam.name,
          kind,
          slot,
          templateId,
          minGrade: tpl.g,
          maxGrade: 10,
        });
      }
    });
  }
}

// 合併 mhn.quest 補充家族（焰狐龍、碎龍；擷取方式與驗證見 extract-mhn-quest.mjs）
const supplement = JSON.parse(
  readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'mhn-quest-supplement.json'), 'utf8'),
);
for (const fam of supplement.families) {
  for (const mat of fam.materials) usedMaterialNames.add(mat.name);
  for (const kind of ['weapon', 'armor']) {
    const { slots, steps: rawSteps } = fam[kind];
    if (rawSteps.length !== (11 - fam.minGrade) * 5) {
      throw new Error(`${fam.name} ${kind} steps 長度 ${rawSteps.length} 異常`);
    }
    const steps = rawSteps.map((step) => ({
      zenny: step.zenny,
      cost: step.cost.map((c) => {
        usedMaterialNames.add(c.name);
        return { materialId: materialIdFor(c.name), quantity: c.quantity };
      }),
    }));
    const templateId = `${fam.slug}-${kind}`;
    templates.push({ id: templateId, family: fam.name, kind, minGrade: fam.minGrade, steps, source: 'MHN_QUEST' });
    slots.forEach((slot, i) => {
      equipment.push({
        // 保留既有裝備 ID：焰狐龍重弩槍原未齊條目、碎龍防具原未齊條目
        id: fam.slug === 'violet-mizutsune' && slot === '重弩槍'
          ? 'violet-mizutsune-hbg'
          : `${fam.slug}-${kind}-${i}`,
        name: `${fam.name}${slot}`,
        family: fam.name,
        kind,
        slot,
        templateId,
        minGrade: fam.minGrade,
        maxGrade: 10,
      });
    });
  }
}

// 素材清單：依分類（家族順序 → 通用）再依名稱排序，輸出穩定。
// 分類歸屬：既有/覆寫優先；名稱以家族名開頭者歸該家族（最長前綴，避免火龍/蒼火龍混淆）；
// 名稱不含家族名但只被單一家族使用歸該家族；多家族共用歸通用素材。
const categoryOf = (name) => {
  if (EXISTING_MATERIALS[name]) return EXISTING_MATERIALS[name].category;
  if (CATEGORY_OVERRIDES[name]) return CATEGORY_OVERRIDES[name];
  const prefix = FAMILIES.filter((f) => name.startsWith(f.name)).sort(
    (a, b) => b.name.length - a.name.length,
  )[0];
  if (prefix) return prefix.name;
  const usedBy = materialFamilies.get(name);
  if (usedBy && usedBy.size === 1) return [...usedBy][0];
  return '通用素材';
};
const categoryOrder = [
  ...FAMILIES.map((f) => f.name),
  ...supplement.families.map((f) => f.name),
  '通用素材',
];
const materials = [...usedMaterialNames]
  .map((name) => ({
    id: materialIdFor(name),
    name,
    // 稀有度以 mhn.quest 全量擷取為準，既有查證值為 fallback；都查不到才 null
    rarity: supplement.rarities?.[name] ?? EXISTING_MATERIALS[name]?.rarity ?? null,
    category: categoryOf(name),
    sources: [categoryOf(name) === '通用素材' ? '採集／小型魔物' : categoryOf(name)],
  }))
  .sort(
    (a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
      a.name.localeCompare(b.name, 'zh-Hant'),
  );

// ID 碰撞檢查（素材／裝備／模板）
for (const [label, items] of [['素材', materials], ['裝備', equipment], ['模板', templates]]) {
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item.id)) throw new Error(`${label} ID 碰撞：${item.id}（${seen.get(item.id)} / ${item.name ?? item.family}）`);
    seen.set(item.id, item.name ?? item.family);
  }
}

const j = (v) => JSON.stringify(v);
const out = `import type { Catalog, Equipment, Material } from '../domain/types';

/**
 * 此檔由 scripts/generate-catalog.mjs 產生，請勿手改成本數字；
 * 要更新資料請重跑腳本（來源與查證日期見腳本註解）。
 *
 * 逐級成本：模板 steps[k] = 到達第 k 個狀態（最低階 Lv1 起算）的成本，
 * 需求 = 目前位置之後到目標位置的 steps 加總，未製作從 steps[0]（含製作）起算。
 * 來源：${SOURCE_URL} 內嵌 DATA JSON，${VERIFIED_AT} 查證；
 * 焰狐龍、碎龍該來源未收錄，成本轉錄自 mhn.quest 計算器
 * （scripts/extract-mhn-quest.mjs，${VERIFIED_AT} 查證）。
 * 素材稀有度（R1–R6）自 mhn.quest 計算器全量擷取（${VERIFIED_AT} 查證）；
 * ZENNY 無稀有度以 null 表示。
 */

const LUDENS = '${SOURCE_URL}（內嵌逐級資料，${VERIFIED_AT} 查證）';
const MHN_QUEST = 'https://mhn.quest/ 計算器逐級成本模板（${VERIFIED_AT} 查證）';

const materials: Material[] = ${JSON.stringify(materials, null, 2)};

const equipment: Equipment[] = ${JSON.stringify(equipment, null, 2)};

export const catalog: Catalog = {
  version: '2026.12.23-self-use-5',
  updatedAt: '${VERIFIED_AT}',
  sourceNote:
    '逐級成本轉錄自 guide.ludens.com.tw 強化素材計算內嵌資料（${VERIFIED_AT} 查證），收錄來源全部 ${FAMILIES.length} 家族；焰狐龍與碎龍成本、全部素材稀有度轉錄自 mhn.quest 計算器（${VERIFIED_AT} 查證）。第三方資料無授權聲明，僅供自用。',
  materials: [
    ...materials,
    { id: 'zenny', name: 'ZENNY', rarity: null, category: '通用素材', sources: ['狩獵／任務'] },
  ],
  templates: [
${templates
  .map(
    (t) => `    {
      id: ${j(t.id)},
      family: ${j(t.family)},
      kind: ${j(t.kind)},
      minGrade: ${t.minGrade},
      source: ${t.source},
      verifiedAt: '${VERIFIED_AT}',
      steps: ${JSON.stringify(t.steps)},
    },`,
  )
  .join('\n')}
  ],
  equipment,
};
`;

const outPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'catalog.ts');
writeFileSync(outPath, out);
console.log(
  `已產生 ${outPath}：${FAMILIES.length} 家族、${templates.length} 模板、` +
    `${equipment.length} 件裝備、${materials.length} 種素材、` +
    `稀有度覆蓋 ${materials.filter((m) => m.rarity !== null).length}/${materials.length}`,
);
