#!/usr/bin/env node
/**
 * 自 mhn.quest 擷取焰狐龍（v-mizu）與碎龍（brac）武防逐級成本，
 * 以及全部素材稀有度（dt() 的 rare 欄位，即該站 UI 的 RARE1–6），
 * 產出 scripts/mhn-quest-supplement.json，供 generate-catalog.mjs 合併。
 *
 * 背景：guide.ludens.com.tw 尚未收錄此兩家族成本（2026-12-23 查證），
 * mhn.quest 計算器已收錄。該站為 SPA，數據在 data chunk JS
 * （模板表 s12g6* / s3g5* 等）＋ zh 語言 JSON（素材名），
 * 計算邏輯為 bundle 內 dt()：forge 表給生產成本、craft 表給逐級成本，
 * 素材以代碼（a/b/c/d/e/f/g/h/j/k/z…）對照 itemType 與素材名表。
 * 本腳本複刻 dt() 語意逐級萃取，不繞過任何存取控制（公開檔案一般讀取）。
 *
 * 驗證（2026-12-23）：
 * - 焰狐龍武器 6.1→10.5 加總與 Li 提供之 mhn.quest 截圖總量逐項吻合
 *   （鐵礦石522、燕雀石198、輝龍石87、大地結晶207、火炎草207、尖爪634、
 *     焰狐龍的鱗396、尾巴152、爪115、優質白毛73、優質利爪43、逆鱗27、
 *     武器精鍊素材24、ZENY417,000）。
 * - dt() 複刻以蒼火龍、冰牙龍對照 guide.ludens 既有 catalog 逐項吻合
 *   （含生產成本），確認語意無誤。
 * 第三方攻略資料無授權聲明，僅轉錄供自用並註明來源；公開前需處理授權。
 *
 * 用法：node scripts/extract-mhn-quest.mjs
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const BASE = 'https://mhn.quest';
const VERIFIED_AT = '2026-12-23';
const FAMILIES = [
  { code: 'v-mizu', name: '焰狐龍', slug: 'violet-mizutsune' },
  { code: 'brac', name: '碎龍', slug: 'brachydios' },
];
// 與 catalog 既有武器種類順序一致
const WEAPON_SLOTS = [
  ['great-sword', '大劍'], ['shield-sword', '單手劍'], ['dual-blades', '雙劍'],
  ['long-sword', '太刀'], ['hammer', '大錘'], ['hunting-horn', '狩獵笛'],
  ['lance', '長槍'], ['gunlance', '銃槍'], ['switch-axe', '斬擊斧'],
  ['charge-blade', '充能斧'], ['insect-glaive', '操蟲棍'], ['bow', '弓'],
  ['heavy-gun', '重弩槍'], ['light-gun', '輕弩槍'],
];
const ARMOR_SLOTS = [
  ['helm', '頭盔'], ['mail', '鎧甲'], ['gloves', '腕甲'], ['belt', '腰甲'], ['greaves', '護腿'],
];

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`抓取失敗 ${url}：HTTP ${res.status}`);
  return res.text();
}

const indexHtml = await fetchText(`${BASE}/`);
const bundleName = indexHtml.match(/\/assets\/(index-[^"]+\.js)/)?.[1];
const zhName = indexHtml.match(/\/assets\/(zh-[^"]+\.json)/)?.[1];
if (!bundleName || !zhName) throw new Error('index.html 找不到 bundle / zh 語言檔');
const bundle = await fetchText(`${BASE}/assets/${bundleName}`);
const dataName = bundle.match(/import\("\.\/(data-[^"]+\.js)"\)/)?.[1];
if (!dataName) throw new Error('bundle 找不到 data chunk');
const dataJs = await fetchText(`${BASE}/assets/${dataName}`);
const data = (await import(`data:text/javascript;base64,${Buffer.from(dataJs).toString('base64')}`)).default;
const zh = JSON.parse(await fetchText(`${BASE}/assets/${zhName}`));

function findItem(o) {
  if (o && typeof o === 'object') {
    if ('v-mizu' in o && 'f' in o && 'h2' in o) return o;
    for (const v of Object.values(o)) { const r = findItem(v); if (r) return r; }
  }
  return null;
}
const itemNames = findItem(zh);
if (!itemNames) throw new Error('zh 語言檔找不到素材名表');

/** 複刻 mhn.quest bundle dt()：回傳 { path: {num,path,name,rare} } */
function dt(j, E, z, Z) {
  const o = data;
  const te = {};
  let sl = 1;
  if (o.weaponType.includes(E)) sl = 0;
  const Je = o.set[j].elder;
  let Wl, Cl, Ol = j;
  if (o.set[j].itemType?.[E]) Ol = o.set[j].itemType[E];
  if (sl && o.set[j].itemType?.armor) Ol = o.set[j].itemType.armor;
  else if (!sl && o.set[j].itemType?.weapon) Ol = o.set[j].itemType.weapon;
  const Qe = (ot, Pt, Me) => {
    for (let le = 0; le < Pt.length && Me[le]; le++) ot[Me[le]] = (ot[Me[le]] || 0) + Pt[le];
  };
  if (z[2]) { // 生產（forge）到最低階 Lv1
    if (o.set[j][E]) { Wl = o.set[j][E].forge.type; Cl = o.set[j][E].forge.cost; }
    else {
      Wl = sl ? (o.set[j].forge?.armorType || o.set[j].forge?.type || 'costType')
              : (o.set[j].forge?.type || 'costType');
      Cl = sl ? (o.set[j].forge?.armor || 'forgeArmorCost')
              : (o.set[j].forge?.weapon || 'forgeWeaponCost');
      if (o.set[j].forge?.[E]) Wl = o.set[j].forge[E];
    }
    Cl = o[Cl][z[0]];
    Wl = o[Wl][z[0]][1];
    if (typeof Cl[1] === 'object') Cl = Cl[1];
    Qe(te, Cl, Wl);
  }
  if (o.set[j][E]) { Wl = o.set[j][E].craft.type; Cl = o.set[j][E].craft.cost; }
  else {
    Wl = sl ? (o.set[j].craft?.armorType || o.set[j].craft?.type || 'costType')
            : (o.set[j].craft?.type || 'costType');
    Cl = sl ? (o.set[j].craft?.armor || 'armorCost')
            : (o.set[j].craft?.weapon || 'weaponCost');
    if (o.set[j].craft?.[E]) Wl = o.set[j].craft[E];
  }
  Cl = o[Cl]; Wl = o[Wl];
  for (let ot = z[0]; ot <= Z[0]; ot++) {
    if (ot === z[0] && z[1] === 5) continue;
    for (let Pt = 1; Pt <= 5; Pt++) {
      if ((ot === z[0] && z[0] !== Z[0] && Pt > z[1]) ||
          (ot === Z[0] && z[0] !== Z[0] && Pt <= Z[1]) ||
          (z[0] === Z[0] && Pt > z[1] && Pt <= Z[1]) ||
          (ot > z[0] && ot < Z[0])) Qe(te, Cl[ot][Pt], Wl[ot][Pt]);
    }
  }
  const ht = {};
  for (const [ot, Pt] of Object.entries(te)) {
    if (!Pt) continue;
    const Me = { num: Pt, path: '', name: '', rare: 1 };
    let le = ot, Vl = j;
    if (ot.includes('/')) [Vl, le] = ot.split('/');
    if (ot === 'a') Me.path = sl ? `${Vl}/a1` : `${Vl}/a2`;
    else if (le[0] === 'a') Me.path = `${Vl}/${le}`;
    else if (ot === 'c' && Je) { Me.path = sl ? `${Vl}/c1` : `${Vl}/c2`; Me.rare = 3; }
    else if ((le >= 'b' && le <= 'e') || le === 'f*') { le = le === 'f*' ? 'f' : le; Me.path = `${Vl}/${le}`; Me.rare = le.charCodeAt(0) - 96; }
    else if (le === 'f') { Me.path = `f/${data.itemType[Ol][0]}`; Me.rare = 3; }
    else if (le === 'F') { Me.path = `f/${data.itemType[Ol][4]}`; Me.rare = 3; }
    else if (le === 'f1') { Me.path = `${Vl}/${le}`; Me.rare = 6; }
    else if (le[0] === 'f') { Me.path = `f/${le[1]}`; Me.rare = 3; }
    else if (le === 'g') Me.path = `g/${data.itemType[Ol][1]}`;
    else if (le[0] === 'g') Me.path = `g/${le[1]}`;
    else if (le[0] === 'h') { Me.path = `${data.itemType[Ol][2] === '1' ? 'h1' : 'h2'}/${le[1]}`; Me.rare = le.charCodeAt(1) - 96; }
    else if (le[0] === 'H') { Me.path = `${data.itemType[Ol][2] === '2' ? 'h1' : 'h2'}/${le[1]}`; Me.rare = le.charCodeAt(1) - 96; }
    else if (le[0] === 'i') {
      if (!data.itemType[Ol][3]) continue;
      const Bl = le[1] === 'a' ? (sl ? 'a1' : 'a2') : le[1];
      Me.path = `${data.itemType[Ol][3]}/${Bl}`; Me.rare = le.charCodeAt(1) - 96;
    } else if (le[0] === 'I') {
      const Bl = le[1] === 'a' ? (sl ? 'a1' : 'a2') : le[1];
      Me.path = `${data.itemType[Ol][4]}/${Bl}`; Me.rare = le.charCodeAt(1) - 96;
    } else if (le === 'j' || le === 'k') { Me.path = sl ? `${le}1` : `${le}2`; if (le === 'k') Me.rare = 3; }
    else if (le === 'l' || le === 'm') { Me.path = le; Me.rare = 6; }
    else if (le === 'z') Me.path = 'z';
    else if (le === 'pts') { Me.path = `${Vl}/${le}`; Me.rare = 'pts'; }
    const parts = Me.path.split('/');
    Me.name = parts.length === 2 ? itemNames[parts[0]]?.[parts[1]] : itemNames[parts[0]];
    if (!Me.name) throw new Error(`素材代碼 ${ot} → ${Me.path} 查無名稱`);
    ht[Me.path] = Me;
  }
  return ht;
}

