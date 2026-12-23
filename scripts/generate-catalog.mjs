#!/usr/bin/env node
/**
 * 產生 src/data/catalog.ts（逐級 Lv1–Lv5 成本模板）。
 *
 * 資料來源：https://guide.ludens.com.tw/mhnow/upgrade/ 頁面內嵌的 const DATA= JSON
 * （DATA.up.mats 素材名稱表、DATA.up.eq 家族逐級成本），2026-12-23 查證。
 * 第三方攻略資料無授權聲明，僅轉錄自用子集並註明來源；公開前需處理授權。
 *
 * 用法：node scripts/generate-catalog.mjs [--from <本地 html 檔>]
 * 不帶參數時直接抓取來源頁面。產出為決定性內容（同輸入同輸出）。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const SOURCE_URL = 'https://guide.ludens.com.tw/mhnow/upgrade/';
const VERIFIED_AT = '2026-12-23';

// 收錄家族（武器全部種類＋防具五部位）。slug 用於穩定 ID；
// 冰牙龍沿用既有 barioth 前綴，確保既有裝備/模板 ID 不變。
const FAMILIES = [
  { name: '冰牙龍', slug: 'barioth' },
  { name: '鋼龍', slug: 'kushala' },
  { name: '雪鬼獸', slug: 'goss' },
  { name: '水妖鳥', slug: 'coralpukei' },
  { name: '蠻顎龍', slug: 'anjanath' },
  { name: '炎尾龍', slug: 'quematrice' },
  { name: '蒼火龍', slug: 'azurerathalos' },
  // 碎龍：來源 DATA.up.eq 尚無此家族（2026-12-23 查證），成本未齊，見下方手寫條目。
];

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
};

// 名稱不以家族名開頭、但屬該家族的素材（分類歸屬）
const CATEGORY_OVERRIDES = {
  '古龍之血': '鋼龍',
  '鋼的龍鱗': '鋼龍',
};

const ARMOR_SLOTS = ['頭盔', '鎧甲', '腕甲', '腰甲', '護腿'];

/** 名稱 → 穩定 ID：FNV-1a hash（不依賴來源索引順序） */
function materialIdFor(name) {
  if (EXISTING_MATERIALS[name]) return EXISTING_MATERIALS[name].id;
  let h = 0x811c9dc5;
  for (const ch of name) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `mat-${h.toString(16).padStart(8, '0')}`;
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
const eqByName = new Map(data.up.eq.map((e) => [e.n, e]));

const usedMaterialNames = new Set();
const templates = [];
const equipment = [];

for (const fam of FAMILIES) {
  const eq = eqByName.get(fam.name);
  if (!eq) throw new Error(`來源中找不到家族：${fam.name}`);
  for (const [kind, list] of [['weapon', eq.w ?? []], ['armor', eq.a ?? []]]) {
    if (list.length !== 1) throw new Error(`${fam.name} ${kind} 模板數量異常：${list.length}`);
    const tpl = list[0];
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
        cost.push({ materialId: materialIdFor(name), quantity: rest[k + 1] });
      }
      return { zenny, cost };
    });
    templates.push({
      id: `${fam.slug}-${kind}`,
      family: fam.name,
      kind,
      minGrade: tpl.g,
      steps,
    });
    const slots = kind === 'weapon' ? tpl.t : ARMOR_SLOTS;
    slots.forEach((slot, i) => {
      equipment.push({
        id: `${fam.slug}-${kind}-${i}`,
        name: `${fam.name}${slot}`,
        family: fam.name,
        kind,
        slot,
        templateId: `${fam.slug}-${kind}`,
        minGrade: tpl.g,
        maxGrade: 10,
      });
    });
  }
}

// 素材清單：依分類（家族順序 → 通用）再依名稱排序，輸出穩定
const categoryOf = (name) => {
  if (EXISTING_MATERIALS[name]) return EXISTING_MATERIALS[name].category;
  if (CATEGORY_OVERRIDES[name]) return CATEGORY_OVERRIDES[name];
  const fam = FAMILIES.find((f) => name.startsWith(f.name));
  return fam ? fam.name : '通用素材';
};
const categoryOrder = [...FAMILIES.map((f) => f.name), '焰狐龍', '碎龍', '通用素材'];
const materials = [...usedMaterialNames]
  .map((name) => ({
    id: materialIdFor(name),
    name,
    rarity: EXISTING_MATERIALS[name]?.rarity ?? null,
    category: categoryOf(name),
    sources: [categoryOf(name) === '通用素材' ? '採集／小型魔物' : categoryOf(name)],
  }))
  .sort(
    (a, b) =>
      categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) ||
      a.name.localeCompare(b.name, 'zh-Hant'),
  );