function toStep(ht) {
  let zenny = 0;
  const cost = [];
  for (const m of Object.values(ht)) {
    if (m.path === 'z') zenny = m.num;
    else cost.push({ name: m.name, quantity: m.num, rarity: m.rare });
  }
  cost.sort((a, b) => a.rarity - b.rarity || a.name.localeCompare(b.name, 'zh-Hant'));
  return { zenny, cost: cost.map(({ name, quantity }) => ({ name, quantity })) };
}

function buildSteps(code, type, minGrade) {
  const steps = [toStep(dt(code, type, [minGrade, 1, 1], [minGrade, 1]))];
  let prev = [minGrade, 1];
  for (let g = minGrade; g <= 10; g++) {
    for (let lv = 1; lv <= 5; lv++) {
      if (g === minGrade && lv === 1) continue;
      steps.push(toStep(dt(code, type, prev, [g, lv])));
      prev = [g, lv];
    }
  }
  if (steps.length !== (11 - minGrade) * 5) throw new Error(`${code} ${type} steps 長度異常`);
  return steps;
}

const families = FAMILIES.map(({ code, name, slug }) => {
  const set = data.set[code];
  if (!set) throw new Error(`data chunk 找不到 ${code}`);
  const minGrade = set.unlock;
  const forgeable = data.matForge[code] ?? [];
  const weaponSlots = WEAPON_SLOTS.filter(([c]) => forgeable.includes(c));
  const armorSlots = forgeable.includes('armor') ? ARMOR_SLOTS : [];
  if (weaponSlots.length !== 14 || armorSlots.length !== 5) {
    throw new Error(`${name} 可製作種類異常：武器 ${weaponSlots.length}、防具 ${armorSlots.length}`);
  }
  const weaponSteps = buildSteps(code, weaponSlots[0][0], minGrade);
  const armorSteps = buildSteps(code, armorSlots[0][0], minGrade);
  // 同家族全部武器種類 / 防具部位成本須一致（單模板前提）
  for (const [c] of weaponSlots) {
    if (JSON.stringify(buildSteps(code, c, minGrade)) !== JSON.stringify(weaponSteps)) {
      throw new Error(`${name} 武器 ${c} 成本與其他種類不一致，需多模板`);
    }
  }
  for (const [c] of armorSlots) {
    if (JSON.stringify(buildSteps(code, c, minGrade)) !== JSON.stringify(armorSteps)) {
      throw new Error(`${name} 防具 ${c} 成本與其他部位不一致，需多模板`);
    }
  }
  // 家族素材清單與稀有度（a1/a2 皆 R1，b–f 依字母）
  const mats = itemNames[code];
  const materials = Object.entries(mats).map(([slot, matName]) => ({
    name: matName,
    rarity: slot.startsWith('a') ? 1 : slot.charCodeAt(0) - 96,
  }));
  return {
    name, slug, code, minGrade, materials,
    weapon: { slots: weaponSlots.map(([, s]) => s), steps: weaponSteps },
    armor: { slots: armorSlots.map(([, s]) => s), steps: armorSteps },
  };
});

// 樣本驗證：焰狐龍武器 6.1→10.5（Li 截圖總量）
const EXPECTED = {
  '鐵礦石': 522, '燕雀石': 198, '輝龍石': 87, '大地結晶': 207, '火炎草': 207,
  '尖爪': 634, '焰狐龍的鱗': 396, '焰狐龍的尾巴': 152, '焰狐龍的爪': 115,
  '焰狐龍的優質白毛': 73, '焰狐龍的優質利爪': 43, '焰狐龍的逆鱗': 27,
  '武器精鍊素材': 24, ZENY: 417000,
};
const violet = families.find((f) => f.code === 'v-mizu');
const totals = { ZENY: 0 };
for (const step of violet.weapon.steps.slice(1)) {
  totals.ZENY += step.zenny;
  for (const c of step.cost) totals[c.name] = (totals[c.name] || 0) + c.quantity;
}
for (const [k, v] of Object.entries(EXPECTED)) {
  if (totals[k] !== v) throw new Error(`樣本驗證失敗 ${k}：${totals[k]} ≠ ${v}`);
}
if (Object.keys(totals).length !== Object.keys(EXPECTED).length) {
  throw new Error(`樣本驗證素材種類不符：${Object.keys(totals).join('、')}`);
}

// 全素材稀有度：dt() 回傳每種素材的 rare（該站 UI 的 RARE1–6），
// 對全部家族×武器種類/防具部位跑生產→10.5 收集 name→rare，衝突即報錯。
const rarities = {};
for (const code of Object.keys(data.set)) {
  const minGrade = data.set[code].unlock ?? 1;
  const types = [...WEAPON_SLOTS.map(([c]) => c), ...ARMOR_SLOTS.map(([c]) => c)];
  for (const type of types) {
    let ht;
    try {
      ht = dt(code, type, [minGrade, 1, 1], [10, 5]);
    } catch {
      continue; // 該家族無此種類/部位
    }
    for (const m of Object.values(ht)) {
      if (m.path === 'z' || typeof m.rare !== 'number') continue;
      if (rarities[m.name] !== undefined && rarities[m.name] !== m.rare) {
        throw new Error(`稀有度衝突：${m.name} ${rarities[m.name]} vs ${m.rare}（${code} ${type}）`);
      }
      rarities[m.name] = m.rare;
    }
  }
}
// ludens 與 mhn.quest 名稱寫法不同的素材：以 mhn.quest 素材表 slot 對照補稀有度
// （slot 稀有度規則同 dt：a1/a2=R1、b=R2、c/c1/c2=R3、d=R4、e=R5、f/f1=R6）
const RARITY_ALIASES = [
  // [catalog 名稱, mhn.quest 家族代碼, slot]
  ['浮眠龍的優質鱗', 'n-paol', 'd'], // mhn.quest 名「浮眠龍的優質鱗片」
  ['毒狗龍的優質骨', 'g-wrog', 'd'], // mhn.quest 名「毒狗龍王的優質骨」
  ['爵銀龍的甲殼', 'malz', 'c1'], // mhn.quest 名「爵銀龍的甲殻」（簡體殻）
];
for (const [name, code, slot] of RARITY_ALIASES) {
  if (!itemNames[code]?.[slot]) throw new Error(`稀有度別名對照失效：${name} → ${code}/${slot}`);
  rarities[name] = slot.startsWith('a') ? 1 : slot.charCodeAt(0) - 96;
}

const out = {
  source: `${BASE}/ 計算器 data chunk（${dataName}）逐級成本模板，${VERIFIED_AT} 查證`,
  verifiedAt: VERIFIED_AT,
  families,
  rarities,
};
const outPath = join(dirname(fileURLToPath(import.meta.url)), 'mhn-quest-supplement.json');
writeFileSync(outPath, `${JSON.stringify(out, null, 2)}\n`);
console.log(
  `已產生 ${outPath}：${families.map((f) => `${f.name} G${f.minGrade} 起`).join('、')}` +
    `，稀有度 ${Object.keys(rarities).length} 種，樣本驗證通過`,
);