// ID 碰撞檢查
const seen = new Map();
for (const m of materials) {
  if (seen.has(m.id)) throw new Error(`素材 ID 碰撞：${m.id}（${seen.get(m.id)} / ${m.name}）`);
  seen.set(m.id, m.name);
}

const j = (v) => JSON.stringify(v);
const out = `import type { Catalog, Equipment, Material } from '../domain/types';

/**
 * 此檔由 scripts/generate-catalog.mjs 產生，請勿手改成本數字；
 * 要更新資料請重跑腳本（來源與查證日期見腳本註解）。
 *
 * 逐級成本：模板 steps[k] = 到達第 k 個狀態（最低階 Lv1 起算）的成本，
 * 需求 = 目前位置之後到目標位置的 steps 加總，未製作從 steps[0]（含製作）起算。
 * 來源：${SOURCE_URL} 內嵌 DATA JSON，${VERIFIED_AT} 查證。
 * 焰狐龍素材清單與稀有度來自官方魔物頁面；焰狐龍、碎龍成本來源尚未收錄，標示資料未齊。
 * 稀有度查不到的素材以 null 表示（顯示「未知」），不編造。
 */

const LUDENS = '${SOURCE_URL}（內嵌逐級資料，${VERIFIED_AT} 查證）';

const materials: Material[] = ${JSON.stringify(materials, null, 2)};

// 焰狐龍（官方頁面素材與稀有度，成本未齊）
const violetMaterials: Material[] = [
  { id: 'violet-mizutsune-scale', name: '焰狐龍的鱗', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-fur', name: '焰狐龍的白毛', rarity: 1, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-tail', name: '焰狐龍的尾巴', rarity: 2, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-claw', name: '焰狐龍的爪', rarity: 3, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-primefur', name: '焰狐龍的優質白毛', rarity: 4, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-primeclaw', name: '焰狐龍的優質利爪', rarity: 5, category: '焰狐龍', sources: ['焰狐龍'] },
  { id: 'violet-mizutsune-plate', name: '焰狐龍的逆鱗', rarity: 6, category: '焰狐龍', sources: ['焰狐龍'] },
];

// 碎龍（素材名自 guide.ludens.com.tw 魔物素材一覽，${VERIFIED_AT} 查證；稀有度未查證，成本未齊）
const brachydiosMaterials: Material[] = [
  '碎龍的黑曜甲', '碎龍的甲殼', '碎龍的高品質頭殼', '碎龍的拳部',
  '碎龍的骨髓', '碎龍的頭殼', '碎龍的尾巴',
].map((name, i) => ({
  id: \`brachydios-mat-\${i}\`,
  name,
  rarity: null,
  category: '碎龍',
  sources: ['碎龍'],
}));

const equipment: Equipment[] = ${JSON.stringify(equipment, null, 2)};

export const catalog: Catalog = {
  version: '2026.12.23-self-use-2',
  updatedAt: '${VERIFIED_AT}',
  sourceNote:
    '逐級成本轉錄自 guide.ludens.com.tw 強化素材計算內嵌資料（${VERIFIED_AT} 查證）；焰狐龍素材清單與稀有度來自官方魔物頁面，焰狐龍與碎龍成本數量尚未收錄。第三方資料無授權聲明，僅供自用。',
  materials: [
    ...materials.filter((m) => m.category !== '通用素材'),
    ...violetMaterials,
    ...brachydiosMaterials,
    ...materials.filter((m) => m.category === '通用素材'),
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
      source: LUDENS,
      verifiedAt: '${VERIFIED_AT}',
      steps: ${JSON.stringify(t.steps)},
    },`,
  )
  .join('\n')}
  ],
  equipment: [
    ...equipment,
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
    ...(['頭盔', '鎧甲', '腕甲', '腰甲', '護腿'] as const).map((slot, i) => ({
      id: \`brachydios-armor-\${i}\`,
      name: \`碎龍\${slot}\`,
      family: '碎龍',
      kind: 'armor' as const,
      slot,
      templateId: null,
      minGrade: null,
      maxGrade: 10,
      note: '資料未齊：來源尚未收錄碎龍升級成本，不可計算。',
    })),
  ],
};
`;

const outPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'catalog.ts');
writeFileSync(outPath, out);
console.log(
  `已產生 ${outPath}：${FAMILIES.length} 家族、${templates.length} 模板、` +
    `${equipment.length} 件裝備、${materials.length} 種素材`,
);
